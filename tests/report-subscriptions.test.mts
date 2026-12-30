import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { computeNextRunAt } from '../src/lib/report-requests.ts';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

const action = read('src/lib/actions/report-subscriptions.ts');
const scheduler = read('src/lib/report-scheduler.ts');
const schema = read('prisma/schema.prisma');
const ddlPath = 'prisma/migrations/20261230_add_report_subscription/migration.sql';
const lead = read('src/components/LeadDetailLayoutClient.tsx');

test('computeNextRunAt advances the cadence correctly', () => {
  const from = new Date('2026-06-15T12:00:00Z');
  const monthly = computeNextRunAt('MONTHLY', from);
  assert.equal(monthly.getUTCMonth(), 6); // July
  assert.equal(monthly.getUTCDate(), 15);
  const bimonthly = computeNextRunAt('BIMONTHLY', from);
  assert.equal(bimonthly.getUTCMonth(), 7); // August
  const quarterly = computeNextRunAt('QUARTERLY', from);
  assert.equal(quarterly.getUTCMonth(), 8); // September
  // Unknown frequencies degrade to monthly (the safe default).
  assert.equal(computeNextRunAt('WEIRD', from).getUTCMonth(), 6);
});

test('subscription action is gated and honest about kinds', () => {
  assert.ok(action.includes('requireWorkspaceAccess'));
  assert.ok(action.includes('isAtLeastRole'));
  assert.ok(action.includes("kind !== 'valuation_report'"));
  assert.ok(action.includes('Recurring market snapshots are not connected yet (no market data source)'));
  assert.ok(action.includes('computeNextRunAt'));
  assert.ok(action.includes("['MONTHLY', 'BIMONTHLY', 'QUARTERLY']"));
  assert.ok(action.includes('prisma.reportSubscription.create'));
});

test('worker runs due subscriptions and advances their cadence', () => {
  assert.ok(scheduler.includes('processDueSubscriptions'));
  assert.ok(scheduler.includes('generateAndDeliverValuation'));
  assert.ok(scheduler.includes('nextRunAt: { lte: new Date() }'));
  assert.ok(scheduler.includes('nextRunAt: computeNextRunAt(sub.frequency)'));
  assert.ok(scheduler.includes('summary.recurring += 1'));
  // The one-shot path and the recurring path share one deliver core (no drift).
  assert.ok(scheduler.includes('await generateAndDeliverValuation('));
});

test('ReportSubscription model ships as targeted DDL', () => {
  assert.ok(/model ReportSubscription \{[\s\S]*?nextRunAt\s+DateTime/.test(schema));
  assert.ok(/model ReportSubscription \{[\s\S]*?@@index\(\[active, nextRunAt\]\)/.test(schema));
  assert.ok(/model Workspace \{[\s\S]*?reportSubscriptions\s+ReportSubscription\[\]/.test(schema));
  assert.ok(/model Lead \{[\s\S]*?reportSubscriptions\s+ReportSubscription\[\]/.test(schema));
  assert.ok(existsSync(join(root, ddlPath)), 'subscription DDL carrier must exist');
  const ddl = read(ddlPath);
  assert.ok(ddl.includes('CREATE TABLE "ReportSubscription"'));
  assert.ok(ddl.includes('CREATE INDEX "ReportSubscription_active_nextRunAt_idx"'));
  // New table only - never re-create pre-existing tables (the drift-trap class).
  assert.ok(!ddl.includes('CREATE TABLE "User"'));
  assert.ok(!ddl.includes('CREATE TABLE "Lead"'));
});

test('valuation modal creates the subscription and the copy matches', () => {
  assert.ok(lead.includes('createReportSubscriptionAction'));
  assert.ok(lead.includes("subForm.append('kind', 'valuation_report')"));
  assert.ok(lead.includes('Recurring valuation reports repeat on your selected cadence'));
  assert.ok(lead.includes('the recurring schedule failed'));
  assert.ok(lead.includes('Recurring market snapshots are not connected yet'));
});
