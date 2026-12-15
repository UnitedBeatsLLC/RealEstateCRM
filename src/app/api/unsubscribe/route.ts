/**
 * Public unsubscribe endpoint (CAN-SPAM compliance, 2026-12-15).
 *
 * Reached from the link appended to every commercial send. No auth: the
 * recipient is not a signed-in user. The token is HMAC-signed (see
 * src/lib/optOut.ts), so a forged token cannot unsubscribe arbitrary
 * addresses. GET performs the opt-out and renders a confirmation page -
 * the one-click link pattern competitors use (FUB, HubSpot, GHL).
 */
import { verifyUnsubscribeToken, recordOptOut } from '@/lib/optOut';

function page(title: string, body: string, status = 200): Response {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${title}</title>
</head>
<body style="font-family:system-ui,-apple-system,sans-serif;max-width:32rem;margin:4rem auto;padding:0 1rem;color:#111;">
<h1 style="font-size:1.5rem;">${title}</h1>
<p>${body}</p>
</body>
</html>`;
  return new Response(html, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const token = url.searchParams.get('token');
  const email = token ? verifyUnsubscribeToken(token) : null;

  if (!email) {
    return page(
      'Invalid unsubscribe link',
      'This unsubscribe link is invalid or has expired. Please contact your agent to update your email preferences.',
      400,
    );
  }

  await recordOptOut(email);
  return page(
    "You've been unsubscribed",
    `<strong>${email}</strong> will no longer receive marketing email from us. Transactional messages about your requests may still be sent.`,
  );
}