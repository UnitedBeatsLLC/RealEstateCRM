import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

/**
 * AgentCore → Voice Trigger
 * Triggers a voice campaign on leadG (VoiceForge AI) from CRM workflows.
 *
 * Auth: `Authorization: Bearer <INTEGRATION_TOKEN>`
 * Payload: { leadId, campaignType, script, voiceId, workspaceId }
 */
export async function POST(request: NextRequest) {
  const auth = request.headers.get('authorization');
  const token = process.env.INTEGRATION_TOKEN || process.env.VOICE_WEBHOOK_TOKEN;
  if (!token || auth !== `Bearer ${token}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }
    const { leadId, campaignType, script, voiceId } = body;

    if (!leadId) {
      return NextResponse.json({ error: 'leadId required' }, { status: 400 });
    }

    const lead = await prisma.lead.findUnique({
      where: { id: leadId },
      include: { contact: true },
    });

    if (!lead) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
    }

    const contactName = `${lead.contact.firstName} ${lead.contact.lastName || ''}`.trim();

    const voicePayload = {
      leadId: lead.id,
      contactName,
      phone: lead.contact.phone,
      email: lead.contact.email,
      campaignType: campaignType || 'OUTBOUND_FOLLOWUP',
      script: script || `Hi ${lead.contact.firstName}, this is an automated follow-up from Excel Legacy Realty Group.`,
      voiceId: voiceId || null,
      workspaceId: lead.workspaceId,
    };

    // leadG is :3001 locally (docs/SUBMODULES.md) and :3211 on Hetzner (DEPLOY.md).
    // The old fallback was :3000 — the main CRM / coreconsole, not the voice service.
    const voiceServiceUrl = process.env.VOICE_SERVICE_URL || process.env.NEXT_PUBLIC_LEADG_URL || 'http://localhost:3001';
    try {
      // CONTRACT GAP (Tick O, 2026-12-28): leadG has no /api/campaigns/trigger.
      // Real leadG outbound entry points are api/workflows/trigger and api/vapi/call,
      // both session-auth (getServerSession) and neither accepts Bearer INTEGRATION_TOKEN.
      // The receiver is ABSENT so we do not invent it (Tick N policy) - the fetch below
      // will 404 and the Activity fork reports the failure honestly. TODO.md tracks the
      // exact contract needed (Bearer-auth route on leadG accepting the voicePayload shape).
      const resp = await fetch(`${voiceServiceUrl}/api/campaigns/trigger`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(voicePayload),
        signal: AbortSignal.timeout(10000),
      });

      const result = await resp.json().catch(() => ({}));

      await prisma.activity.create({
        data: {
          type: resp.ok ? 'CALL' : 'NOTE',
          content: resp.ok
            ? `Voice campaign triggered (${campaignType || 'OUTBOUND_FOLLOWUP'}) for ${contactName}`
            : `Voice campaign trigger failed (status ${resp.status}) for ${contactName}`,
          workspaceId: lead.workspaceId,
          leadId: lead.id,
          contactId: lead.contactId,
          metadata: JSON.stringify({ source: 'agentcore', voiceServiceStatus: resp.status, result }),
        },
      });

      return NextResponse.json({ success: resp.ok, status: resp.status, result });
    } catch (fetchErr: any) {
      await prisma.activity.create({
        data: {
          type: 'NOTE',
          content: `Voice campaign trigger attempted but voice service unreachable: ${fetchErr.message}`,
          workspaceId: lead.workspaceId,
          leadId: lead.id,
          contactId: lead.contactId,
          metadata: JSON.stringify({ source: 'agentcore', error: fetchErr.message }),
        },
      });

      return NextResponse.json({ success: false, error: 'Voice service unreachable', details: fetchErr.message }, { status: 502 });
    }
  } catch (error: any) {
    console.error('Voice trigger error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
