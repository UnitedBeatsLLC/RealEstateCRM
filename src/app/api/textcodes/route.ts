import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import { authOptions } from '@/lib/auth';
import { requireWorkspaceAccess, workspaceErrorResponse } from '@/lib/workspace-access';

// SMS Text Codes API (Tick Z slice 1, 2026-12-29).
// Persistent sign-rider keyword/response templates. This route covers the
// template store only: the incoming-SMS webhook, auto-reply send, and lead
// capture are still unbuilt (TODO.md P1 "TextCodes SMS auto-responder"), so
// `leadsCaptured` stays 0 and `status` gates nothing yet beyond stored state.

const VALID_STATUSES = ['ACTIVE', 'PAUSED'] as const;

async function requireAccess() {
  const session = await getServerSession(authOptions);
  return requireWorkspaceAccess(session);
}

function accessError(e: unknown) {
  const mapped = workspaceErrorResponse(e);
  if (mapped) return mapped;
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}

function serialize(code: {
  id: string;
  keyword: string;
  phoneNumber: string;
  listingAddress: string;
  responseMessage: string;
  status: string;
  leadsCaptured: number;
  createdAt: Date;
}) {
  return {
    id: code.id,
    keyword: code.keyword,
    phoneNumber: code.phoneNumber,
    listingAddress: code.listingAddress,
    responseMessage: code.responseMessage,
    status: code.status,
    leadsCaptured: code.leadsCaptured,
    createdAt: code.createdAt.toISOString(),
  };
}

/**
 * GET: list the workspace's text codes, newest first.
 */
export async function GET() {
  let access;
  try {
    access = await requireAccess();
  } catch (e) {
    return accessError(e);
  }
  const codes = await prisma.textCode.findMany({
    where: { workspaceId: access.workspaceId },
    orderBy: { createdAt: 'desc' },
    take: 200,
  });
  return NextResponse.json({ textCodes: codes.map(serialize) });
}

/**
 * POST: create a text code (keyword + responseMessage required).
 */
export async function POST(request: NextRequest) {
  let access;
  try {
    access = await requireAccess();
  } catch (e) {
    return accessError(e);
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const keyword = String(body.keyword ?? '').toUpperCase().replace(/\s+/g, '');
  const responseMessage = String(body.responseMessage ?? '').trim();
  if (!keyword || !responseMessage) {
    return NextResponse.json({ error: 'keyword and responseMessage are required' }, { status: 400 });
  }

  try {
    const code = await prisma.textCode.create({
      data: {
        keyword,
        phoneNumber: String(body.phoneNumber ?? ''),
        listingAddress: String(body.listingAddress ?? ''),
        responseMessage,
        workspaceId: access.workspaceId,
      },
    });
    return NextResponse.json(serialize(code), { status: 201 });
  } catch (e) {
    // Unique (workspaceId, keyword) violation -> a rider keyword per workspace.
    if (typeof e === 'object' && e !== null && 'code' in e && (e as { code?: string }).code === 'P2002') {
      return NextResponse.json({ error: 'A text code with this keyword already exists.' }, { status: 409 });
    }
    throw e;
  }
}

/**
 * PATCH: update stored fields of one code (status toggle is the UI's use).
 */
export async function PATCH(request: NextRequest) {
  let access;
  try {
    access = await requireAccess();
  } catch (e) {
    return accessError(e);
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }
  const id = String(body.id ?? '');
  if (!id) {
    return NextResponse.json({ error: 'id required' }, { status: 400 });
  }

  const existing = await prisma.textCode.findUnique({ where: { id } });
  if (!existing || existing.workspaceId !== access.workspaceId) {
    return NextResponse.json({ error: 'Text code not found' }, { status: 404 });
  }

  const data: Record<string, string> = {};
  if (body.status !== undefined) {
    const status = String(body.status);
    if (!VALID_STATUSES.includes(status as (typeof VALID_STATUSES)[number])) {
      return NextResponse.json({ error: 'status must be ACTIVE or PAUSED' }, { status: 400 });
    }
    data.status = status;
  }
  if (body.responseMessage !== undefined) {
    const responseMessage = String(body.responseMessage).trim();
    if (!responseMessage) {
      return NextResponse.json({ error: 'responseMessage cannot be empty' }, { status: 400 });
    }
    data.responseMessage = responseMessage;
  }
  if (body.listingAddress !== undefined) data.listingAddress = String(body.listingAddress);
  if (body.phoneNumber !== undefined) data.phoneNumber = String(body.phoneNumber);
  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: 'no updatable fields supplied' }, { status: 400 });
  }

  const code = await prisma.textCode.update({ where: { id }, data });
  return NextResponse.json(serialize(code));
}

/**
 * DELETE: remove one code (?id=).
 */
export async function DELETE(request: NextRequest) {
  let access;
  try {
    access = await requireAccess();
  } catch (e) {
    return accessError(e);
  }
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'id required' }, { status: 400 });
  }

  const existing = await prisma.textCode.findUnique({ where: { id } });
  if (!existing || existing.workspaceId !== access.workspaceId) {
    return NextResponse.json({ error: 'Text code not found' }, { status: 404 });
  }

  await prisma.textCode.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
