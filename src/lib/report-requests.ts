import type { PropertyRecord } from './property-data';

/**
 * Report-request metadata helpers (Tick AD, 2026-12-30) - pure seam for the
 * MARKET_SNAPSHOT / VALUATION_REPORT request rows the LeadDetail modals log.
 * Requests are ONE-SHOT per row: the report worker fulfills each pending row
 * once. Recurring delivery is a separate, still-unbuilt feature - the UI copy
 * says exactly that.
 */

export type ReportKind = 'market_snapshot' | 'valuation_report';

export type ReportRequest = {
  kind: ReportKind;
  address?: string;
  city?: string;
  frequency: string;
  requestedAt: string;
  fulfilledAt?: string;
  outcome?: string;
};

export function buildReportRequestMeta(
  kind: ReportKind,
  fields: { address?: string; city?: string; frequency: string },
): string {
  const req: ReportRequest = {
    kind,
    address: fields.address || undefined,
    city: fields.city || undefined,
    frequency: fields.frequency,
    requestedAt: new Date().toISOString(),
  };
  return JSON.stringify({ reportRequest: req });
}

export function parseReportRequest(metadata: string | null | undefined): ReportRequest | null {
  if (!metadata) return null;
  try {
    const parsed = JSON.parse(metadata) as { reportRequest?: ReportRequest };
    const req = parsed.reportRequest;
    if (!req || (req.kind !== 'market_snapshot' && req.kind !== 'valuation_report')) return null;
    return req;
  } catch {
    return null;
  }
}

/** Pending = a real request row that the worker has not fulfilled or skipped yet. */
export function isPendingReportRequest(req: ReportRequest | null): boolean {
  return !!req && !req.fulfilledAt && !req.outcome;
}

export function withOutcome(req: ReportRequest, outcome: string): string {
  return JSON.stringify({
    reportRequest: { ...req, fulfilledAt: new Date().toISOString(), outcome },
  });
}

/**
 * Next run time for a recurring report cadence (Tick AH). Month arithmetic uses
 * setMonth (Jan 31 + 1 month lands on Mar 3 in JS - acceptable for a report
 * cadence; the exact day is not a compliance boundary).
 */
export function computeNextRunAt(frequency: string, from: Date = new Date()): Date {
  const months = frequency === 'BIMONTHLY' ? 2 : frequency === 'QUARTERLY' ? 3 : 1;
  const next = new Date(from);
  next.setMonth(next.getMonth() + months);
  return next;
}

/**
 * Compose the valuation report text from a real property record. Every figure
 * is copied from the record; `source` is always named so the reader knows
 * whether it came from BS&A, Realcomp, or neither.
 */
export function composeValuationReport(data: PropertyRecord, source: string, requestedAddress: string): string {
  const lines = [
    `Valuation report for ${requestedAddress}`,
    `Source: ${source === 'bsa' ? 'BS&A Online' : source === 'realcomp' ? 'Realcomp' : source}`,
    '',
  ];
  if (data.owner) lines.push(`Owner of record: ${data.owner}`);
  if (data.propertyType) lines.push(`Property type: ${data.propertyType}`);
  if (data.yearBuilt) lines.push(`Year built: ${data.yearBuilt}`);
  if (data.squareFeet) lines.push(`Square feet: ${data.squareFeet}`);
  if (data.bedrooms || data.bathrooms) {
    lines.push(`Beds/baths: ${data.bedrooms ?? '-'} / ${data.bathrooms ?? '-'}`);
  }
  if (data.marketValue != null) lines.push(`Market value: ${data.marketValue}`);
  if (data.assessedValue != null) lines.push(`Assessed value: ${data.assessedValue}`);
  if (data.taxableValue != null) lines.push(`Taxable value: ${data.taxableValue}`);
  if (data.lastSalePrice != null) {
    lines.push(`Last sale: ${data.lastSalePrice}${data.lastSaleDate ? ` (${data.lastSaleDate})` : ''}`);
  }
  lines.push('');
  lines.push('Figures are copied from the county/MLS record above; no estimate model is applied.');
  return lines.join('\n');
}
