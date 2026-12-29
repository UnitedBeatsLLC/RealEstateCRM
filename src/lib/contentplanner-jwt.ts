import { createHmac } from 'node:crypto';

/**
 * Shared HS256 service JWT for the ContentPlanner API.
 *
 * The API's requireAuth verifies against AUTH_JWT_SECRET (or NEXTAUTH_SECRET);
 * on the CRM side the same shared secret is CONTENTPLANNER_SERVICE_SECRET.
 * Both the dashboard proxy and the AgentCore content trigger must mint with
 * this one implementation so the token contract cannot drift apart.
 *
 * Returns '' when the secret is unset — callers fail closed rather than
 * sending a token the API will reject.
 */
export function signContentplannerServiceJwt(userId: string, workspaceId?: string): string {
  const secret = process.env.CONTENTPLANNER_SERVICE_SECRET;
  if (!secret) return '';
  const b64 = (s: string | Buffer) => Buffer.from(s).toString('base64url');
  const header = b64(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = b64(
    JSON.stringify({
      sub: userId,
      role: 'OWNER',
      exp: Math.floor(Date.now() / 1000) + 300,
      ...(workspaceId ? { workspaceId } : {}),
    })
  );
  const sig = createHmac('sha256', secret).update(`${header}.${payload}`).digest('base64url');
  return `${header}.${payload}.${sig}`;
}
