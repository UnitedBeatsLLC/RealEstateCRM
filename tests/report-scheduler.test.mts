import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  buildReportRequestMeta,
  parseReportRequest,
  isPendingReportRequest,
  withOutcome,
  composeValuationReport,
} from '../src/lib/report-requests.ts';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

const scheduler = read('src/lib/report-scheduler.ts');
const cronRoute = read('src/app/api/cron/reports/route.ts');
const propertyLib = read('src/lib/property-data.ts');
const propertyRoute = read('src/app/api/property-data/route.ts');
const lead = read('src/components/LeadDetailLayoutClient.tsx');
const activitySchema = read('src/lib/validations/activity.ts');

test('report request metadata round-trips and tracks pending vs fulfilled', () => {
  const meta = buildReportRequestMeta('valuation_report', {
    address: '123 Main St, Warren, MI',
    frequency: 'monthly',
  });
  const req = parseReportRequest(meta);
  assert.ok(req);
  assert.equal(req!.kind, 'valuation_report');
  assert.equal(req!.address, '123 Main St, Warren, MI');
  assert.equal(req!.frequency, 'monthly');
  assert.ok(isPendingReportRequest(req));

  const done = parseReportRequest(withOutcome(req!, 'generated (bsa)'));
  assert.ok(!isPendingReportRequest(done));
  assert.equal(done!.outcome, 'generated (bsa)');

  // Legacy rows (no metadata) and garbage are never treated as requests.
  assert.equal(parseReportRequest(null), null);
  assert.equal(parseReportRequest('not json'), null);
  assert.equal(parseReportRequest(JSON.stringify({ unrelated: true })), null);
});

test('composeValuationReport copies real figures and names the source', () => {
  const report = composeValuationReport(
    {
      address: '123 Main St',
      marketValue: 250000,
      assessedValue: 125000,
      taxableValue: 120000,
      owner: 'Jane Doe',
      yearBuilt: 1998,
      squareFeet: 1800,
      bedrooms: 3,
      bathrooms: 2,
      lastSalePrice: 210000,
      lastSaleDate: '2019-06-01',
    },
    'bsa',
    '123 Main St, Warren, MI',
  );
  assert.ok(report.includes('Source: BS&A Online'));
  assert.ok(report.includes('Market value: 250000'));
  assert.ok(report.includes('Owner of record: Jane Doe'));
  assert.ok(report.includes('Last sale: 210000 (2019-06-01)'));
  assert.ok(report.includes('no estimate model is applied'));
});

test('scheduler fulfills valuations from real lookups and skips snapshots honestly', () => {
  assert.ok(scheduler.includes('lookupPropertyData'));
  assert.ok(scheduler.includes('sendMail'));
  assert.ok(scheduler.includes('composeValuationReport'));
  assert.ok(scheduler.includes('withOutcome'));
  assert.ok(scheduler.includes('skipped: no market data source configured'));
  assert.ok(scheduler.includes("mode: ${sent.mode}"));
  assert.ok(scheduler.includes('not emailed: no email on file'));
});

test('report cron route is fail-closed behind CRON_SECRET', () => {
  assert.ok(cronRoute.includes('CRON_SECRET'));
  assert.ok(cronRoute.includes('status: 503'));
  assert.ok(cronRoute.includes('Bearer ${cronSecret}'));
  assert.ok(cronRoute.includes('processReportRequests'));
});

test('property lookup is a shared lib and the route delegates to it', () => {
  assert.ok(propertyLib.includes('export async function lookupPropertyData'));
  assert.ok(propertyLib.includes('Never fabricate') || propertyLib.includes('never fabricate'));
  assert.ok(propertyRoute.includes('lookupPropertyData'));
  // Route no longer carries its own provider fetch + normalizers (no duplication).
  assert.ok(!propertyRoute.includes('normalizeBSAData'));
  assert.ok(!propertyRoute.includes('normalizeRealcompData'));
});

test('LeadDetail report requests log honest one-shot semantics with structured metadata', () => {
  assert.ok(!lead.includes('Scheduled automated Market Snapshot'));
  assert.ok(!lead.includes('Configured automated monthly CMA'));
  assert.ok(lead.includes('Market snapshot requested for'));
  assert.ok(lead.includes('Valuation report requested for:'));
  assert.ok(lead.includes('one-shot generation only - recurring delivery not connected'));
  assert.ok(lead.includes('buildReportRequestMeta'));
  assert.ok(lead.includes('Recurring market snapshots are not connected yet'));
  // Valuation recurring is real now (Tick AH) - the honest line names the worker.
  assert.ok(!lead.includes('Recurring valuation reports are not connected yet'));
  assert.ok(lead.includes('The report worker generates it once'));
});

test('activity schema and action carry report-request metadata', () => {
  assert.ok(activitySchema.includes('metadata: z.string().optional().nullable()'));
  const action = read('src/lib/actions/activity.ts');
  assert.ok(action.includes("formData.get('metadata')"));
  assert.ok(action.includes('metadata: data.metadata || null'));
});
