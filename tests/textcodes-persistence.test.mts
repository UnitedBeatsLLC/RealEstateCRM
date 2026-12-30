import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

const schema = read('prisma/schema.prisma');
const route = read('src/app/api/textcodes/route.ts');
const textCodes = read('src/components/dashboard/TextCodes.tsx');
const ddlPath = 'prisma/migrations/20261230_add_textcode/migration.sql';

test('Prisma schema carries the TextCode model with workspace scoping', () => {
  assert.ok(schema.includes('model TextCode {'));
  assert.ok(/model TextCode \{[\s\S]*?keyword\s+String/.test(schema));
  assert.ok(/model TextCode \{[\s\S]*?responseMessage\s+String/.test(schema));
  assert.ok(/model TextCode \{[\s\S]*?workspaceId\s+String/.test(schema));
  // Unique rider keyword per workspace; leadsCaptured increments only in the webhook slice.
  assert.ok(/model TextCode \{[\s\S]*?@@unique\(\[workspaceId, keyword\]\)/.test(schema));
  assert.ok(/model TextCode \{[\s\S]*?leadsCaptured\s+Int\s+@default\(0\)/.test(schema));
  // Workspace back-relation exists.
  assert.ok(/model Workspace \{[\s\S]*?textCodes\s+TextCode\[\]/.test(schema));
});

test('TextCode migration is targeted DDL only (no drift-trap table rebuilds)', () => {
  assert.ok(existsSync(join(root, ddlPath)), 'migration DDL file must exist');
  const ddl = read(ddlPath);
  assert.ok(ddl.includes('CREATE TABLE "TextCode"'));
  assert.ok(ddl.includes('CREATE UNIQUE INDEX "TextCode_workspaceId_keyword_key"'));
  // DEPLOY.md: never ship a migration that re-creates pre-existing tables.
  assert.ok(!ddl.includes('CREATE TABLE "User"'));
  assert.ok(!ddl.includes('CREATE TABLE "Workspace"'));
  assert.ok(!ddl.includes('CREATE TABLE "Lead"'));
});

test('textcodes route is a real workspace-scoped CRUD API', () => {
  assert.ok(route.includes('requireWorkspaceAccess'));
  for (const verb of ['export async function GET', 'export async function POST', 'export async function PATCH', 'export async function DELETE']) {
    assert.ok(route.includes(verb), `route must export ${verb}`);
  }
  assert.ok(route.includes('prisma.textCode.create'));
  assert.ok(route.includes('prisma.textCode.findMany'));
  assert.ok(route.includes('prisma.textCode.delete'));
});

test('TextCodes.tsx persists through /api/textcodes instead of local state', () => {
  assert.ok(textCodes.includes("'/api/textcodes'"));
  assert.ok(textCodes.includes('method: \'POST\'') || textCodes.includes('method: "POST"'));
  // The old state-only draft path is gone.
  assert.ok(!textCodes.includes('drafted locally'));
  assert.ok(!textCodes.includes('draft-only'));
  assert.ok(!textCodes.includes('String(Date.now())'));
});

test('TextCodes.tsx copy matches the wired engine (no leftover not-connected or overclaim copy)', () => {
  assert.ok(textCodes.includes('SMS auto-responder engine is wired'));
  assert.ok(!textCodes.includes('not yet connected'));
  assert.ok(!textCodes.includes('created successfully'));
  assert.ok(!textCodes.includes('the CRM immediately replies'));
});
