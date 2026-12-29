import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

const website = read('src/lib/actions/website.ts');
const leadsPage = read('src/app/dashboard/leads/page.tsx');
const marketing = read('src/app/dashboard/marketing/page.tsx');
const processor = read('src/lib/campaign-processor.ts');

test('landing-page capture calls the Smart Plan auto-enroll hook', () => {
  assert.ok(website.includes("import { checkAndAutoEnrollLead } from '@/lib/campaign-processor'"));
  assert.ok(website.includes("await checkAndAutoEnrollLead(lead.id, 'LEAD_CREATED')"));
});

test('the public-path hook cannot fail the visitor submission', () => {
  assert.ok(website.includes('.catch((e) => {'));
  assert.ok(website.includes('Smart Plan auto-enroll failed for landing-page lead'));
});

test('dashboard and landing capture share the same LEAD_CREATED trigger', () => {
  const dashboardCall = leadsPage.includes("checkAndAutoEnrollLead(lead.id, 'LEAD_CREATED')");
  const landingCall = website.includes("checkAndAutoEnrollLead(lead.id, 'LEAD_CREATED')");
  assert.ok(dashboardCall && landingCall);
});

test('marketing does not claim persisted scores on capture', () => {
  assert.ok(!marketing.includes('create scored CRM leads'));
  assert.ok(marketing.includes('Smart Plan auto-enrollment'));
});

test('checkAndAutoEnrollLead is the Smart Plan enroller, and it is reachable', () => {
  // The function matches on prisma.smartPlan and sets lead.smartPlanId.
  assert.ok(processor.includes('prisma.smartPlan.findMany'));
  assert.ok(processor.includes('smartPlanId: campaign.id'));
  // Reachable from both the dashboard leads page and the public capture action.
  assert.ok(leadsPage.includes('checkAndAutoEnrollLead'));
  assert.ok(website.includes('checkAndAutoEnrollLead'));
});
