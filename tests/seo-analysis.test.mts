import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { analyzeKeyword, buildArticleJsonLd } from '../src/lib/seo-analysis.ts';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');
const blogPage = read('src/app/(websites)/[domain]/blog/[slug]/page.tsx');

test('analyzeKeyword measures real density and title presence', () => {
  const a = analyzeKeyword({
    title: 'Warren MI Home Buying Guide',
    content: 'Home buying in Warren is rewarding. Many buyers love home buying here.',
    keyword: 'home buying',
  });
  assert.equal(a.occurrences, 2);
  assert.equal(a.inTitle, true);
  assert.ok(a.densityPct > 0);
  assert.equal(a.totalWords, 12);

  // Whole-word matching: "home" must not match inside "homeowner".
  const b = analyzeKeyword({ title: '', content: 'homeowner homeowner homeowner', keyword: 'home' });
  assert.equal(b.occurrences, 0);

  // Empty keyword / empty content degrade to zero without throwing.
  assert.equal(analyzeKeyword({ title: 't', content: 'some words here', keyword: '' }).occurrences, 0);
  assert.equal(analyzeKeyword({ title: 't', content: '', keyword: 'x' }).densityPct, 0);
});

test('buildArticleJsonLd emits a LocalBusiness + Article graph with only real fields', () => {
  const ld = buildArticleJsonLd({
    headline: 'H',
    description: 'D',
    datePublished: '2026-12-30T00:00:00.000Z',
    siteTitle: 'Site',
    siteUrl: 'https://x.test/d/blog/h',
  });
  assert.equal(ld['@context'], 'https://schema.org');
  const graph = ld['@graph'] as Record<string, unknown>[];
  assert.equal(graph[0]['@type'], 'RealEstateAgent');
  assert.equal(graph[1]['@type'], 'Article');
  assert.equal(graph[1].headline, 'H');
  assert.equal(graph[1].datePublished, '2026-12-30T00:00:00.000Z');
  // No telephone/address invented when the caller has none.
  assert.ok(!('telephone' in graph[0]));
  assert.ok(!('address' in graph[0]));

  const full = buildArticleJsonLd({
    headline: 'H',
    description: 'D',
    datePublished: '2026-12-30T00:00:00.000Z',
    authorName: 'Ann Agent',
    imageUrl: 'https://x.test/img.jpg',
    siteTitle: 'Site',
    siteUrl: 'https://x.test/d/blog/h',
    organizationName: 'Acme Realty',
    telephone: '586-555-0100',
    address: '1 Main St',
  });
  const fgraph = full['@graph'] as Record<string, unknown>[];
  assert.equal(fgraph[0].name, 'Acme Realty');
  assert.equal(fgraph[0].telephone, '586-555-0100');
  assert.equal((fgraph[1].author as Record<string, unknown>).name, 'Ann Agent');
  assert.equal(fgraph[1].image, 'https://x.test/img.jpg');
});

test('blog post page emits the JSON-LD script from real fields', () => {
  assert.ok(blogPage.includes('buildArticleJsonLd'));
  assert.ok(blogPage.includes('application/ld+json'));
  assert.ok(blogPage.includes('brokeragePhone'));
  assert.ok(blogPage.includes('brokerageAddress'));
});
