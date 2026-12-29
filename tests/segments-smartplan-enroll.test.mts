import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

const seg = read('src/components/SegmentsClient.tsx');
const lead = read('src/components/LeadDetailLayoutClient.tsx');
const enrollSrc = read('src/lib/actions/lead.ts');

test('SegmentsClient Smart Plan apply is wired to the real enroll action', () => {
  assert.ok(seg.includes("import { enrollLeadInSmartPlanAction } from '@/lib/actions/lead';"));
  assert.ok(seg.includes('enrollLeadInSmartPlanAction(id, selectedPlanId)'));
  assert.ok(!seg.includes('Smart Plan applied to'));
  assert.ok(seg.includes('Enrolled ${ok} lead'));
});

test('Smart Plan enroll reports honest N/M outcomes on partial failure', () => {
  assert.ok(seg.includes('Enrolled ${ok}/${targetIds.length}'));
  assert.ok(seg.includes('failures[0]'));
});

test('SegmentsClient Mass SMS no longer claims a simulation ran', () => {
  assert.ok(!seg.includes('Mass SMS simulation triggered'));
  assert.ok(seg.includes('Mass SMS is not connected yet'));
  assert.ok(seg.includes('Message not sent to'));
});

test('LeadDetail Documents stubs no longer claim folder/cloud actions ran', () => {
  assert.ok(!lead.includes('Select a cloud provider to authorize.'));
  assert.ok(!lead.includes('Simulating integration with'));
  assert.ok(lead.includes('Add Folder is not connected yet'));
  assert.ok(lead.includes('integration is not connected yet'));
});

test('enrollLeadInSmartPlanAction backing exists and sets smartPlanId', () => {
  assert.ok(enrollSrc.includes('export async function enrollLeadInSmartPlanAction'));
  assert.ok(enrollSrc.includes('smartPlanId'));
});

test('real LeadDetail upload path is untouched', () => {
  assert.ok(lead.includes("fetch('/api/uploads'"));
  assert.ok(lead.includes('Document upload initialized'));
});
