import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { requireWorkspaceAccess, workspaceErrorResponse } from '@/lib/workspace-access';
import { completeWithActiveProvider } from '@/lib/ai/active-provider';

/**
 * SEO article body generation (Tick AC, 2026-12-30) - the prose half of the
 * outline -> body pipeline. Real LLM call through the active provider; when
 * none is configured a labeled skeleton is returned instead (`generated`:
 * 'ai' | 'template') so the UI never misattributes the source. The returned
 * body is editable before publish - nothing auto-publishes.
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

  const title = String(body.title ?? '').trim();
  const headings: string[] = Array.isArray(body.headings)
    ? body.headings.filter((h: unknown): h is string => typeof h === 'string' && h.trim() !== '')
    : [];
  const keywords = String(body.keywords ?? '').trim();
  const tone = String(body.tone ?? 'Professional').trim();
  if (!title || headings.length === 0) {
    return NextResponse.json({ error: 'title and headings are required' }, { status: 400 });
  }

  const system =
    'You are a real estate content writer. Write a complete article in Markdown. ' +
    'Start directly with the first ## section heading - no top-level title, no prose ' +
    'before the first heading. Use EXACTLY these section headings, in order, as ## ' +
    'sections: ' +
    headings.map((h) => `"${h}"`).join(', ') +
    '. Return ONLY the article Markdown.';
  const prompt = `Article title: ${title}\nTarget keywords: ${keywords || '(none given)'}\nTone: ${tone}`;

  const text = await completeWithActiveProvider({ prompt, system, temperature: 0.6, maxTokens: 2000 });
  const generated = text?.trim();
  if (generated && generated.includes('##')) {
    return NextResponse.json({ body: generated, generated: 'ai' });
  }

  // Honest skeleton: one labeled placeholder per section - what the user would
  // actually publish, visible and editable, never dressed up as generated prose.
  const skeleton = headings
    .map((h) => `## ${h}\n\n_(Section text not generated - no AI provider configured.)_`)
    .join('\n\n');
  return NextResponse.json({ body: skeleton, generated: 'template' });
}
