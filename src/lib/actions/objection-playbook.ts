'use server';

import { getServerSession } from 'next-auth/next';
import prisma from '@/lib/prisma';
import { authOptions } from '@/lib/auth';
import { requireWorkspaceAccess } from '@/lib/workspace-access';
import { AppRole, isAtLeastRole } from '@/lib/permissions';
import { STARTER_PLAYBOOK, playbookContent } from '@/lib/objection-playbook';

/**
 * Install the starter objection playbook into the caller's workspace (Tick AI).
 * Idempotent: an entry whose objection text already appears in the workspace KB
 * is skipped, so running it twice never duplicates rows.
 */
export async function installObjectionPlaybookAction() {
  const session = await getServerSession(authOptions);
  const access = await requireWorkspaceAccess(session);

  if (!isAtLeastRole(access.workspaceRole, AppRole.REALTOR_AGENT)) {
    return { error: 'Insufficient permissions to install the playbook.' };
  }

  let installed = 0;
  let skipped = 0;

  for (const entry of STARTER_PLAYBOOK) {
    const existing = await prisma.activity.findFirst({
      where: {
        workspaceId: access.workspaceId,
        type: entry.type,
        content: { contains: entry.objection },
      },
      select: { id: true },
    });
    if (existing) {
      skipped += 1;
      continue;
    }
    await prisma.activity.create({
      data: {
        type: entry.type,
        content: playbookContent(entry),
        workspaceId: access.workspaceId,
      },
    });
    installed += 1;
  }

  return { success: true, installed, skipped, total: STARTER_PLAYBOOK.length };
}
