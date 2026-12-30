/**
 * Pure SEO outline helpers (Tick AB, 2026-12-30). Dependency-free so tests can
 * exercise the real template + LLM-response parsing without the server graph.
 */

export type Outline = {
  title: string;
  headings: string[];
};

/**
 * Deterministic fallback outline used when no AI provider is configured
 * (completeWithActiveProvider returns null). Honest labeling is the caller's job.
 */
export function buildOutlineTemplate(topic: string, keywords: string, tone: string): Outline {
  const cleanTopic = topic.trim();
  const primary = keywords.split(',')[0]?.trim() || cleanTopic;
  return {
    title: `${cleanTopic}`,
    headings: [
      `Why ${cleanTopic} Matters`,
      `What Buyers and Sellers Ask About ${primary}`,
      `Local Market Perspective (${tone.toLowerCase()})`,
      'Key Takeaways',
      'Next Steps',
    ],
  };
}

/**
 * Assemble the article markdown that gets stored in BlogPost.content.
 * With a generated body present it is the article text; without one the
 * outline skeleton stands in (honest: the planner has no prose yet).
 */
export function assembleArticleMarkdown(input: {
  title: string;
  headings: string[];
  metaDesc: string;
  includeCTA: boolean;
  body?: string;
}): string {
  const lines = [`# ${input.title}`];
  const body = input.body?.trim();
  if (body) {
    lines.push(body);
  } else {
    for (const h of input.headings) lines.push(`## ${h}`);
  }
  if (input.metaDesc.trim()) lines.push(input.metaDesc.trim());
  if (input.includeCTA) {
    lines.push('---');
    lines.push('Interested in this topic? Contact our team for a personal consultation.');
  }
  return lines.join('\n\n');
}

/**
 * Parse an LLM outline response. Accepts bare JSON, fenced ```json blocks, or
 * JSON embedded in prose. Returns null when nothing parseable is found - the
 * caller then falls back to buildOutlineTemplate.
 */
export function parseOutlineResponse(text: string): Outline | null {
  const trimmed = (text ?? '').trim();
  if (!trimmed) return null;

  const candidates: string[] = [];
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) candidates.push(fenced[1].trim());
  const brace = trimmed.match(/\{[\s\S]*\}/);
  if (brace) candidates.push(brace[0]);
  candidates.push(trimmed);

  for (const raw of candidates) {
    try {
      const parsed = JSON.parse(raw) as { title?: unknown; headings?: unknown };
      const title = typeof parsed.title === 'string' ? parsed.title.trim() : '';
      const headings = Array.isArray(parsed.headings)
        ? parsed.headings
            .filter((h): h is string => typeof h === 'string' && h.trim() !== '')
            .map((h) => h.trim())
        : [];
      if (title && headings.length > 0) return { title, headings };
    } catch {
      // try next candidate
    }
  }
  return null;
}
