import { NextRequest, NextResponse } from 'next/server';
import { verifyTwilioSignature } from '@/lib/twilio-signature';
import { handleIncomingTextCodeSms } from '@/lib/textcode-responder';

export const runtime = 'nodejs';

/**
 * Twilio incoming-SMS webhook (TextCodes auto-responder, slice 2).
 *
 * Twilio posts the message as form-encoded fields (From, To, Body, ...) with an
 * X-Twilio-Signature header. The signature is verified fail-closed against
 * TWILIO_AUTH_TOKEN - without a valid signature nothing is processed, so the
 * endpoint cannot be spoofed into fake lead capture. The auto-reply is returned
 * as TwiML (<Response><Message>...) so Twilio delivers it as the HTTP response.
 *
 * Ops: point the Twilio number's "A message comes in" webhook at this route.
 */
export async function POST(request: NextRequest) {
  const authToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  if (!authToken) {
    // Fail closed: no token configured means we cannot authenticate Twilio.
    return NextResponse.json({ error: 'SMS webhook not configured' }, { status: 403 });
  }

  let params: Record<string, string>;
  try {
    const form = await request.formData();
    params = Object.fromEntries(
      [...form.entries()].map(([k, v]) => [k, typeof v === 'string' ? v : '']),
    );
  } catch {
    return NextResponse.json({ error: 'Invalid form body' }, { status: 400 });
  }

  const signature = request.headers.get('x-twilio-signature');
  if (!verifyTwilioSignature(authToken, request.url, params, signature)) {
    return NextResponse.json({ error: 'Invalid Twilio signature' }, { status: 403 });
  }

  const from = params.From ?? '';
  const to = params.To ?? '';
  const body = params.Body ?? '';
  if (!from || !to) {
    return NextResponse.json({ error: 'From and To are required' }, { status: 400 });
  }

  try {
    const result = await handleIncomingTextCodeSms({ from, to, body });
    const twiml = result.reply
      ? `<Response><Message>${escapeXml(result.reply)}</Message></Response>`
      : '<Response></Response>';
    return new NextResponse(twiml, { headers: { 'Content-Type': 'text/xml' } });
  } catch (error) {
    console.error('TextCode SMS webhook error:', error);
    // Empty TwiML keeps Twilio from retry-storming on our bugs; the error is logged.
    return new NextResponse('<Response></Response>', {
      status: 200,
      headers: { 'Content-Type': 'text/xml' },
    });
  }
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
