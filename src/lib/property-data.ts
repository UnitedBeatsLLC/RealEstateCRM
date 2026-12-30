/**
 * BS&A / Realcomp property record lookup (Tick AD, 2026-12-30).
 * Extracted from /api/property-data so the report scheduler can reuse the same
 * backing. Fail-closed honesty: with no provider key or no record found the
 * result carries an error - never fabricate a parcel record (a made-up
 * tax/assessment record is worse than no data for a real estate CRM).
 */

export type PropertyRecord = {
  parcelId?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  county?: string;
  assessedValue?: number;
  taxableValue?: number;
  marketValue?: number;
  propertyType?: string;
  yearBuilt?: number | string;
  squareFeet?: number;
  lotSize?: number | string;
  bedrooms?: number;
  bathrooms?: number;
  lastSalePrice?: number;
  lastSaleDate?: string;
  owner?: string;
  taxYear?: number | string;
  homestead?: boolean;
};

export type PropertyLookupResult =
  | { ok: true; source: 'bsa' | 'realcomp'; data: PropertyRecord }
  | { ok: false; source: 'unconfigured'; error: string };

export async function lookupPropertyData(input: {
  address?: string | null;
  parcel?: string | null;
  county?: string;
}): Promise<PropertyLookupResult> {
  const address = input.address || undefined;
  const parcel = input.parcel || undefined;
  const county = input.county || 'macomb';
  if (!address && !parcel) {
    return { ok: false, source: 'unconfigured', error: 'address or parcel required' };
  }

  const BSA_API_KEY = process.env.BSA_API_KEY;
  const BSA_API_URL = process.env.BSA_API_URL || 'https://bsaonline.com/api';
  const REALCOMP_API_KEY = process.env.REALCOMP_API_KEY;
  const REALCOMP_API_URL = process.env.REALCOMP_API_URL || 'https://api.realcomp.com/v1';

  let propertyData: PropertyRecord | null = null;
  let source: 'bsa' | 'realcomp' = 'bsa';

  if (BSA_API_KEY) {
    try {
      const params = new URLSearchParams({ county, ...(parcel ? { parcel } : { address: address! }) });
      const resp = await fetch(`${BSA_API_URL}/property/search?${params}`, {
        headers: { Authorization: `Bearer ${BSA_API_KEY}` },
        signal: AbortSignal.timeout(15000),
      });
      if (resp.ok) {
        const data = await resp.json();
        propertyData = normalizeBSAData(data);
        source = 'bsa';
      }
    } catch (e) {
      console.error('BS&A lookup failed:', e);
    }
  }

  if (!propertyData && REALCOMP_API_KEY) {
    try {
      const params = new URLSearchParams({ ...(parcel ? { parcelId: parcel } : { address: address! }) });
      const resp = await fetch(`${REALCOMP_API_URL}/properties?${params}`, {
        headers: { Authorization: `Bearer ${REALCOMP_API_KEY}` },
        signal: AbortSignal.timeout(15000),
      });
      if (resp.ok) {
        const data = await resp.json();
        propertyData = normalizeRealcompData(data);
        source = 'realcomp';
      }
    } catch (e) {
      console.error('Realcomp lookup failed:', e);
    }
  }

  if (!propertyData) {
    const noKeys = !BSA_API_KEY && !REALCOMP_API_KEY;
    return {
      ok: false,
      source: 'unconfigured',
      error: noKeys
        ? 'Property data requires BSA_API_KEY (BS&A Online) or REALCOMP_API_KEY. Configure one for live tax/assessment lookups.'
        : 'No property record found for this address/parcel in the configured providers.',
    };
  }
  return { ok: true, source, data: propertyData };
}

function normalizeBSAData(data: Record<string, unknown>): PropertyRecord {
  const g = (k: string, alt?: string) => (data[k] ?? (alt ? data[alt] : undefined)) as never;
  return {
    parcelId: g('parcelId', 'parcel_id'),
    address: g('address', 'propertyAddress'),
    city: g('city'),
    state: g('state') || 'MI',
    zip: g('zip', 'zipCode'),
    county: g('county'),
    assessedValue: g('assessedValue', 'assessed_value'),
    taxableValue: g('taxableValue', 'taxable_value'),
    marketValue: g('marketValue', 'market_value'),
    propertyType: normalizePropertyType((g('propertyType', 'property_type') as string) || ''),
    yearBuilt: g('yearBuilt', 'year_built'),
    squareFeet: g('squareFeet', 'square_feet'),
    lotSize: g('lotSize', 'lot_size'),
    bedrooms: g('bedrooms'),
    bathrooms: g('bathrooms'),
    lastSalePrice: g('lastSalePrice', 'last_sale_price'),
    lastSaleDate: g('lastSaleDate', 'last_sale_date'),
    owner: g('owner', 'ownerName'),
    taxYear: g('taxYear'),
    homestead: g('homestead'),
  };
}

function normalizeRealcompData(data: Record<string, unknown>): PropertyRecord {
  const listings = data.listings as unknown[] | undefined;
  const listing = (Array.isArray(listings) ? listings[0] : data) as Record<string, unknown>;
  const g = (k: string, alt?: string) => (listing[k] ?? (alt ? listing[alt] : undefined)) as never;
  return {
    parcelId: g('parcelId', 'parcel_id'),
    address: g('address', 'streetAddress'),
    city: g('city'),
    state: g('state') || 'MI',
    zip: g('zip', 'zipCode'),
    county: g('county'),
    assessedValue: g('assessedValue'),
    taxableValue: g('taxableValue'),
    marketValue: g('listPrice', 'marketValue'),
    propertyType: normalizePropertyType((g('propertyType') as string) || ''),
    yearBuilt: g('yearBuilt'),
    squareFeet: g('squareFeet', 'livingArea'),
    lotSize: g('lotSize', 'acres'),
    bedrooms: g('bedrooms', 'beds'),
    bathrooms: g('bathrooms', 'baths'),
    lastSalePrice: g('soldPrice'),
    lastSaleDate: g('soldDate'),
    owner: g('owner'),
    taxYear: g('taxYear'),
    homestead: g('homestead'),
  };
}

export function normalizePropertyType(type: string): string {
  if (!type) return 'SINGLE_FAMILY';
  const t = type.toUpperCase().replace(/[\s-]/g, '_');
  if (t.includes('CONDO')) return 'CONDO';
  if (t.includes('TOWN')) return 'TOWNHOUSE';
  if (t.includes('MULTI')) return 'MULTI_FAMILY';
  if (t.includes('LAND') || t.includes('VACANT')) return 'LAND';
  if (t.includes('COMMERCIAL')) return 'COMMERCIAL';
  return 'SINGLE_FAMILY';
}
