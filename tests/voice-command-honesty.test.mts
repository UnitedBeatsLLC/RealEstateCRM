import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

const route = read('src/app/api/agentcore/voice-command/route.ts');
const panel = read('src/components/VoiceCommandPanel.tsx');
const outreach = read('src/components/MassOutreachModal.tsx');

test('voice-command SEND_SMS no longer claims a send is ready or dispatched', () => {
  assert.ok(!route.includes('Ready to send SMS'));
  assert.ok(route.includes('SMS sending is not connected yet'));
  assert.ok(route.includes('nothing was sent'));
});

test('voice-command SEND_EMAIL no longer claims a send is ready or dispatched', () => {
  assert.ok(!route.includes('Ready to send email'));
  assert.ok(route.includes('use Mass Outreach or the lead page to actually send'));
});

test('voice-command START_CALL no longer claims a dialer started', () => {
  assert.ok(!route.includes('Starting a calling session'));
  assert.ok(route.includes('Outbound calling is not connected yet'));
  assert.ok(route.includes('no dialer was started'));
});

test('voice-command examples no longer advertise texting or task-create', () => {
  assert.ok(!route.includes('text my hot leads about the open house'));
  assert.ok(!route.includes('Text all my Hot leads about the open house'));
  assert.ok(route.includes("show me today\\'s leads"));
  assert.ok(route.includes('show me the report'));
  assert.ok(!panel.includes('Text all my Hot leads about the open house'));
  assert.ok(!panel.includes('Create a task for John tomorrow'));
});

test('VoiceCommandPanel toast reports what actually happened, not bare executed', () => {
  assert.ok(!panel.includes("toast.success('Command executed')"));
  assert.ok(panel.includes('Query complete'));
  assert.ok(panel.includes('Command parsed'));
});

test('MassOutreachModal no longer claims SES tracking', () => {
  assert.ok(!outreach.includes('deliverability and tracking'));
  assert.ok(outreach.includes('Integrates automatically with Amazon SES for deliverability.'));
});

test('real voice-command query paths remain intact', () => {
  assert.ok(route.includes("case 'SEARCH'"));
  assert.ok(route.includes("case 'SHOW_REPORT'"));
  assert.ok(route.includes('prisma.lead.findMany'));
});
