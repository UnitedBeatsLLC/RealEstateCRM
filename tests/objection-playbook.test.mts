import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { STARTER_PLAYBOOK, playbookContent, type PlaybookEntry } from '../src/lib/objection-playbook.ts';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');
const action = read('src/lib/actions/objection-playbook.ts');
const page = read('src/app/dashboard/objections/page.tsx');
const route = read('src/app/api/objections/route.ts');

test('starter playbook is well-formed and parseable by the objections ranker', () => {
  assert.ok(STARTER_PLAYBOOK.length >= 8);
  const objections = new Set<string>();
  for (const entry of STARTER_PLAYBOOK) {
    assert.ok(entry.objection.length > 5, `objection too short: ${entry.objection}`);
    assert.ok(entry.response.length > 50, `response too thin: ${entry.objection}`);
    assert.ok(
      entry.type === 'OBJECTION_RESPONSE' || entry.type === 'CLOSING_SCRIPT',
      `bad type: ${entry.type}`,
    );
    assert.ok(!objections.has(entry.objection), `duplicate objection: ${entry.objection}`);
    objections.add(entry.objection);
    // The ranker does JSON.parse(content) and reads .response / .objection.
    const parsed = JSON.parse(playbookContent(entry)) as PlaybookEntry;
    assert.equal(parsed.response, entry.response);
    assert.equal(parsed.objection, entry.objection);
  }
  // Both kinds are represented (objections + closing scripts).
  assert.ok(STARTER_PLAYBOOK.some((e) => e.type === 'CLOSING_SCRIPT'));
  assert.ok(STARTER_PLAYBOOK.some((e) => e.type === 'OBJECTION_RESPONSE'));
});

test('install action is gated and idempotent', () => {
  assert.ok(action.includes('requireWorkspaceAccess'));
  assert.ok(action.includes('isAtLeastRole'));
  assert.ok(action.includes('content: { contains: entry.objection }'));
  assert.ok(action.includes('skipped += 1'));
  assert.ok(action.includes('playbookContent(entry)'));
  assert.ok(action.includes('installed, skipped'));
});

test('objections page exposes the installer with honest outcomes', () => {
  assert.ok(page.includes('installObjectionPlaybookAction'));
  assert.ok(page.includes('loadPlaybook'));
  assert.ok(page.includes('Load starter playbook'));
  assert.ok(page.includes('already present'));
  assert.ok(page.includes('Load the starter playbook above'));
});

test('the ranker and the playbook agree on the KB content shape', () => {
  assert.ok(route.includes("type: { in: ['OBJECTION_RESPONSE', 'CLOSING_SCRIPT', 'KNOWLEDGE'] }"));
  assert.ok(route.includes('JSON.parse(a.content)'));
  assert.ok(route.includes('source: \'knowledge_base\''));
});
