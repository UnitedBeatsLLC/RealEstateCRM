import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

const seo = read('src/components/websites/SEOBlogTab.tsx');
const lead = read('src/components/LeadDetailLayoutClient.tsx');
const agentcore = read('src/app/dashboard/agentcore/page.tsx');
const mcp = read('src/lib/mcp/server.ts');

test('SEOBlogTab does not claim AI outline generation', () => {
  assert.ok(!seo.includes('AI outline generated!'));
  assert.ok(!seo.includes('Let the AI generator'));
  assert.ok(!seo.includes('the AI outline step populates these'));
  assert.ok(seo.includes('AI outline generation is not connected yet'));
});

test('SEOBlogTab does not claim blog publishing or draft persistence', () => {
  assert.ok(!seo.includes('SEO Article published successfully!'));
  assert.ok(!seo.includes('Article draft saved for later.'));
  assert.ok(!seo.includes('insert lead-capture pages instantly'));
  assert.ok(!seo.includes('auto-push it to Google My Business'));
  assert.ok(seo.includes('Blog publishing is not connected yet'));
});

test('SEOBlogTab lead-capture CTA toggle no longer claims automatic embed', () => {
  assert.ok(!seo.includes('Embed a styled contact form automatically'));
  assert.ok(seo.includes('Preference for the future publish step'));
});

test('SEOBlogTab indexing checklist stops showing fake green checks', () => {
  assert.ok(!seo.includes('Keywords included in primary title'));
  assert.ok(!seo.includes('Auto-queues target slug'));
  assert.ok(!seo.includes('AUTO READY'));
  assert.ok(seo.includes('Not analyzed. Keyword density checks are not connected yet'));
  assert.ok(seo.includes('Not queued. Sitemap rebuild from this form is not connected yet'));
  assert.ok(seo.includes('NOT GENERATED'));
});

test('SEOBlogTab shows a visible not-connected banner', () => {
  assert.ok(seo.includes('Planner only: outlines, drafts, and settings stay in this browser tab'));
});

test('LeadDetail Market Snapshot and Valuation no longer claim scheduled automation', () => {
  assert.ok(!lead.includes('Market snapshot configured and scheduled!'));
  assert.ok(!lead.includes('Valuation report scheduled!'));
  assert.ok(!lead.includes('Send real-time neighborhood metrics, pricing comps, and local trends'));
  assert.ok(!lead.includes('Automated monthly CMA equity updates and property valuation metrics.'));
  assert.ok(lead.includes('Recurring market snapshots are not connected yet'));
  assert.ok(lead.includes('Recurring valuation reports are not connected yet'));
});

test('LeadDetail More-dropdown stubs no longer fire success toasts for missing tools', () => {
  for (const lie of [
    'Mailer tool opened!',
    'Market snapshot configured!',
    'Market reports added!',
    'Welcome email scheduled!',
    'Linked to Microsoft Teams!',
    'AI Sales Agent activated!',
    'Closely Link Sent!',
    'Mailing label generated!',
    'Consent Request Sent!',
    'CMA Builder opened!',
    'Listing presentation tool launched!',
  ]) {
    assert.ok(!lead.includes(lie), `stub lie still present: ${lie}`);
  }
  assert.ok(lead.includes('Send Mailers is not connected yet'));
  assert.ok(lead.includes('Send Consent Request is not connected yet'));
});

test('AgentCore MCP tool count matches MCP_TOOLS length', () => {
  const block = mcp.split('export const MCP_TOOLS')[1];
  assert.ok(block, 'MCP_TOOLS export not found');
  const toolNames = block.match(/name: '([a-z_]+)'/g) || [];
  const count = toolNames.length;
  assert.ok(count >= 9, `expected a real tool list, got ${count}`);
  assert.ok(
    agentcore.includes(`${count} tools via JSON-RPC 2.0`),
    `agentcore copy should say "${count} tools via JSON-RPC 2.0"`,
  );
  assert.ok(!agentcore.includes('9 CRM tools via JSON-RPC 2.0'));
});
