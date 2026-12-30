import prisma from './prisma';
import { sendMail } from './email-config';
import { lookupPropertyData } from './property-data';
import {
  composeValuationReport,
  isPendingReportRequest,
  parseReportRequest,
  withOutcome,
  type ReportRequest,
} from './report-requests';

/**
 * Report request worker (Tick AD, 2026-12-30).
 *
 * Fulfills ONE-SHOT report requests logged by the LeadDetail modals
 * (Activity rows of type VALUATION_REPORT / MARKET_SNAPSHOT carrying
 * metadata.reportRequest). Valuation reports are generated from the real
 * BS&A/Realcomp lookup and emailed to the lead when an address is on file;
 * market snapshots are skipped with the honest reason until a market data
 * source exists. Recurring delivery is NOT implemented - each request row is
 * fulfilled once, and the UI copy says so.
 *
 * Invoked by /api/cron/reports behind the CRON_SECRET gate.
 */

export type ReportRunSummary = {
  scanned: number;
  generated: number;
  emailed: number;
  skipped: number;
  failed: number;
  outcomes: string[];
};

export async function processReportRequests(limit = 20): Promise<ReportRunSummary> {
  const summary: ReportRunSummary = {
    scanned: 0,
    generated: 0,
    emailed: 0,
    skipped: 0,
    failed: 0,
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

  return summary;
}

async function fulfillValuation(
  row: { id: string; leadId: string | null; workspaceId: string },
  req: ReportRequest,
  summary: ReportRunSummary,
) {
  const requestedAddress = req.address || '';
  const lookup = await lookupPropertyData({ address: requestedAddress });

  if (!lookup.ok) {
    const outcome = `failed: ${lookup.error}`;
    await prisma.activity.update({
      where: { id: row.id },
      data: { metadata: withOutcome(req, outcome) },
    });
    summary.failed += 1;
    summary.outcomes.push(`${row.id}: ${outcome}`);
    return;
  }

  const report = composeValuationReport(lookup.data, lookup.source, requestedAddress);
  summary.generated += 1;

  // Email the lead when an address is on file; record the real mode
  // (AWS_SES / RESEND / SIMULATION) so the timeline never overstates delivery.
  let emailNote = 'not emailed: no email on file for this lead';
  if (row.leadId) {
    const lead = await prisma.lead.findUnique({
      where: { id: row.leadId },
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
      workspaceId: row.workspaceId,
      leadId: row.leadId,
      metadata: JSON.stringify({ reportGenerated: true, source: lookup.source, email: emailNote }),
    },
  });
  await prisma.activity.update({
    where: { id: row.id },
    data: { metadata: withOutcome(req, `generated (${lookup.source}); ${emailNote}`) },
  });
  summary.outcomes.push(`${row.id}: generated (${lookup.source}); ${emailNote}`);
}
