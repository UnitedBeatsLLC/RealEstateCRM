import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const tour = readFileSync('src/components/OnboardingTour.tsx', 'utf8');
const intents = readFileSync('src/lib/agentcore/intents.ts', 'utf8');
const sidebar = readFileSync('src/components/SidebarAIAssistant.tsx', 'utf8');

test('OnboardingTour no longer claims a Help menu', () => {
  assert.ok(!tour.includes('Help menu'), 'Help menu claim must be gone');
});

test('OnboardingTour no longer names Gemini as THE assistant', () => {
  assert.ok(!tour.includes('Gemini is integrated'), 'Gemini-specific claim must be gone');
});

test('OnboardingTour no longer claims the assistant communicates with leads', () => {
  assert.ok(!tour.includes('communicate with your segmented leads'), 'communicate claim must be gone');
});

test('OnboardingTour AI Assistant copy names only real AgentCore executors', () => {
  assert.ok(tour.includes('list leads'), 'names list leads');
  assert.ok(tour.includes('create tasks'), 'names create tasks');
  assert.ok(tour.includes('update lead stages'), 'names update lead stages');
  assert.ok(tour.includes('summarize your workspace'), 'names summarize');
  assert.ok(tour.includes('draft a message'), 'names draft');
});

test('AgentCore has no send/communicate intent (the removed claim was false)', () => {
  assert.ok(!intents.includes('send_sms'), 'no send_sms intent');
  assert.ok(!intents.includes('send_email'), 'no send_email intent');
  assert.ok(!intents.includes('communicate'), 'no communicate intent');
});

test('SidebarAIAssistant points at the real provider config surface', () => {
  assert.ok(sidebar.includes('AI Models'), 'welcome message names the AI Models settings surface');
});
