import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const trigger = readFileSync(
  join(root, 'src/app/api/integrations/trigger/content/route.ts'),
  'utf8',
);
const proxy = readFileSync(
  join(root, 'src/app/api/contentplanner/[...path]/route.ts'),
  'utf8',
);
const jwtLib = readFileSync(join(root, 'src/lib/contentplanner-jwt.ts'), 'utf8');

// Tick N: trigger/content used to POST /api/generate (no such ContentPlanner
// route), forward the raw INTEGRATION_TOKEN (requireAuth wants an HS256 JWT),
// and log "Content generation requested" even when the service said no.
// These pins hold the real contract.

test('trigger/content posts to the real /ai/generate route', () => {
  assert.match(trigger, /\/ai\/generate/, 'must target the mounted aiRouter path');
  assert.doesNotMatch(trigger, /\/api\/generate/, 'the old dead path must not return');
});

test('trigger/content sends the /ai/generate payload shape', () => {
  assert.match(trigger, /topic:/, 'topic is required by the route (400 without it)');
  assert.match(trigger, /platforms:\s*\[platformName\]/, 'platforms must be an array');
  assert.match(trigger, /businessType:/, 'business context field present');
});

test('trigger/content authenticates with the shared service JWT, not INTEGRATION_TOKEN', () => {
  assert.match(trigger, /signContentplannerServiceJwt/, 'must mint the HS256 service JWT');
  assert.doesNotMatch(
    trigger,
    /Authorization: `Bearer \$\{token\}`/,
    'raw INTEGRATION_TOKEN is not a JWT and requireAuth rejects it',
  );
});

test('trigger/content Activity reflects the outcome, not the attempt', () => {
  assert.match(trigger, /resp\.ok \? 'CONTENT_REQUESTED' : 'NOTE'/);
  assert.match(trigger, /Content generation request failed/);
});

test('service JWT mint has exactly one implementation', () => {
  assert.match(jwtLib, /export function signContentplannerServiceJwt/);
  assert.doesNotMatch(proxy, /function signServiceJwt/, 'proxy must use the shared mint');
  assert.match(proxy, /signContentplannerServiceJwt/);
  assert.doesNotMatch(trigger, /function signServiceJwt/, 'trigger must use the shared mint');
});
