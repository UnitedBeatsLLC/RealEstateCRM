/**
 * SEO analysis helpers (Tick AG, 2026-12-30) - pure seam so the planner and the
 * tests exercise the real math. No invented metrics: density is a literal word
 * count, and the JSON-LD carries only fields the caller actually has.
 */

export type KeywordAnalysis = {
  keyword: string;
  occurrences: number;
  totalWords: number;
  densityPct: number;
  inTitle: boolean;
};

/**
 * Keyword density = (occurrences x word-length of keyword) / total words.
 * The keyword is matched case-insensitively as whole word(s).
 */
export function analyzeKeyword(input: {
  title: string;
  content: string;
  keyword: string;
}): KeywordAnalysis {
  const keyword = input.keyword.trim();
  const words = (input.content.match(/[\p{L}\p{N}'’-]+/gu) ?? []).length;
  if (!keyword) {
    return { keyword: '', occurrences: 0, totalWords: words, densityPct: 0, inTitle: false };
  }
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'giu');
  const occurrences = (input.content.match(re) ?? []).length;
  const keywordWords = (keyword.match(/[\p{L}\p{N}'’-]+/gu) ?? []).length;
  const densityPct = words > 0 ? Math.round(((occurrences * keywordWords) / words) * 1000) / 10 : 0;
  const inTitle = new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'iu').test(input.title);
  return { keyword, occurrences, totalWords: words, densityPct, inTitle };
}

export type JsonLdInput = {
  headline: string;
  description: string;
  datePublished: string; // ISO
  authorName?: string;
  imageUrl?: string;
  siteTitle: string;
  siteUrl: string;
  organizationName?: string;
  telephone?: string;
  address?: string;
};

/**
 * Schema.org JSON-LD (@graph: LocalBusiness + Article) for a published post.
 * Only fields with real values are emitted - no placeholder URLs, no invented
 * ratings or prices.
 */
export function buildArticleJsonLd(input: JsonLdInput): Record<string, unknown> {
  const business: Record<string, unknown> = {
    '@type': 'RealEstateAgent',
    name: input.organizationName || input.siteTitle,
  };
  if (input.telephone) business.telephone = input.telephone;
  if (input.address) business.address = { '@type': 'PostalAddress', streetAddress: input.address };
  business.url = input.siteUrl;

  const article: Record<string, unknown> = {
    '@type': 'Article',
    headline: input.headline,
    description: input.description,
    datePublished: input.datePublished,
    mainEntityOfPage: `${input.siteUrl.replace(/\/$/, '')}/blog`,
    publisher: { '@type': 'Organization', name: input.organizationName || input.siteTitle },
  };
  if (input.authorName) article.author = { '@type': 'Person', name: input.authorName };
  if (input.imageUrl) article.image = input.imageUrl;

  return {
    '@context': 'https://schema.org',
    '@graph': [business, article],
  };
}
