import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { requireWorkspaceAccess, workspaceErrorResponse } from '@/lib/workspace-access';
import { completeWithActiveProvider } from '@/lib/ai/active-provider';
import { buildOutlineTemplate, parseOutlineResponse } from '@/lib/seo-outline';

/**
 * SEO article outline generation (Tick AB, 2026-12-30).
 * Real LLM call through the active provider; when no provider is configured
 * (or the response is unparseable) a deterministic template outline is returned
 * instead - the `generated` field labels which one ran so the UI never
 * misattributes the source.
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    await requireWorkspaceAccess(session);
  } catch (e) {
    const mapped = workspaceErrorResponse(e);
    return mapped ?? NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const topic = String(body.topic ?? '').trim();
  const keywords = String(body.keywords ?? '').trim();
  const tone = String(body.tone ?? 'Professional').trim();
  if (!topic) {
    return NextResponse.json({ error: 'topic is required' }, { status: 400 });
  }

  const system =
    'You are an SEO content strategist for a real estate brokerage. ' +
    'Return ONLY valid JSON: {"title": string, "headings": string[]} with 4-7 ' +
    'section headings for the article outline. No prose outside the JSON.';
  const prompt = `Article topic: ${topic}\nTarget keywords: ${keywords || '(none given)'}\nTone: ${tone}`;

  const text = await completeWithActiveProvider({ prompt, system, temperature: 0.4, maxTokens: 600 });
  const parsed = text ? parseOutlineResponse(text) : null;
  if (parsed) {
    return NextResponse.json({ ...parsed, generated: 'ai' });
  }

  return NextResponse.json({
    ...buildOutlineTemplate(topic, keywords, tone),
    generated: 'template',
  });
}
