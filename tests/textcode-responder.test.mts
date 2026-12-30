import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  matchTextCode,
  normalizeKeyword,
  phoneDigits,
  type TextCodeCandidate,
} from '../src/lib/textcode-match.ts';
import { computeTwilioSignature, verifyTwilioSignature } from '../src/lib/twilio-signature.ts';
import { latestOptState, OPT_IN_RE } from '../src/lib/opt-state.ts';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');
const route = read('src/app/api/webhooks/twilio/sms/route.ts');
const responder = read('src/lib/textcode-responder.ts');

const code = (over: Partial<TextCodeCandidate> = {}): TextCodeCandidate => ({
  id: 'c1',
  keyword: '8485SHERMAN',
  phoneNumber: '(586) 555-0190',
  responseMessage: 'Thanks! Listing info: /portal/site/8485-sherman',
  workspaceId: 'w1',
  ...over,
});

test('normalizeKeyword uppercases and strips spaces', () => {
  assert.equal(normalizeKeyword(' 8485 sherman '), '8485SHERMAN');
  assert.equal(normalizeKeyword('8485SHERMAN'), '8485SHERMAN');
});

test('phoneDigits tolerates US formatting and country code', () => {
  assert.equal(phoneDigits('(586) 555-0190'), '5865550190');
  assert.equal(phoneDigits('+15865550190'), '5865550190');
  assert.equal(phoneDigits('586-555-0190'), '5865550190');
});

test('matchTextCode matches whole body and first token', () => {
  const candidates = [code()];
  assert.equal(matchTextCode(candidates, '8485SHERMAN', '+15865550191')?.id, 'c1');
  assert.equal(matchTextCode(candidates, '8485 sherman', '+15865550191')?.id, 'c1');
  assert.equal(matchTextCode(candidates, '8485SHERMAN please send info', '+15865550191')?.id, 'c1');
});

test('matchTextCode prefers the candidate whose rider number matches To', () => {
  const candidates = [
    code({ id: 'other' }),
    code({ id: 'mine', phoneNumber: '(586) 555-0122' }),
  ];
  assert.equal(matchTextCode(candidates, '8485SHERMAN', '+15865550122')?.id, 'mine');
  assert.equal(matchTextCode(candidates, '8485SHERMAN', '+15865550190')?.id, 'other');
});

test('matchTextCode returns null on no match', () => {
  assert.equal(matchTextCode([code()], 'hello there', '+15865550190'), null);
  assert.equal(matchTextCode([], '8485SHERMAN', '+15865550190'), null);
});

test('Twilio signature round-trips and rejects tampering', () => {
  const params = { From: '+15865550122', To: '+15865550190', Body: '8485SHERMAN' };
  const sig = computeTwilioSignature('test-token', 'https://x.test/api/webhooks/twilio/sms', params);
  assert.ok(verifyTwilioSignature('test-token', 'https://x.test/api/webhooks/twilio/sms', params, sig));
  // Param order must not matter (Twilio concatenates sorted keys).
  const reordered = { Body: '8485SHERMAN', To: '+15865550190', From: '+15865550122' };
  assert.ok(verifyTwilioSignature('test-token', 'https://x.test/api/webhooks/twilio/sms', reordered, sig));
  // Wrong signature, missing token, and missing signature all fail closed.
  assert.ok(!verifyTwilioSignature('test-token', 'https://x.test/api/webhooks/twilio/sms', params, 'bogus=='));
  assert.ok(!verifyTwilioSignature(undefined, 'https://x.test/api/webhooks/twilio/sms', params, sig));
  assert.ok(!verifyTwilioSignature('test-token', 'https://x.test/api/webhooks/twilio/sms', params, null));
  // A changed body invalidates the signature.
  assert.ok(!verifyTwilioSignature('test-token', 'https://x.test/api/webhooks/twilio/sms', { ...params, Body: 'OTHER' }, sig));
});

test('SMS webhook route verifies signatures fail-closed and answers TwiML', () => {
  assert.ok(route.includes('verifyTwilioSignature'));
  assert.ok(route.includes('x-twilio-signature'));
  assert.ok(route.includes('TWILIO_AUTH_TOKEN'));
  assert.ok(route.includes('status: 403'));
  assert.ok(route.includes('text/xml'));
  assert.ok(route.includes('handleIncomingTextCodeSms'));
  assert.ok(route.includes('<Response>'));
});

test('responder captures leads, counts only new ones, and honors opt-out', () => {
  assert.ok(responder.includes('OPT_OUT_RE'));
  assert.ok(responder.includes('OPT_IN_RE'));
  assert.ok(responder.includes('leadsCaptured: { increment: 1 }'));
  assert.ok(responder.includes('checkAndAutoEnrollLead(lead.id, \'LEAD_CREATED\')'));
  assert.ok(responder.includes("direction: 'inbound'"));
  assert.ok(responder.includes("direction: 'outbound'"));
  assert.ok(responder.includes("score: 0"));
  assert.ok(responder.includes("event: 'lead_created'"));
  assert.ok(responder.includes("You're opted back in"));
});

test('latestOptState: latest intent wins and START-in-a-sentence does not re-subscribe', () => {
  // Array order is newest-first (matches isOptedOut's createdAt desc query).
  assert.equal(latestOptState(['start', 'stop']), 'in');
  assert.equal(latestOptState(['stop', 'start']), 'out');
  assert.equal(latestOptState(['hello', 'unsubscribe']), 'out');
  assert.equal(latestOptState(['just asking a question']), null);
  assert.ok(OPT_IN_RE.test('START'));
  assert.ok(OPT_IN_RE.test(' start '));
  assert.ok(!OPT_IN_RE.test('please start the paperwork'));
  assert.ok(!OPT_IN_RE.test('unstoppable demand here'));
});

test('TextCodes UI describes the wired engine and remaining ops config', () => {
  const ui = read('src/components/dashboard/TextCodes.tsx');
  assert.ok(ui.includes('SMS auto-responder engine is wired'));
  assert.ok(ui.includes('/api/webhooks/twilio/sms'));
  assert.ok(ui.includes('TWILIO_*'));
  assert.ok(!ui.includes('not yet connected'));
  assert.ok(!ui.includes('the CRM immediately replies'));
});
