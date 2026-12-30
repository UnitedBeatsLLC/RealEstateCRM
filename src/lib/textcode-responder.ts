import prisma from './prisma';
import { emitWorkflowEvent } from './agentcore/workflows';
import { checkAndAutoEnrollLead } from './campaign-processor';
import { OPT_IN_RE, OPT_OUT_RE } from './opt-state';
import {
  matchTextCode,
  normalizeKeyword,
  phoneDigits,
  type TextCodeCandidate,
} from './textcode-match';

export {
  matchTextCode,
  normalizeKeyword,
  phoneDigits,
  type TextCodeCandidate,
} from './textcode-match';

/**
 * SMS Text Code auto-responder engine (Tick AA, 2026-12-29 - TextCodes slice 2).
 *
 * Inbound keyword texts (sign riders) are matched to a workspace's TextCode
 * templates, auto-replied via TwiML, and captured as Contact+Lead. Pure matchers
 * live in ./textcode-match (dependency-free, unit-tested); orchestration runs
 * inside the Twilio webhook route.
 *
 * leadsCaptured increments only when a NEW lead is created - repeat texts from
 * the same number reuse the existing lead and do not inflate the counter.
 * A new lead is NOT auto-scored (score 0): scoring on automated capture is a
 * product decision, same stance as the Tick T public landing-page capture.
 */

export type IncomingSmsResult = {
  reply: string | null;
  matched: boolean;
  optOut: boolean;
  captured: boolean;
  codeId?: string;
  leadId?: string;
  contactId?: string;
};

export async function handleIncomingTextCodeSms(input: {
  from: string;
  to: string;
  body: string;
}): Promise<IncomingSmsResult> {
  const { from, to, body } = input;

  const candidates = await prisma.textCode.findMany({
    where: { status: 'ACTIVE' },
    orderBy: { createdAt: 'desc' },
    take: 500,
    select: { id: true, keyword: true, phoneNumber: true, responseMessage: true, workspaceId: true },
  });

  const code = matchTextCode(candidates, body, to);
  const optOut = OPT_OUT_RE.test(body ?? '');
  const optIn = OPT_IN_RE.test(body ?? '');

  // Opt-out confirmations reply even without a keyword match; they need the
  // workspace of the rider number so the STOP lands where future sends are gated.
  const workspaceId =
    code?.workspaceId ??
    candidates.find((c) => phoneDigits(c.phoneNumber) === phoneDigits(to))?.workspaceId;
  if (!workspaceId) {
    return { reply: null, matched: false, optOut, captured: false };
  }

  if (optOut) {
    const reply = "You've been unsubscribed and will not receive further texts. Reply START to opt back in.";
    await prisma.message.create({
      data: {
        workspaceId,
        channel: 'sms',
        direction: 'inbound',
        fromAddress: from,
        toAddress: to,
        body,
      },
    });
    await prisma.message.create({
      data: {
        workspaceId,
        channel: 'sms',
        direction: 'outbound',
        fromAddress: to,
        toAddress: from,
        body: reply,
      },
    });
    return { reply, matched: false, optOut: true, captured: false };
  }

  if (optIn) {
    // Re-subscribe: latest-intent scan (tcpa.latestOptState) reads this row as
    // the lead's current standing, so the "Reply START to opt back in" promise
    // made by the opt-out reply is real backing, not copy.
    const reply = "You're opted back in and will receive texts again.";
    await prisma.message.create({
      data: {
        workspaceId,
        channel: 'sms',
        direction: 'inbound',
        fromAddress: from,
        toAddress: to,
        body,
      },
    });
    await prisma.message.create({
      data: {
        workspaceId,
        channel: 'sms',
        direction: 'outbound',
        fromAddress: to,
        toAddress: from,
        body: reply,
      },
    });
    return { reply, matched: false, optOut: false, captured: false };
  }

  if (!code) {
    // Unmatched inbound still gets recorded when its rider number is known, so
    // the inbox and opt-out scans see the conversation.
    await prisma.message.create({
      data: {
        workspaceId,
        channel: 'sms',
        direction: 'inbound',
        fromAddress: from,
        toAddress: to,
        body,
      },
    });
    return { reply: null, matched: false, optOut: false, captured: false };
  }

  // --- Lead capture (existing contact/lead by phone is reused) ---
  let contact = await prisma.contact.findFirst({
    where: { workspaceId, phone: from },
    select: { id: true },
  });
  if (!contact) {
    const phones = await prisma.contact.findMany({
      where: { workspaceId, phone: { not: null } },
      select: { id: true, phone: true },
      take: 1000,
    });
    const hit = phones.find((p) => phoneDigits(p.phone ?? '') === phoneDigits(from));
    if (hit) contact = { id: hit.id };
  }

  if (!contact) {
    contact = await prisma.contact.create({
      data: {
        firstName: 'SMS',
        lastName: 'Lead',
        phone: from,
        workspaceId,
      },
    });
    await emitWorkflowEvent({
      event: 'contact_created',
      workspaceId,
      contactId: contact.id,
    });
  }

  let lead = await prisma.lead.findFirst({
    where: { workspaceId, contactId: contact.id },
    orderBy: { createdAt: 'desc' },
    select: { id: true },
  });
  let captured = false;
  if (!lead) {
    lead = await prisma.lead.create({
      data: {
        status: 'NEW',
        score: 0,
        source: `TextCode:${normalizeKeyword(code.keyword)}`,
        type: 'BUYER',
        workspaceId,
        contactId: contact.id,
      },
    });
    captured = true;
    await prisma.textCode.update({
      where: { id: code.id },
      data: { leadsCaptured: { increment: 1 } },
    });
    await emitWorkflowEvent({
      event: 'lead_created',
      workspaceId,
      leadId: lead.id,
      contactId: contact.id,
      data: { source: `TextCode:${normalizeKeyword(code.keyword)}`, status: 'NEW', type: 'BUYER' },
    });
    // Same LEAD_CREATED hook the landing-page capture uses (Tick T).
    checkAndAutoEnrollLead(lead.id, 'LEAD_CREATED').catch(() => {});
  }

  // --- Conversation records (inbound + auto-reply) ---
  const reply = code.responseMessage;
  await prisma.message.create({
    data: {
      workspaceId,
      channel: 'sms',
      direction: 'inbound',
      fromAddress: from,
      toAddress: to,
      body,
      leadId: lead.id,
      contactId: contact.id,
    },
  });
  await prisma.message.create({
    data: {
      workspaceId,
      channel: 'sms',
      direction: 'outbound',
      fromAddress: to,
      toAddress: from,
      body: reply,
      leadId: lead.id,
      contactId: contact.id,
    },
  });
  await prisma.activity.create({
    data: {
      type: 'SMS',
      content: `Inbound text code "${normalizeKeyword(code.keyword)}" from ${from}:\n"${body}"\nAuto-replied with the listing response.`,
      workspaceId,
      leadId: lead.id,
      contactId: contact.id,
    },
  });
  await emitWorkflowEvent({
    event: 'communication_received',
    workspaceId,
    leadId: lead.id,
    contactId: contact.id,
    data: { channel: 'sms', direction: 'inbound', from, to, textCode: code.keyword },
  });

  return {
    reply,
    matched: true,
    optOut: false,
    captured,
    codeId: code.id,
    leadId: lead.id,
    contactId: contact.id,
  };
}
