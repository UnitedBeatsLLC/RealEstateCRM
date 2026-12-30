import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

const textCodes = read('src/components/dashboard/TextCodes.tsx');
const commandCenter = read('src/components/dashboard/CommandCenter.tsx');
const marketing = read('src/app/dashboard/marketing/page.tsx');
const helpCenter = read('src/app/dashboard/help-center/page.tsx');

test('TextCodes persists templates via /api/textcodes without overclaiming the auto-responder', () => {
  assert.ok(!textCodes.includes('created successfully'));
  assert.ok(!textCodes.includes('codes are loaded from the API'));
  // Persistence is real (Tick Z slice 1) - the copy must not call it draft-only.
  assert.ok(textCodes.includes("'/api/textcodes'"));
  assert.ok(!textCodes.includes('draft-only'));
});

test('TextCodes banner states the wired engine and the ops config still needed', () => {
  assert.ok(textCodes.includes('SMS auto-responder engine is wired'));
  assert.ok(textCodes.includes('/api/webhooks/twilio/sms'));
  assert.ok(textCodes.includes('TWILIO_*'));
});

test('CommandCenter text-codes card does not claim auto-responders', () => {
  assert.ok(!commandCenter.includes('auto-responders (e.g. 8485SHERMAN) that capture'));
  assert.ok(!commandCenter.includes('immediately receive listing photos'));
});

test('Marketing tab tooltip does not claim auto-reply or lead capture', () => {
  assert.ok(!marketing.includes('that auto-reply with property links and capture leads'));
});

test('Help-center textcodes card does not claim instant auto-replies', () => {
  assert.ok(!helpCenter.includes('text prospects list prices and photos back instantly'));
  assert.ok(!helpCenter.includes('to test lead capture'));
});
