'use server';

import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { requireWorkspaceAccess } from '@/lib/workspace-access';
import prisma from '@/lib/prisma';
import { emitWorkflowEvent } from '@/lib/agentcore/workflows';
import { checkAndAutoEnrollLead } from '@/lib/campaign-processor';
import { revalidatePath } from 'next/cache';
import { AppRole, isAtLeastRole } from '@/lib/permissions';

export async function createLandingPageAction(formData: FormData) {
  const session = await getServerSession(authOptions);
  const access = await requireWorkspaceAccess(session);

  if (!isAtLeastRole(access.workspaceRole, AppRole.REALTOR_AGENT)) {
    return { error: 'Insufficient permissions to create landing pages.' };
  }

  const title = formData.get('title') as string;
  const slug = formData.get('slug') as string;
  const subdomain = formData.get('subdomain') as string;

  if (!title || !slug) {
    return { error: 'Title and URL slug are required.' };
  }

  const workspaceId = access.workspaceId;

  try {
    const existing = await prisma.landingPage.findUnique({
      where: { slug },
    });

    if (existing) {
      return { error: 'URL slug is already in use by another landing page.' };
    }

    // Start each landing page with an empty, editable structure. No fabricated
    // property details, prices, or video links are seeded into new pages.
    const defaultBlocks = [
      {
        id: 'header',
        type: 'HEADER',
        title: title,
        subtitle: '',
      },
      {
        id: 'leadCapture',
        type: 'LEAD_CAPTURE',
        ctaText: 'Get Free Market Valuation & Listing Alerts',
      }
    ];

    const landingPage = await prisma.landingPage.create({
      data: {
        title,
        slug,
        subdomain: subdomain || null,
        blocks: JSON.stringify(defaultBlocks),
        workspaceId,
        ownerId: access.userId,
      },
    });

    revalidatePath('/dashboard/agent-websites');
    return { success: true, landingPageId: landingPage.id };
  } catch (error) {
    console.error('Failed to create landing page:', error);
    return { error: 'An unexpected error occurred while saving.' };
  }
}

export async function updateLandingPageBlocksAction(landingPageId: string, blocksJson: string) {
  const session = await getServerSession(authOptions);
  const access = await requireWorkspaceAccess(session);

  if (!isAtLeastRole(access.workspaceRole, AppRole.REALTOR_AGENT)) {
    return { error: 'Insufficient permissions.' };
  }

  try {
    await prisma.landingPage.update({
      where: { id: landingPageId, workspaceId: access.workspaceId },
      data: { blocks: blocksJson },
    });

    revalidatePath('/dashboard/agent-websites');
    return { success: true };
  } catch (error) {
    console.error('Failed to update landing page blocks:', error);
    return { error: 'An unexpected error occurred.' };
  }
}

export async function submitLandingPageLeadAction(
  workspaceId: string,
  landingPageTitle: string,
  data: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    type: 'BUYER' | 'SELLER';
  },
  // Display kind for lead attribution ("Landing Page", "Blog Post", ...). The
  // default keeps the original source/activity strings byte-identical.
  originPrefix = 'Landing Page',
) {
  try {
    // Create new Contact
    const contact = await prisma.contact.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        workspaceId,
      },
    });

    // Create new Lead associated with the Contact
    const lead = await prisma.lead.create({
      data: {
        type: data.type,
        status: 'NEW',
        workspaceId,
        contactId: contact.id,
        source: `${originPrefix}: ${landingPageTitle}`,
        tags: 'landingpage, inbound',
      },
    });

    // Create system log
    await prisma.activity.create({
      data: {
        type: 'SYSTEM',
        content: `Lead captured inbound from published ${originPrefix.toLowerCase()} "${landingPageTitle}"`,
        workspaceId,
        leadId: lead.id,
      },
    });

    // Non-blocking automation hook (AgentCore).
    await emitWorkflowEvent({
      event: 'contact_created',
      workspaceId: workspaceId,
      contactId: contact.id,
    });
    await emitWorkflowEvent({
      event: 'lead_created',
      workspaceId: workspaceId,
      leadId: lead.id,
      contactId: contact.id,
      data: { source: lead.source, status: lead.status, type: lead.type },
    });

    // Same Smart Plan auto-enroll the dashboard leads page runs (LEAD_CREATED).
    // Wrapped so an enrollment failure cannot fail the public form submission.
    await checkAndAutoEnrollLead(lead.id, 'LEAD_CREATED').catch((e) => {
      console.error('Smart Plan auto-enroll failed for landing-page lead:', e);
    });

    return { success: true };
  } catch (error) {
    console.error('Failed to save inbound lead:', error);
    return { error: 'Failed to submit lead information.' };
  }
}

export async function deleteLandingPageAction(pageId: string) {
  const session = await getServerSession(authOptions);
  const access = await requireWorkspaceAccess(session);

  if (!isAtLeastRole(access.workspaceRole, AppRole.REALTOR_AGENT)) {
    return { error: 'Insufficient permissions to delete landing pages.' };
  }

  try {
    await prisma.landingPage.delete({
      where: {
        id: pageId,
        workspaceId: access.workspaceId,
      },
    });
    revalidatePath('/dashboard/agent-websites');
    return { success: true };
  } catch (error: any) {
    console.error('Failed to delete landing page:', error);
    return { error: error.message || 'Failed to delete landing page.' };
  }
}
