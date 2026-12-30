import { NextResponse } from 'next/server';
import { processReportRequests } from '@/lib/report-scheduler';

export const dynamic = 'force-dynamic';

/**
 * Report-request worker tick (Tick AD). Fulfills pending one-shot
 * VALUATION_REPORT / MARKET_SNAPSHOT requests (see src/lib/report-scheduler.ts).
 * Cron gate (same fail-closed posture as mls-scrub): CRON_SECRET is required in
 * production; unset means disabled.
 */
export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) {
    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json(
        { error: 'Cron unavailable: CRON_SECRET is not configured.' },
        { status: 503 },
      );
    }
  } else if (request.headers.get('authorization') !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const summary = await processReportRequests();
    return NextResponse.json({ success: true, ...summary });
  } catch (e) {
    console.error('Report scheduler error:', e);
    return NextResponse.json({ error: 'Report scheduler failed' }, { status: 500 });
  }
}
