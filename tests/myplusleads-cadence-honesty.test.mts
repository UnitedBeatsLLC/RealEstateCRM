import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

const scheduler = read('src/lib/sync-scheduler.ts');
const settingsForm = read('src/components/MyPlusLeadsSettingsForm.tsx');
const integrationCenter = read('src/components/IntegrationCenterClient.tsx');
const settingsTabs = read('src/components/dashboard/SettingsTabs.tsx');

test('sync scheduler is the 15-minute cadence source of truth', () => {
  assert.ok(scheduler.includes('15 * 60 * 1000'));
  assert.ok(scheduler.includes('every 15 minutes'));
});

test('MyPlusLeads settings form does not claim Daily / 4-7 AM / every morning', () => {
  assert.ok(!settingsForm.includes('Enable Daily Auto-Sync'));
  assert.ok(!settingsForm.includes('Pull new listings automatically between'));
  assert.ok(!settingsForm.includes('every morning'));
  assert.ok(settingsForm.includes('Enable Auto-Sync'));
  assert.ok(settingsForm.includes('every 15 minutes'));
});

test('IntegrationCenter does not claim every-morning import', () => {
  assert.ok(!integrationCenter.includes('every morning automatically'));
  assert.ok(!integrationCenter.includes('hourly sync'));
  assert.ok(integrationCenter.includes('checked every 15 minutes'));
  assert.ok(integrationCenter.includes('15-minute sync'));
});

test('SettingsTabs does not claim hourly sync or a morning window', () => {
  assert.ok(!settingsTabs.includes('MyPlusLeads hourly sync'));
  assert.ok(!settingsTabs.includes('hourly cron'));
  assert.ok(!settingsTabs.includes('high-frequency morning window'));
  assert.ok(settingsTabs.includes('MyPlusLeads 15-minute sync'));
  assert.ok(settingsTabs.includes('15-minute cron'));
});

test('honest sync facts that ARE real are still claimed', () => {
  // isActive gate and auto-tagging are real (cron route filters isActive:true
  // and writes `#<status>` tags) — these claims must survive the copy fix.
  assert.ok(settingsForm.includes('Enable Auto-Sync'));
  assert.ok(settingsForm.includes('auto-tagged'));
});
