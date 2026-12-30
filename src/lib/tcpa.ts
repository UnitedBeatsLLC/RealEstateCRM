/**
 * TCPA quiet-hours + opt-out enforcement for outbound SMS/calls.
 *
 * TCPA safe-harbor: no calls or texts before 8:00 AM or after 9:00 PM in the
 * recipient's local time. Without a per-recipient timezone lookup we use the
 * brokerage timezone (DISPLAY_TZ = America/Detroit), matching the timezone
 * pin in format-display.ts. Per-recipient area-code -> timezone is a future
 * refinement; the conservative brokerage-local window is the safe default.
 *
 * Opt-out: a lead that has sent STOP / UNSUBSCRIBE / "do not contact" via any
 * inbound Message must not receive further campaign outreach.
 */
import prisma from './prisma';
import { OPT_IN_RE, OPT_OUT_RE, latestOptState } from './opt-state';

export { OPT_IN_RE, OPT_OUT_RE, latestOptState } from './opt-state';

const QUIET_START_HOUR = 8; // 8:00 AM local — first allowed send
const QUIET_END_HOUR = 21; // 9:00 PM local — last allowed send

/** True when the current time (in brokerage TZ) falls inside TCPA quiet hours. */
export function isQuietHours(now: Date = new Date()): boolean {
  const hour = Number(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Detroit',
      hour: 'numeric',
      hour12: false,
    }).format(now),
  );
  return hour < QUIET_START_HOUR || hour >= QUIET_END_HOUR;
}

/**
 * True when the lead has an inbound Message whose latest opt signal is opt-out.
 * Scans the lead's inbound messages newest-first; first STOP/START hit decides.
 */
export async function isOptedOut(leadId: string, workspaceId: string): Promise<boolean> {
  const inbound = await prisma.message.findMany({
    where: { leadId, workspaceId, direction: 'inbound' },
    orderBy: { createdAt: 'desc' },
    take: 50,
    select: { body: true },
  });
  return latestOptState(inbound.map((m) => m.body || '')) === 'out';
}
