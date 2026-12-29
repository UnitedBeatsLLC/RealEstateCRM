import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { emitWorkflowEvent } from '@/lib/agentcore/workflows';
import { authenticate, fetchListings } from '@/lib/myplusleads';
import { routeLeadAction } from '@/lib/routing';

function collectPhoneValues(value: unknown, out: string[] = []): string[] {
  if (!value) return out;

  if (typeof value === 'string') {
    const cleaned = value.trim();
    if (cleaned && !out.includes(cleaned)) out.push(cleaned);
    return out;
  }

  if (Array.isArray(value)) {
    value.forEach((entry) => collectPhoneValues(entry, out));
    return out;
  }

  if (typeof value === 'object') {
    const record = value as Record<string, unknown>;
    for (const [key, child] of Object.entries(record)) {
      if (key.toLowerCase().includes('phone')) {
        collectPhoneValues(child, out);
      } else if (child && typeof child === 'object') {
        collectPhoneValues(child, out);
      }
    }
  }

  return out;
}

function serializeAdditionalPhones(phones: string[]) {
  return JSON.stringify(
    phones.slice(1).map((phone, index) => ({
      value: phone,
      label: index === 0 ? 'Cell Phone 2' : `Phone ${index + 2}`,
    })),
  );
}

// Disable caching for cron jobs
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  // Simple check to prevent unauthorized access if called externally,
  // typically Vercel passes x-vercel-cron header or similar,
  // or we could require a secret token query param.
  const authHeader = request.headers.get('authorization');
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    // If CRON_SECRET is set but not matched, return 401
    // (For local development, we might not have it set, so we can let it pass if null)
    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  try {
    // Find all active MyPlusLeads integrations
    const integrations = await prisma.myPlusLeadsIntegration.findMany({
      where: { isActive: true },
    });

    if (integrations.length === 0) {
      return NextResponse.json({ message: 'No active integrations found.' });
    }

    const results = [];

    for (const integration of integrations) {
      try {
        // 1. Authenticate
        const token = await authenticate(integration.email, integration.password);

        // 2. Fetch Listings
        const res = await fetchListings(token, integration.lastID);

        // 3. Process Listings
        let processedCount = 0;

        for (const listing of res.listings) {
          // Check if contact already exists by email or phone
          const phone = listing.contact1?.phone1 || '';
          const email = listing.contact1?.email || '';

          let contactId = null;

          // Attempt to find existing contact
          if (email || phone) {
            const existingContact = await prisma.contact.findFirst({
              where: {
                workspaceId: integration.workspaceId,
                OR: [...(email ? [{ email }] : []), ...(phone ? [{ phone }] : [])],
              },
            });
            if (existingContact) {
              contactId = existingContact.id;
            }
          }

          // Generate appropriate hashtag from status
          const statusRaw =
            listing.propertyDetails?.status || listing.propertyDetails?.normalizedStatus || '';
          let generatedTag = '';
          if (statusRaw) {
            // e.g. "Expired" -> "#Expired", "FSBO" -> "#FSBO"
            generatedTag = `#${statusRaw.replace(/\s+/g, '')}`;
          }

          // P1 data-loss fix (v0.67.130): collectPhoneValues/serializeAdditionalPhones were
          // complete, tested helpers ORPHANED here — the import read only contact1.phone1 and
          // silently dropped phone2+ even though Contact.additionalPhones exists for exactly the
          // JSON shape serializeAdditionalPhones produces. Wire them: harvest every phone-shaped
          // field across contact1/contact2/owner, keep phone1 as the primary, persist the labeled rest.
          // Scope note: only NEW contact creation — existing contacts are matched by email/phone
          // and their data is never overwritten here (user edits win; tracked in TODO.md).
          const allPhones = collectPhoneValues({
            contact1: listing.contact1,
            contact2: listing.contact2,
            owner: listing.owner,
          });
          const primaryPhone =
            listing.contact1?.phone1 || listing.owner?.phone1 || allPhones[0] || '';
          const phonesOrdered = [
            primaryPhone,
            ...allPhones.filter((p) => p !== primaryPhone),
          ].filter(Boolean);
          const primaryEmail = listing.contact1?.email || listing.owner?.email || '';
          const spouseName = listing.contact2?.name || null;
          const spousePhone = listing.contact2?.phone1 || null;
          const spouseEmail = listing.contact2?.email || null;
          const fullAddress = [
            listing.propertyAddress?.streetAddress,
            listing.propertyAddress?.city,
            listing.propertyAddress?.state,
            listing.propertyAddress?.zip,
          ]
            .filter(Boolean)
            .join(', ');

          // If no contact found, create one
          if (!contactId) {
            const nameParts = (listing.owner?.name || listing.contact1?.name || 'Unknown').split(
              ' ',
            );
            const firstName = listing.owner?.firstName || nameParts[0] || 'Unknown';
            const lastName = listing.owner?.lastName || nameParts.slice(1).join(' ') || null;

            const newContact = await prisma.contact.create({
              data: {
                firstName,
                lastName,
                email: primaryEmail || null,
                phone: primaryPhone || null,
                additionalPhones:
                  phonesOrdered.length > 1 ? serializeAdditionalPhones(phonesOrdered) : null,
                address: fullAddress || null,
                spouseName,
                spousePhone,
                spouseEmail,
                workspaceId: integration.workspaceId,
              },
            });
            contactId = newContact.id;
            // Non-blocking automation hook (AgentCore).
            await emitWorkflowEvent({
              event: 'contact_created',
              workspaceId: integration.workspaceId,
              contactId: newContact.id,
            });
          }

          // Now create the lead
          const listingId = (listing as { listingId?: string | number }).listingId;
          const lead = await prisma.lead.create({
            data: {
              type: 'SELLER', // Expired/FSBO are typically sellers
              source: 'MyPlusLeads',
              status: 'NEW', // Keep as NEW so agent sees it
              workspaceId: integration.workspaceId,
              contactId,
              tags: `${generatedTag} id:${listingId || ''}`.trim() || null,
              publicRecords: listing.propertyDetails
                ? JSON.stringify(listing.propertyDetails)
                : null,
            },
          });

          // Non-blocking automation hook (AgentCore).
          await emitWorkflowEvent({
            event: 'lead_created',
            workspaceId: integration.workspaceId,
            leadId: lead.id,
            contactId: contactId,
            data: { source: lead.source, status: lead.status, type: lead.type },
          });

          // Timeline note: the lead card alone hides the listing detail agents need.
          // Merged from the retired runMyPlusLeadsSync parallel (2026-12-28).
          const ownerOrContactName = listing.owner?.name || listing.contact1?.name || '';
          const priceVal = listing.price || listing.propertyDetails?.price;
          let timelineNotes = `Detailed Summary: ${ownerOrContactName || 'Unknown'} is a new lead from MyPlusLeads.\n`;
          if (fullAddress) timelineNotes += `Property Address: ${fullAddress}\n`;
          if (listing.listDate) timelineNotes += `List Date: ${listing.listDate}\n`;
          if (priceVal) timelineNotes += `Listing Price: ${priceVal}\n`;
          const bed = listing.propertyDetails?.bedrooms;
          const bath = listing.propertyDetails?.bathrooms;
          const sqft = listing.propertyDetails?.square_footage;
          const year = listing.propertyDetails?.yearBuilt;
          const mls = listing.propertyDetails?.mlsNumber;
          if (bed) timelineNotes += `Bedrooms: ${bed}\n`;
          if (bath) timelineNotes += `Bathrooms: ${bath}\n`;
          if (sqft) timelineNotes += `Square Footage: ${sqft}\n`;
          if (year) timelineNotes += `Year Built: ${year}\n`;
          if (mls) timelineNotes += `MLS Number: ${mls}\n`;
          if (primaryPhone) timelineNotes += `Contact 1 Phone 1: ${primaryPhone}\n`;
          phonesOrdered.slice(1).forEach((p, i) => {
            timelineNotes += `Contact 1 Phone ${i + 2}: ${p}\n`;
          });
          if (spouseName || spousePhone) {
            timelineNotes += `Contact 2 Name: ${spouseName || 'Spouse/co-owner'}\n`;
            if (spousePhone) timelineNotes += `Contact 2 Phone 1: ${spousePhone}\n`;
          }
          if (listing.remarks) timelineNotes += `Remarks: ${listing.remarks}\n`;
          await prisma.activity.create({
            data: {
              type: 'NOTE',
              content: timelineNotes.trim(),
              workspaceId: integration.workspaceId,
              leadId: lead.id,
            },
          });

          // Round-robin / source-based routing (was only in the retired parallel).
          try {
            await routeLeadAction(lead.id);
          } catch (routingErr) {
            console.error(`[Lead Routing] Error auto-routing lead ${lead.id}:`, routingErr);
          }

          processedCount++;
        }

        // Update the integration with the new lastID and sync time
        const returnedLastID = res.result.lastID ? String(res.result.lastID) : null;
        if (returnedLastID && returnedLastID !== integration.lastID) {
          await prisma.myPlusLeadsIntegration.updateMany({
            where: { id: integration.id },
            data: {
              lastID: returnedLastID,
              lastSyncAt: new Date(),
            },
          });
        }

        results.push({
          workspaceId: integration.workspaceId,
          status: 'success',
          processedCount,
        });
      } catch (err: any) {
        console.error(
          `Error processing integration for workspace ${integration.workspaceId}:`,
          err,
        );
        results.push({
          workspaceId: integration.workspaceId,
          status: 'error',
          error: err.message,
        });
      }
    }

    return NextResponse.json({ message: 'Sync complete', results });
  } catch (error: any) {
    console.error('Fatal cron error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
