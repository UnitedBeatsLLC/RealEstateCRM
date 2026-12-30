/**
 * Pure TCPA opt-out / opt-in keyword state (dependency-free seam for tests).
 * Outbound senders consult this via tcpa.isOptedOut before messaging a lead.
 */

export const OPT_OUT_RE = /\b(stop|unsubscribe|do not contact|remove me|take me off)\b/i;

// Opt-in is matched only when the whole message is the keyword ("START" as a
// sentence fragment like "start the paperwork" must NOT re-subscribe a lead -
// messaging an opted-out lead is a TCPA violation, so the false-positive
// direction has to be opt-OUT, never opt-in.
export const OPT_IN_RE = /^\s*(start|unstop|subscribe)\s*$/i;

/**
 * Latest-intent scan over inbound bodies, newest first: the first opt-out or
 * opt-in keyword decides ("STOP" then later "START" = opted back in).
 */
export function latestOptState(bodies: string[]): 'out' | 'in' | null {
  for (const body of bodies) {
    if (OPT_OUT_RE.test(body || '')) return 'out';
    if (OPT_IN_RE.test(body || '')) return 'in';
  }
  return null;
}
