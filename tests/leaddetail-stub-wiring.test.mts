import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');
const lead = read('src/components/LeadDetailLayoutClient.tsx');

test('Welcome Email and Consent Request run through the real email action', () => {
  assert.ok(lead.includes("import { sendEmailAction } from '@/lib/actions/email'"));
  assert.ok(lead.includes('handleWelcomeEmail()'));
  assert.ok(lead.includes('handleConsentRequest()'));
  assert.ok(!lead.includes('Send Welcome Email is not connected yet'));
  assert.ok(!lead.includes('Send Consent Request is not connected yet'));
  // Simulation mode is disclosed honestly in the toast, never dressed as delivery.
  assert.ok(lead.includes('Email simulated (not delivered)'));
  // Missing contact data fails honestly instead of sending nowhere.
  assert.ok(lead.includes('No email address on file for this lead.'));
});

test('Mailing Label copies real contact data to the clipboard', () => {
  assert.ok(lead.includes('handleMailingLabel()'));
  assert.ok(lead.includes('navigator.clipboard.writeText(label)'));
  assert.ok(lead.includes('Mailing label copied to clipboard.'));
  assert.ok(lead.includes('No mailing address on file for this lead.'));
  assert.ok(!lead.includes('Mailing Label is not connected yet'));
});

test('CMA and Market entries route into the real request modals', () => {
  assert.ok(lead.includes('handleCreateCma()'));
  assert.ok(lead.includes('handleOpenMarketSnapshotModal()'));
  assert.ok(!lead.includes('Create CMA is not connected yet'));
  assert.ok(!lead.includes('Add Market Reports is not connected yet'));
  assert.ok(!lead.includes('Add Market Snapshots is not connected yet'));
  // The handlers open the existing request modals (real backing).
  assert.ok(/const handleCreateCma = \(\) => \{[\s\S]*?setShowValuationModal\(true\)/.test(lead));
  assert.ok(/const handleOpenMarketSnapshotModal = \(\) => \{[\s\S]*?setShowMarketSnapshotModal\(true\)/.test(lead));
});

test('External-integration stubs stay honest', () => {
  assert.ok(lead.includes('Send Mailers is not connected yet'));
  assert.ok(lead.includes('Send to Microsoft Teams is not connected yet'));
  assert.ok(lead.includes('Activate Sales Agent is not connected yet'));
  assert.ok(lead.includes('Send Closely Link is not connected yet'));
  assert.ok(lead.includes('Create Listing Presentation is not connected yet'));
});

test('No leftover success toasts for anything in this tick', () => {
  for (const lie of ['Consent Request Sent!', 'Welcome email sent!', 'Label generated!', 'CMA Builder opened!']) {
    assert.ok(!lead.includes(lie), `overclaim toast still present: ${lie}`);
  }
});
