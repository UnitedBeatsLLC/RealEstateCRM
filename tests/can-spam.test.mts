/*************************************************
 * CAN-SPAM unsubscribe compliance - PARITY gap 2026-12-15
 *
 * Sent mail had no unsubscribe link and no opt-out storage at all.
 * This asserts the compliance layer stays wired (source-level,
 * matching consolidation + inbox-send tests).
 *************************************************/

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p: string) => readFileSync(join(root, p), 'utf8');

test('optOut module wires HMAC tokens and the JSON opt-out store', () => {
  const src = read('src/lib/optOut.ts');
  assert.match(src, /export function buildUnsubscribeToken/);
  assert.match(src, /export function verifyUnsubscribeToken/);
  assert.match(src, /export async function isOptedOut/);
  assert.match(src, /export async function recordOptOut/);
  assert.match(src, /createHmac/, 'tokens must be signed, not forgeable');
  assert.match(src, /timingSafeEqual/, 'signature compare must be constant-time');
  assert.match(src, /opt-outs\.json/, 'opt-outs persist without a schema migration');
});

test('optOut footer carries the postal address and unsubscribe link', () => {
  const src = read('src/lib/optOut.ts');
  assert.match(src, /export async function buildComplianceFooter/);
  assert.match(src, /brokerageAddress/, 'CAN-SPAM requires a physical postal address');
  assert.match(src, /unsubscribe: /);
  assert.match(src, /buildUnsubscribeUrl/);
});

test('unsubscribe route is public and records the opt-out', () => {
  const src = read('src/app/api/unsubscribe/route.ts');
  assert.match(src, /export async function GET\(/);
  assert.match(src, /verifyUnsubscribeToken/);
  assert.match(src, /recordOptOut/);
  assert.doesNotMatch(src, /getServerSession/, 'recipients are not signed-in users');
});

test('campaign processor suppresses opted-out recipients and appends the footer', () => {
  const src = read('src/lib/campaign-processor.ts');
  assert.match(src, /isOptedOut/, 'marketing sends must honor unsubscribes');
  assert.match(src, /recipientOptedOut/);
  assert.match(src, /buildComplianceFooter/);
  assert.match(src, /message \+ footer/);
});

test('email actions append the footer and filter unsubscribed bulk recipients', () => {
  const src = read('src/lib/actions/email.ts');
  assert.match(src, /buildComplianceFooter/);
  assert.match(src, /isOptedOut/, 'bulk sends must honor unsubscribes');
  assert.match(src, /const suppressed/);
});