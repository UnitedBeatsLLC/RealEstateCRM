/**
 * CAN-SPAM compliance layer (parity gap, 2026-12-15).
 *
 * Every commercial outbound email must carry (1) the sender's valid physical
 * postal address and (2) a clear, working unsubscribe mechanism. This module
 * owns both halves:
 *
 *   - HMAC-signed unsubscribe tokens (no schema migration: the deploy pipeline
 *     has none) and a JSON opt-out store at data/opt-outs.json, matching the
 *     existing data/email-settings.json convention.
 *   - buildComplianceFooter() appends the branded postal address + unsubscribe
 *     link to an outbound body. The address comes from workspace branding
 *     (brokerageAddress); the link targets /api/unsubscribe.
 *
 * Opt-out suppression is applied on the marketing paths (campaign drip +
 * bulk segment send). Manual 1:1 agent email still sends - competitor parity
 * (FUB/LionDesk suppress sequences, not an agent's own reply) - but it always
 * carries the footer so the recipient can unsubscribe from future mail.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { getWorkspaceBranding } from './branding';
import { SITE_URL } from './site-url';

const optOutFile = path.join(process.cwd(), 'data', 'opt-outs.json');

function secret(): string {
  return process.env.UNSUBSCRIBE_SECRET || process.env.NEXTAUTH_SECRET || 'realestatecrm-dev-secret';
}

function encodeId(email: string): string {
  return Buffer.from(email.trim().toLowerCase(), 'utf8').toString('base64url');
}

function decodeId(id: string): string {
  return Buffer.from(id, 'base64url').toString('utf8');
}

/** Token format: v1.<base64url(email)>.<hex hmac-sha256>. Email is not sent in the clear. */
export function buildUnsubscribeToken(email: string): string {
  const id = encodeId(email);
  const sig = createHmac('sha256', secret()).update(`v1.${id}`).digest('hex');
  return `v1.${id}.${sig}`;
}

/** Returns the unsubscribed address, or null when the token is forged/malformed. */
export function verifyUnsubscribeToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'v1') return null;
  const id = parts[1];
  const sig = parts[2];
  const expected = createHmac('sha256', secret()).update(`v1.${id}`).digest('hex');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  const email = decodeId(id);
  return email.includes('@') ? email : null;
}

export function buildUnsubscribeUrl(email: string): string {
  return `${SITE_URL}/api/unsubscribe?token=${buildUnsubscribeToken(email)}`;
}

async function readStore(): Promise<Record<string, string>> {
  try {
    const raw = await readFile(optOutFile, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

async function writeStore(store: Record<string, string>): Promise<void> {
  await mkdir(path.dirname(optOutFile), { recursive: true });
  await writeFile(optOutFile, JSON.stringify(store, null, 2), 'utf8');
}

export async function isOptedOut(email: string): Promise<boolean> {
  const store = await readStore();
  return Object.prototype.hasOwnProperty.call(store, email.trim().toLowerCase());
}

export async function recordOptOut(email: string): Promise<void> {
  const key = email.trim().toLowerCase();
  const store = await readStore();
  store[key] = new Date().toISOString();
  await writeStore(store);
}

/**
 * Plain-text compliance block appended to every commercial send:
 * signature separator, branded postal address (CAN-SPAM), unsubscribe link.
 */
export async function buildComplianceFooter(email: string, workspaceId?: string): Promise<string> {
  let footerText: string | null = null;
  let address: string | null = null;
  if (workspaceId) {
    try {
      const branding = await getWorkspaceBranding(workspaceId);
      footerText = branding.emailFooter;
      address = branding.brokerageAddress;
    } catch {
      // Branding lookup failure must not block the send; the link still goes out.
    }
  }
  if (!address) {
    console.warn(
      `[optOut] No brokerageAddress on workspace ${workspaceId ?? '(unknown)'} - CAN-SPAM requires a physical postal address in commercial email.`,
    );
  }
  const lines = ['--'];
  if (footerText) lines.push(footerText);
  if (address) lines.push(address);
  lines.push(`To stop receiving emails like this, unsubscribe: ${buildUnsubscribeUrl(email)}`);
  return '\n\n' + lines.join('\n') + '\n';
}