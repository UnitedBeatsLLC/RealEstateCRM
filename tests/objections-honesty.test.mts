import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

const route = read('src/app/api/objections/route.ts');
const page = read('src/app/dashboard/objections/page.tsx');
const sidebar = read('src/components/dashboard/SidebarNav.tsx');
const commandCenter = read('src/components/dashboard/CommandCenter.tsx');

test('objections route wires the real LLM helper', () => {
  assert.ok(route.includes("import { completeWithActiveProvider } from '@/lib/ai/active-provider'"));
  assert.ok(route.includes('await completeWithActiveProvider('));
});

test('template fallback is not labeled as AI', () => {
  assert.ok(!route.includes("'AI_GENERATED'"));
  assert.ok(!route.includes('source: \'ai\'] }]')); // old spread that tagged the template as ai
  assert.ok(route.includes("type: 'TEMPLATE', relevance: 0, source: 'template'"));
});

test('only the LLM text is labeled source ai', () => {
  const aiLabels = route.split("source: 'ai'").length - 1;
  assert.equal(aiLabels, 1);
  assert.ok(route.includes('? [{ response: aiText, type: \'AI_RESPONSE\', relevance: 0, source: \'ai\' }]'));
});

test('route doc comment does not claim embeddings or voice-call wiring', () => {
  assert.ok(!route.includes('Embeds successful closings'));
  assert.ok(!route.includes('RAG Objection Handling'));
  assert.ok(!route.includes('during voice calls and chat conversations'));
});

test('template path covers the claimed objection categories', () => {
  assert.ok(route.includes("lower.includes('price')"));
  assert.ok(route.includes("lower.includes('rate')"));
  assert.ok(route.includes("lower.includes('commission')"));
  assert.ok(route.includes("lower.includes('think about')"));
});

test('objections page parses the GET entries shape', () => {
  assert.ok(page.includes('d.entries || []'));
  assert.ok(!page.includes('d.objections'));
});

test('objections page can actually ask (POST reachable from the UI)', () => {
  assert.ok(page.includes("method: 'POST'"));
  assert.ok(page.includes("body: JSON.stringify({ objection: text })"));
  assert.ok(page.includes('Get rebuttal'));
});

test('objections page labels response provenance honestly', () => {
  assert.ok(page.includes("'AI response'"));
  assert.ok(page.includes("'Playbook template'"));
  assert.ok(!page.includes('AI-powered responses to common buyer/seller objections.'));
});

test('SidebarNav does not claim TextCodes capture leads', () => {
  assert.ok(!sidebar.includes('Keyword auto-responses that capture leads from inbound texts.'));
  assert.ok(sidebar.includes('SMS auto-responder is not connected yet'));
});

test('SidebarNav objection tooltip is scoped to real backing', () => {
  assert.ok(!sidebar.includes('with pre-built scripts.'));
  assert.ok(sidebar.includes('AI-powered rebuttals for buyer/seller objections'));
});

test('CommandCenter does not claim battle-tested scripts', () => {
  assert.ok(!commandCenter.includes('Battle-tested scripts and AI rebuttals'));
  assert.ok(commandCenter.includes('Playbook templates and AI rebuttals for price, rate, timing, and commission objections.'));
});
