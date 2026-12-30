/**
 * Pure TextCode matching helpers (Tick AA). Dependency-free so tests can
 * exercise the real matcher without the Prisma/import graph.
 */

export type TextCodeCandidate = {
  id: string;
  keyword: string;
  phoneNumber: string;
  responseMessage: string;
  workspaceId: string;
};

export function normalizeKeyword(s: string): string {
  return (s ?? '').toUpperCase().replace(/\s+/g, '');
}

/** Digits-only phone form with the US country code stripped, for tolerant matching. */
export function phoneDigits(s: string): string {
  const d = (s ?? '').replace(/\D/g, '');
  return d.length === 11 && d.startsWith('1') ? d.slice(1) : d;
}

/**
 * Pick the code for an inbound text: keyword must match the whole body or its
 * first token (normalized); a candidate whose rider number matches the To number
 * wins over one that does not.
 */
export function matchTextCode(
  candidates: TextCodeCandidate[],
  inboundBody: string,
  to: string,
): TextCodeCandidate | null {
  const full = normalizeKeyword(inboundBody);
  const firstToken = normalizeKeyword((inboundBody ?? '').trim().split(/\s+/)[0] ?? '');
  const byKeyword = candidates.filter((c) => {
    const k = normalizeKeyword(c.keyword);
    return k !== '' && (k === full || k === firstToken);
  });
  if (byKeyword.length === 0) return null;
  const toDigits = phoneDigits(to);
  const byPhone = byKeyword.filter((c) => phoneDigits(c.phoneNumber) === toDigits);
  return byPhone[0] ?? byKeyword[0];
}
