import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import { authOptions } from '@/lib/auth';
import { requireWorkspaceAccess, workspaceErrorResponse } from '@/lib/workspace-access';
import { completeWithActiveProvider } from '@/lib/ai/active-provider';

// Knowledge-base reads/writes are workspace data: authenticated
// session required. This answered anonymously.
async function requireAccess() {
  const session = await getServerSession(authOptions);
  return requireWorkspaceAccess(session);
}

function accessError(e: unknown) {
  const mapped = workspaceErrorResponse(e);
  if (mapped) return mapped;
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}

/**
 * Objection Handling
 * Ranks stored playbook responses (Activity type OBJECTION_RESPONSE /
 * CLOSING_SCRIPT) by keyword overlap, and falls back to an LLM
 * completion via the active AI provider. When no provider is
 * configured, a deterministic template is returned and labeled as such.
 */
export async function POST(request: NextRequest) {
  let access;
  try {
    access = await requireAccess();
  } catch (e) {
    return accessError(e);
  }
  let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }
  const { objection, channel } = body;

  if (!objection) {
    return NextResponse.json({ error: 'objection text required' }, { status: 400 });
  }

  // Search for similar objection responses in knowledge base
  const activities = await prisma.activity.findMany({
    where: {
      workspaceId: access.workspaceId,
      type: { in: ['OBJECTION_RESPONSE', 'CLOSING_SCRIPT', 'KNOWLEDGE'] },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  // Rank responses by keyword similarity
  const objectionLower = objection.toLowerCase();
  const keywords = objectionLower.split(/\s+/).filter((w: string) => w.length > 3);

  const scored = activities.map(a => {
    let parsed: any = {};
    try { parsed = JSON.parse(a.content); } catch { /* skip */ }
    const text = (parsed.response || parsed.content || a.content || '').toLowerCase();
    const matchScore = keywords.filter((k: string) => text.includes(k)).length;
    return { ...parsed, id: a.id, matchScore, type: a.type };
  }).filter(r => r.matchScore > 0)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 3);

  // No knowledge-base match: ask the active AI provider, else a
  // deterministic template. The label tells the caller which one it got.
  let responses: Array<{ response: string; type: string; relevance: number; source: string }>;
  if (scored.length > 0) {
    responses = scored.map(r => ({
      response: r.response || r.content || '',
      type: r.type,
      relevance: r.matchScore,
      source: 'knowledge_base',
    }));
  } else {
    const system =
      'You are an experienced real estate coach helping an agent respond to a buyer or seller objection during a live call. Give one concise, natural, ready-to-say response of 2-4 sentences, then one short follow-up question. Plain text only.';
    const aiText = await completeWithActiveProvider({
      prompt: channel ? `Objection (${channel}): ${objection}` : `Objection: ${objection}`,
      system,
    });
    responses = aiText
      ? [{ response: aiText, type: 'AI_RESPONSE', relevance: 0, source: 'ai' }]
      : [{ response: generateFallbackResponse(objection, channel), type: 'TEMPLATE', relevance: 0, source: 'template' }];
  }

  return NextResponse.json({
    objection,
    responses,
    suggestedTone: getSuggestedTone(objection),
  });
}

/**
 * GET: Browse objection responses in the knowledge base.
 */
export async function GET(_request: NextRequest) {
  let access;
  try {
    access = await requireAccess();
  } catch (e) {
    return accessError(e);
  }
  const workspaceId = access.workspaceId;
  
  const where: any = {
    workspaceId,
    type: { in: ['OBJECTION_RESPONSE', 'CLOSING_SCRIPT'] },
  };

  const activities = await prisma.activity.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  const entries = activities.map(a => {
    let parsed: any = {};
    try { parsed = JSON.parse(a.content); } catch { /* skip */ }
    return { id: a.id, ...parsed, createdAt: a.createdAt };
  });

  return NextResponse.json({ entries, total: entries.length });
}

function generateFallbackResponse(objection: string, _channel?: string): string {
  const lower = objection.toLowerCase();

  if (lower.includes('price') || lower.includes('expensive') || lower.includes('afford')) {
    return "I understand price is a concern. Let me show you the value you're getting — this property has appreciated 8% annually in this area. We can also explore financing options that fit your budget. Would you like to see some comparable homes at different price points?";
  }
  if (lower.includes('think about') || lower.includes('not ready') || lower.includes('timing')) {
    return "Absolutely, this is a big decision. What I've found is that the best time to buy is when you find the right home, not necessarily when the market is perfect. I can set up alerts so you stay informed while you think it through. What specific concerns can I address?";
  }
  if (lower.includes('agent') || lower.includes('realtor') || lower.includes('working with')) {
    return "That's great that you have someone helping you. I work with many agents and I'm happy to coordinate. My focus is making sure you have all the data you need to make the best decision. Would it be helpful if I shared some market insights?";
  }
  if (lower.includes('just looking') || lower.includes('browsing') || lower.includes('no')) {
    return "No pressure at all! Most of my best clients started as browsers. I just want to be a resource when you're ready. Can I send you our monthly market update for this area?";
  }
  if (lower.includes('rate') || lower.includes('interest') || lower.includes('mortgage')) {
    return "Interest rates are a real concern, and they move. What matters more than the headline rate is the monthly payment you are comfortable with, and we can compare lenders to find the best fit. Want me to connect you with a couple of local lenders so you can see real numbers?";
  }
  if (lower.includes('commission') || lower.includes('fee') || lower.includes('charge')) {
    return "That is a fair question, and I am glad you asked it up front. My commission is always disclosed in writing before you commit to anything, and I will walk you through exactly what it covers. Can I show you what is included so you can judge the value for yourself?";
  }
  return "That's a great point. Let me find the right information to address your concern. Based on recent market data, I think we can find a solution that works for you. Can we schedule a quick 10-minute chat this week?";
}

function getSuggestedTone(objection: string): string {
  const lower = objection.toLowerCase();
  if (lower.includes('angry') || lower.includes('frustrated') || lower.includes('upset')) return 'empathetic';
  if (lower.includes('price') || lower.includes('expensive')) return 'value-focused';
  if (lower.includes('ready') || lower.includes('buy') || lower.includes('offer')) return 'action-oriented';
  return 'reassuring';
}
