import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

const tcpa = read('src/lib/tcpa.ts');
const processor = read('src/lib/campaign-processor.ts');
const sms = read('src/lib/actions/sms.ts');
const commandCenter = read('src/components/dashboard/CommandCenter.tsx');

test('tcpa.ts exports isQuietHours with the 8am-9pm window', () => {
  assert.ok(tcpa.includes('QUIET_START_HOUR = 8'));
  assert.ok(tcpa.includes('QUIET_END_HOUR = 21'));
  assert.ok(tcpa.includes('export function isQuietHours'));
});

test('tcpa.ts exports isOptedOut that scans inbound messages for STOP', () => {
  assert.ok(tcpa.includes('export async function isOptedOut'));
  assert.ok(tcpa.includes("direction: 'inbound'"));
  assert.ok(tcpa.includes('OPT_OUT_RE'));
});

test('campaign-processor enforces autoPauseOn REPLY before sending', () => {
  assert.ok(processor.includes('autoPauseOn === \'REPLY\''));
  assert.ok(processor.includes("direction: 'inbound'"));
  // The enforcement must cancel remaining drip tasks on reply
  assert.ok(processor.includes('status: \'DONE\''));
});

test('campaign-processor gates SMS/CALL on TCPA quiet-hours and opt-out', () => {
  assert.ok(processor.includes('isQuietHours()'));
  assert.ok(processor.includes('isOptedOut('));
});

test('sms action gates on TCPA quiet-hours and opt-out', () => {
  assert.ok(sms.includes('isQuietHours()'));
  assert.ok(sms.includes('isOptedOut('));
  assert.ok(sms.includes('access.workspaceId'));
});

test('CommandCenter copy matches backing: HOT/WARM/COLD, not A-F', () => {
  assert.ok(commandCenter.includes('HOT/WARM/COLD'));
  assert.ok(!commandCenter.includes('grades intent (A-F)'));
});

test('CommandCenter Fair Housing claim is scope-accurate (names Media Workflow)', () => {
  assert.ok(commandCenter.includes('Media Workflow'));
  assert.ok(!commandCenter.includes('screened automatically for Fair Housing'));
});

test('CommandCenter TCPA claim is not over-claimed (no "built-in")', () => {
  assert.ok(commandCenter.includes('TCPA quiet-hours and opt-out enforcement'));
  assert.ok(!commandCenter.includes('built-in TCPA quiet-hours'));
});
