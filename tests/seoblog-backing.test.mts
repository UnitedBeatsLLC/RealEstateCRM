import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { buildOutlineTemplate, parseOutlineResponse } from '../src/lib/seo-outline.ts';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

const outlineRoute = read('src/app/api/seo/outline/route.ts');
const postsRoute = read('src/app/api/posts/route.ts');
const seo = read('src/components/websites/SEOBlogTab.tsx');
const schema = read('prisma/schema.prisma');
const ddlPath = 'prisma/migrations/20261230_add_blogpost_keywords/migration.sql';

test('buildOutlineTemplate returns a usable deterministic outline', () => {
  const out = buildOutlineTemplate('First-Time Home Buying in Warren', 'home buying, Warren MI', 'Professional');
  assert.equal(out.title, 'First-Time Home Buying in Warren');
  assert.ok(out.headings.length >= 4);
  assert.ok(out.headings.some((h) => h.includes('home buying')));
});

test('parseOutlineResponse accepts JSON, fenced JSON, and rejects garbage', () => {
  const good = JSON.stringify({ title: 'T', headings: ['A', 'B'] });
  assert.deepEqual(parseOutlineResponse(good), { title: 'T', headings: ['A', 'B'] });
  assert.deepEqual(parseOutlineResponse('```json\n' + good + '\n```'), { title: 'T', headings: ['A', 'B'] });
  assert.deepEqual(parseOutlineResponse('Here you go:\n' + good), { title: 'T', headings: ['A', 'B'] });
  // Empty headings / missing title / non-JSON all fail so the caller falls back.
  assert.equal(parseOutlineResponse('{"title":"T","headings":[]}'), null);
  assert.equal(parseOutlineResponse('{"headings":["A"]}'), null);
  assert.equal(parseOutlineResponse('no json here'), null);
  assert.equal(parseOutlineResponse(''), null);
});

test('outline route uses the real provider and labels which path ran', () => {
  assert.ok(outlineRoute.includes('completeWithActiveProvider'));
  assert.ok(outlineRoute.includes('parseOutlineResponse'));
  assert.ok(outlineRoute.includes('buildOutlineTemplate'));
  assert.ok(outlineRoute.includes("generated: 'ai'"));
  assert.ok(outlineRoute.includes("generated: 'template'"));
});

test('posts route has a workspace-scoped write and a blog-shaped read', () => {
  assert.ok(postsRoute.includes('export async function POST'));
  assert.ok(postsRoute.includes('requireWorkspaceAccess'));
  assert.ok(postsRoute.includes('prisma.blogPost.create'));
  assert.ok(postsRoute.includes('format === \'blog\''));
  assert.ok(postsRoute.includes("p.isPublished ? 'PUBLISHED' : 'DRAFT'"));
  // Publish semantics: isPublished=true is the real site publish.
  assert.ok(postsRoute.includes('isPublished: body.isPublished === true'));
});

test('BlogPost model carries keywords and the DDL is targeted-only', () => {
  assert.ok(/model BlogPost \{[\s\S]*?keywords\s+String\?/.test(schema));
  assert.ok(existsSync(join(root, ddlPath)), 'keywords DDL carrier must exist');
  const ddl = read(ddlPath);
  assert.ok(ddl.includes('ALTER TABLE "BlogPost" ADD COLUMN "keywords"'));
  assert.ok(!ddl.includes('CREATE TABLE'));
});

test('SEOBlogTab wires outline + publish through the real endpoints', () => {
  assert.ok(seo.includes("fetch('/api/seo/outline'"));
  assert.ok(seo.includes("fetch('/api/posts'"));
  assert.ok(seo.includes("fetch('/api/posts?format=blog')"));
  assert.ok(!seo.includes('setTimeout'));
  assert.ok(!seo.includes('String(Date.now())'));
});
