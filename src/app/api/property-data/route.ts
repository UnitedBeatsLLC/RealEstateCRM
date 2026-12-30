import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { requireWorkspaceAccess, workspaceErrorResponse } from '@/lib/workspace-access';
import { lookupPropertyData, type PropertyRecord } from '@/lib/property-data';
// Deterministic formatting (see src/lib/format-display.ts — bare toLocale*() output is server-timezone dependent).
import { fmtNum } from '../../../lib/format-display.ts';

/**
 * BS&A / Realcomp Property Data Integration
 * Prefills listing and offer data from county property records.
 * Supports: BS&A Online (Michigan counties), Realcomp IDX.
 * The lookup itself lives in src/lib/property-data.ts (shared with the report
 * scheduler, Tick AD); this route keeps auth + prefill shaping.
 */
export async function GET(request: NextRequest) {
  // Lookups spend BS&A/Realcomp quota once keys exist (and fail closed
  // without them): workspace session required; only caller is the
  // dashboard property-data page.
  try {
    const session = await getServerSession(authOptions);
    await requireWorkspaceAccess(session);
  } catch (e) {
    const mapped = workspaceErrorResponse(e);
    if (mapped) return mapped;
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const address = searchParams.get('address');
  const parcel = searchParams.get('parcel');
  const county = searchParams.get('county') || 'macomb';
  const action = searchParams.get('action') || 'lookup'; // lookup | prefill-listing | prefill-offer

  if (!address && !parcel) {
    return NextResponse.json({ error: 'address or parcel required' }, { status: 400 });
  }

  const result = await lookupPropertyData({ address, parcel, county });
  if (!result.ok) {
    return NextResponse.json(
      { success: false, source: result.source, error: result.error },
      { status: result.error.includes('requires') ? 503 : 404 },
    );
  }
  const propertyData = result.data;
  const source = result.source;

  // Generate prefill payloads based on action
  if (action === 'prefill-listing') {
    return NextResponse.json({
      success: true,
      source,
      prefill: {
        address: propertyData.address,
        city: propertyData.city,
        state: propertyData.state,
        zip: propertyData.zip,
        propertyType: propertyData.propertyType,
        yearBuilt: propertyData.yearBuilt,
        squareFeet: propertyData.squareFeet,
        lotSize: propertyData.lotSize,
        bedrooms: propertyData.bedrooms,
        bathrooms: propertyData.bathrooms,
        description: generateListingDescription(propertyData),
      },
      raw: propertyData,
    });
  }

  if (action === 'prefill-offer') {
    // Suggest offer price based on assessed/market value
    const suggestedOffer = Math.round((propertyData.marketValue || 0) * 0.95);
    return NextResponse.json({
      success: true,
      source,
      prefill: {
        suggestedOffer,
        assessedValue: propertyData.assessedValue,
        marketValue: propertyData.marketValue,
        taxAnnual: Math.round((propertyData.taxableValue || 0) * 0.021),
        contingencies: ['Inspection', 'Financing', 'Appraisal'],
        closingDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
        earnestMoney: Math.round(suggestedOffer * 0.01),
      },
      raw: propertyData,
    });
  }

  return NextResponse.json({
    success: true,
    source,
    data: propertyData,
  });
}

function generateListingDescription(data: PropertyRecord): string {
  const beds = data.bedrooms ? `${data.bedrooms} bedroom` : '';
  const baths = data.bathrooms ? ` ${data.bathrooms} bath` : '';
  const sqft = data.squareFeet ? ` ${fmtNum(data.squareFeet)} sq ft` : '';
  const year = data.yearBuilt ? ` built in ${data.yearBuilt}` : '';
  return `Beautiful ${data.propertyType?.toLowerCase().replace('_', ' ') || 'property'} with${beds}${baths}${sqft}${year}. Located in ${data.city}, ${data.state}.`;
}
