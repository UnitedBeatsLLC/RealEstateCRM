import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Twilio request-signature validation (X-Twilio-Signature).
 * Twilio signs: HMAC-SHA1(authToken, fullRequestUrl + concat(sorted(paramKey + paramValue))).
 * Used by the SMS auto-responder webhook; fail-closed when the auth token is unset.
 */

export function computeTwilioSignature(
  authToken: string,
  url: string,
  params: Record<string, string>,
): string {
  const payload =
    url +
    Object.keys(params)
      .sort()
      .map((k) => k + params[k])
      .join('');
  return createHmac('sha1', authToken).update(Buffer.from(payload, 'utf8')).digest('base64');
}

export function verifyTwilioSignature(
  authToken: string | undefined,
  url: string,
  params: Record<string, string>,
  signature: string | null,
): boolean {
  if (!authToken || !signature) return false;
  const expected = Buffer.from(computeTwilioSignature(authToken, url, params), 'utf8');
  const provided = Buffer.from(signature, 'utf8');
  if (expected.length !== provided.length) return false;
  return timingSafeEqual(expected, provided);
}
