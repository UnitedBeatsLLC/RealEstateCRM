/*************************************************
 * Inbox send path (composer/reply) - PARITY gap 2026-12-15
 *
 * The unified inbox had GET (list) + PATCH (mark read) only - no
 * send path at all. This asserts the POST handler and the reply
 * composer stay wired (source-level, matching consolidation tests).
 *************************************************/

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p: string) => readFileSync(join(root, p), 'utf8');

test('inbox route exposes a POST send handler', () => {
  const src = read('src/app/api/inbox/route.ts');
  assert.match(src, /export async function POST\(/, 'inbox must handle outbound sends');
  assert.match(src, /direction: 'outbound'/, 'sends must be recorded as outbound messages');
});

test('inbox POST validates channel and body before persisting', () => {
  const src = read('src/app/api/inbox/route.ts');
  assert.match(src, /VALID_CHANNELS/, 'channel must be allowlisted');
  assert.match(src, /Message body is required/);
  assert.match(src, /toAddress is required/);
  assert.match(src, /Unauthorized/);
});

test('inbox page has a reply composer wired to POST /api/inbox', () => {
  const src = read('src/app/dashboard/inbox/page.tsx');
  assert.match(src, /method: 'POST'/, 'composer must POST to the inbox route');
  assert.match(src, /sendReply/, 'reply handler must exist');
  assert.match(src, /<textarea/, 'composer must have a body field');
  assert.match(src, /Reply/);
});
