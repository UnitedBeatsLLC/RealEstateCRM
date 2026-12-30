'use server';

import { getServerSession } from 'next-auth/next';
import prisma from '@/lib/prisma';
import { authOptions } from '@/lib/auth';
import { requireWorkspaceAccess } from '@/lib/workspace-access';
import { AppRole, isAtLeastRole } from '@/lib/permissions';
import { computeNextRunAt } from '@/lib/report-requests';

/**
 * Recurring valuation-report subscriptions (Tick AH, 2026-12-30).
 * One subscription = one report per cadence interval for one lead + address.
 * market_snapshot is deliberately rejected: no market data source exists in the
 * fleet, so a recurring snapshot would only generate skip noise every cycle.
 */
export async function createReportSubscriptionAction(formData: FormData) {
  const session = await getServerSession(authOptions);
  const access = await requireWorkspaceAccess(session);

  if (!isAtLeastRole(access.workspaceRole, AppRole.REALTOR_AGENT)) {
    return { error: 'Insufficient permissions to schedule reports.' };
  }

  const leadId = String(formData.get('leadId') ?? '');
  const address = String(formData.get('address') ?? '').trim();
  const frequency = String(formData.get('frequency') ?? 'MONTHLY').toUpperCase();
  const kind = String(formData.get('kind') ?? 'valuation_report');

  if (!leadId || !address) {
    return { error: 'leadId and address are required.' };
  }
  if (kind !== 'valuation_report') {
    return {
      error: 'Recurring market snapshots are not connected yet (no market data source).',
    };
  }
  if (!['MONTHLY', 'BIMONTHLY', 'QUARTERLY'].includes(frequency)) {
    return { error: 'frequency must be MONTHLY, BIMONTHLY, or QUARTERLY.' };
  }

  const lead = await prisma.lead.findFirst({
    where: { id: leadId, workspaceId: access.workspaceId },
    select: { id: true },
  });
  if (!lead) {
    return { error: 'Lead not found.' };
  }

  const subscription = await prisma.reportSubscription.create({
    data: {
      kind,
      address,
      frequency,
      // First repeat lands one cadence interval out - the accompanying one-shot
      // request row covers the immediate first report.
      nextRunAt: computeNextRunAt(frequency),
      leadId,
      workspaceId: access.workspaceId,
    },
  });

  return {
    success: true,
    id: subscription.id,
    nextRunAt: subscription.nextRunAt.toISOString(),
  };
}
