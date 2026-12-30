import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

const form = read('src/components/websites/BlogLeadCaptureForm.tsx');
const blogPage = read('src/app/(websites)/[domain]/blog/[slug]/page.tsx');
const website = read('src/lib/actions/website.ts');
const postsRoute = read('src/app/api/posts/route.ts');
const seo = read('src/components/websites/SEOBlogTab.tsx');
const schema = read('prisma/schema.prisma');
const ddlPath = 'prisma/migrations/20261230_add_blogpost_hascta/migration.sql';

test('BlogLeadCaptureForm submits through the real public capture action', () => {
  assert.ok(form.includes("import { submitLandingPageLeadAction } from '@/lib/actions/website'"));
  assert.ok(form.includes("'Blog Post'"));
  assert.ok(form.includes('Request Information'));
  // Honest failure handling - no success toast on error.
  assert.ok(form.includes('Could not submit your request'));
  assert.ok(form.includes('Name and email are required.'));
});

test('blog post page renders the form only when hasCta is set', () => {
  assert.ok(blogPage.includes('BlogLeadCaptureForm'));
  assert.ok(blogPage.includes('post.hasCta &&'));
  assert.ok(blogPage.includes('workspaceId={tenantSite.workspaceId}'));
});

test('capture action carries the origin attribution and keeps the landing default', () => {
  assert.ok(website.includes("originPrefix = 'Landing Page'"));
  assert.ok(website.includes('`${originPrefix}: ${landingPageTitle}`'));
  assert.ok(website.includes('checkAndAutoEnrollLead(lead.id, \'LEAD_CREATED\')'));
});

test('posts route persists the hasCta flag', () => {
  assert.ok(postsRoute.includes('hasCta: body.hasCta === true'));
});

test('BlogPost.hasCta column ships as targeted DDL only', () => {
  assert.ok(/model BlogPost \{[\s\S]*?hasCta\s+Boolean/.test(schema));
  assert.ok(existsSync(join(root, ddlPath)), 'hasCta DDL carrier must exist');
  const ddl = read(ddlPath);
  assert.ok(ddl.includes('ALTER TABLE "BlogPost" ADD COLUMN "hasCta"'));
  assert.ok(!ddl.includes('CREATE TABLE'));
});

test('SEOBlogTab passes the CTA preference through to the post', () => {
  assert.ok(seo.includes('hasCta: includeCTA'));
  assert.ok(!seo.includes('live lead-capture embeds are'));
});
