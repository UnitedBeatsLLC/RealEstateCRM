import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

const tab = read('src/components/websites/SocialAgentTab.tsx');

test('SocialAgentTab does not claim live publishing', () => {
  assert.ok(!tab.includes('published successfully to all connected channels'));
  assert.ok(!tab.includes('removed from social scheduler'));
  assert.ok(!tab.includes('Publish property updates, smart code riders, and lead valuation pages to all networks'));
});

test('SocialAgentTab does not claim a connected-account load path', () => {
  assert.ok(!tab.includes('posts load from the connected social accounts'));
  assert.ok(tab.includes('LOCAL DRAFTS in React state'));
});

test('new posts are drafted, not marked Published', () => {
  assert.ok(tab.includes("status: 'Draft',"));
  const createPublished = tab.split("status: 'Published',").length - 1;
  assert.equal(createPublished, 0);
});

test('a visible banner says publishing and analytics are not connected', () => {
  assert.ok(tab.includes('Social publishing and analytics are not connected yet.'));
});

test('Boost Post is disabled with a why/how tooltip, not a silent no-op', () => {
  assert.ok(tab.includes('Ad boost is not connected yet'));
  assert.ok(tab.includes('cursor-not-allowed'));
  const boostBlocks = tab.split('Boost Post').length - 1;
  assert.ok(boostBlocks >= 1);
});

test('walkthrough does not promise AI planner, auto-posting, or engagement tracking', () => {
  assert.ok(!tab.includes('AI-generated posts suggested for'));
  assert.ok(!tab.includes('Enable Auto-Posting to automatically'));
  assert.ok(!tab.includes('who is clicking'));
  assert.ok(tab.includes('Auto-Posting to GMB, Facebook, Instagram, and LinkedIn is not connected yet.'));
});

test('planner and listing-feed placeholders admit they are not connected', () => {
  assert.ok(tab.includes('Post Planner Calendar is not connected yet'));
  assert.ok(tab.includes('Listing Feed is not connected yet'));
  assert.ok(tab.includes('Analytics not connected'));
});
