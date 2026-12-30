import prisma from './prisma';
import { sendMail } from './email-config';
import { lookupPropertyData } from './property-data';
import {
  composeValuationReport,
  computeNextRunAt,
  isPendingReportRequest,
  parseReportRequest,
  withOutcome,
  type ReportRequest,
} from './report-requests';

/**
 * Report request worker (Tick AD, 2026-12-30; recurring subscriptions Tick AH).
 *
 * Fulfills ONE-SHOT report requests logged by the LeadDetail modals
 * (Activity rows of type VALUATION_REPORT / MARKET_SNAPSHOT carrying
 * metadata.reportRequest) and runs DUE recurring ReportSubscription rows
 * (valuation only - market snapshots skip with the honest reason until a
 * market data source exists). Valuation reports are generated from the real
 * BS&A/Realcomp lookup and emailed to the lead when an address is on file.
 *
 * Invoked by /api/cron/reports behind the CRON_SECRET gate.
 */

export type ReportRunSummary = {
  scanned: number;
  generated: number;
  emailed: number;
  skipped: number;
  failed: number;
  recurring: number;
  outcomes: string[];
};

export async function processReportRequests(limit = 20): Promise<ReportRunSummary> {
  const summary: ReportRunSummary = {
    scanned: 0,
    generated: 0,
    emailed: 0,
    skipped: 0,
    failed: 0,
    recurring: 0,
    outcomes: [],
  };

  const rows = await prisma.activity.findMany({
    where: { type: { in: ['VALUATION_REPORT', 'MARKET_SNAPSHOT'] } },
    orderBy: { createdAt: 'asc' },
    take: 200,
    select: { id: true, type: true, metadata: true, leadId: true, workspaceId: true },
  });

  const pending: { row: (typeof rows)[number]; req: ReportRequest }[] = [];
  for (const row of rows) {
    const req = parseReportRequest(row.metadata);
    if (isPendingReportRequest(req)) {
      pending.push({ row, req: req! });
      if (pending.length >= limit) break;
    }
  }
  summary.scanned = pending.length;

  for (const { row, req } of pending) {
    if (req.kind === 'valuation_report') {
      await fulfillValuation(row, req, summary);
    } else {
      // No market-data source exists in the fleet; skip with the honest
      // reason rather than fabricating neighborhood metrics.
      const outcome = 'skipped: no market data source configured';
      await prisma.activity.update({
        where: { id: row.id },
        data: { metadata: withOutcome(req, outcome) },
      });
      await prisma.activity.create({
        data: {
          type: 'NOTE',
          content: `Market snapshot request for ${req.city || 'the target area'} not generated: no market data source is configured. The request stays fulfilled-skipped.`,
          workspaceId: row.workspaceId,
          leadId: row.leadId,
          metadata: JSON.stringify({ reportSkipped: true, reason: outcome }),
        },
      });
      summary.skipped += 1;
      summary.outcomes.push(`${row.id}: ${outcome}`);
    }
  }

  await processDueSubscriptions(summary);

  return summary;
}

/**
 * Shared deliver core: lookup -> compose -> email -> report Activity.
 * Returns the outcome string (recorded on request rows / subscriptions).
 */
async function generateAndDeliverValuation(
  workspaceId: string,
  leadId: string | null,
  requestedAddress: string,
  summary: ReportRunSummary,
): Promise<string> {
  const lookup = await lookupPropertyData({ address: requestedAddress });
  if (!lookup.ok) {
    summary.failed += 1;
    return `failed: ${lookup.error}`;
  }

  const report = composeValuationReport(lookup.data, lookup.source, requestedAddress);
  summary.generated += 1;

  // Email the lead when an address is on file; record the real mode
  // (AWS_SES / RESEND / SIMULATION) so the timeline never overstates delivery.
  let emailNote = 'not emailed: no email on file for this lead';
  if (leadId) {
    const lead = await prisma.lead.findUnique({
      where: { id: leadId },
      select: { contact: { select: { email: true } } },
    });
    const to = lead?.contact?.email;
    if (to) {
      const sent = await sendMail({
        to,
        subject: `Valuation report: ${requestedAddress}`,
        message: report,
      });
      if (sent.success) {
        emailNote = `emailed to ${to} (mode: ${sent.mode})`;
        summary.emailed += 1;
      } else {
        emailNote = `email failed: ${sent.error}`;
        summary.failed += 1;
      }
    }
  }

  await prisma.activity.create({
    data: {
      type: 'VALUATION_REPORT',
      content: report,
      workspaceId,
      leadId,
      metadata: JSON.stringify({ reportGenerated: true, source: lookup.source, email: emailNote }),
    },
  });
  return `generated (${lookup.source}); ${emailNote}`;
}

async function fulfillValuation(
  row: { id: string; leadId: string | null; workspaceId: string },
  req: ReportRequest,
  summary: ReportRunSummary,
) {
  const outcome = await generateAndDeliverValuation(
    row.workspaceId,
    row.leadId,
    req.address || '',
    summary,
  );
  await prisma.activity.update({
    where: { id: row.id },
    data: { metadata: withOutcome(req, outcome) },
  });
  summary.outcomes.push(`${row.id}: ${outcome}`);
}

/**
 * Recurring pass (Tick AH): run every active subscription whose nextRunAt is
 * due, then advance its cadence. Valuation only - the action rejects
 * market_snapshot kinds because no market data source exists.
 */
async function processDueSubscriptions(summary: ReportRunSummary) {
  const due = await prisma.reportSubscription.findMany({
    where: { active: true, kind: 'valuation_report', nextRunAt: { lte: new Date() } },
    orderBy: { nextRunAt: 'asc' },
    take: 20,
  });

  for (const sub of due) {
    const outcome = await generateAndDeliverValuation(
      sub.workspaceId,
      sub.leadId,
      sub.address,
      summary,
    );
    await prisma.reportSubscription.update({
      where: { id: sub.id },
      data: {
        lastRunAt: new Date(),
        nextRunAt: computeNextRunAt(sub.frequency),
        // A lookup failure does not stop the cadence - retry at the next run.
      },
    });
    summary.recurring += 1;
    summary.outcomes.push(`sub ${sub.id}: ${outcome}`);
  }
}
