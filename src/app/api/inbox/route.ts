import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

/**
 * Unified Inbox API
 * GET: list messages (filter by channel, read status, lead)
 * PATCH: mark messages as read
 * POST: send an outbound message (inbox reply composer)
 */
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const workspace = await prisma.workspace.findFirst({
    where: { members: { some: { userId: session.user.id } } },
    select: { id: true },
  });
  if (!workspace) return NextResponse.json({ error: 'No workspace' }, { status: 404 });

  const url = new URL(request.url);
  const channel = url.searchParams.get('channel');
  const isRead = url.searchParams.get('isRead');
  const leadId = url.searchParams.get('leadId');
  const limit = Math.min(Number(url.searchParams.get('limit')) || 50, 100);

  const where: Record<string, unknown> = { workspaceId: workspace.id };
  if (channel) where.channel = channel;
  if (isRead !== null) where.isRead = isRead === 'true';
  if (leadId) where.leadId = leadId;

  const [messages, unreadCount] = await Promise.all([
    prisma.message.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        lead: { select: { id: true, contact: { select: { firstName: true, lastName: true } } } },
      },
    }),
    prisma.message.count({ where: { workspaceId: workspace.id, isRead: false } }),
  ]);

  return NextResponse.json({ messages, unreadCount });
}

export async function PATCH(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }
    const { messageIds, markAll } = body;

    if (markAll) {
      const workspace = await prisma.workspace.findFirst({
        where: { members: { some: { userId: session.user.id } } },
        select: { id: true },
      });
      if (!workspace) return NextResponse.json({ error: 'No workspace' }, { status: 404 });

      await prisma.message.updateMany({
        where: { workspaceId: workspace.id, isRead: false },
        data: { isRead: true },
      });
      return NextResponse.json({ success: true });
    }

    if (Array.isArray(messageIds) && messageIds.length > 0) {
      await prisma.message.updateMany({
        where: { id: { in: messageIds } },
        data: { isRead: true },
      });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}


/**
 * POST: send an outbound message (reply composer / new send).
 * Records the outbound Message; provider dispatch is a later integration.
 */
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const workspace = await prisma.workspace.findFirst({
    where: { members: { some: { userId: session.user.id } } },
    select: { id: true },
  });
  if (!workspace) return NextResponse.json({ error: 'No workspace' }, { status: 404 });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const VALID_CHANNELS = ['email', 'sms', 'facebook', 'instagram', 'linkedin', 'twitter'];
  const { channel, toAddress, subject, leadId, contactId } = body ?? {};
  const text = typeof body?.body === "string" ? body.body.trim() : "";

  if (!VALID_CHANNELS.includes(channel)) {
    return NextResponse.json({ error: 'Invalid channel' }, { status: 400 });
  }
  if (typeof toAddress !== "string" || !toAddress.trim()) {
    return NextResponse.json({ error: 'toAddress is required' }, { status: 400 });
  }
  if (!text) {
    return NextResponse.json({ error: 'Message body is required' }, { status: 400 });
  }

  const message = await prisma.message.create({
    data: {
      workspaceId: workspace.id,
      channel,
      direction: 'outbound',
      fromName: session.user.name ?? null,
      fromAddress: session.user.email ?? null,
      toAddress: toAddress.trim(),
      subject: typeof subject === "string" && subject.trim() ? subject.trim() : null,
      body: text,
      isRead: true,
      leadId: typeof leadId === "string" && leadId ? leadId : null,
      contactId: typeof contactId === "string" && contactId ? contactId : null,
    },
    include: {
      lead: { select: { id: true, contact: { select: { firstName: true, lastName: true } } } },
    },
  });

  return NextResponse.json({ message }, { status: 201 });
}
