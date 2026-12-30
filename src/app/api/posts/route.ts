import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { requireWorkspaceAccess, workspaceErrorResponse } from '@/lib/workspace-access';

/**
 * GET /api/posts?status=SCHEDULED
 * Lists scheduled/created social posts for the publishing calendar.
 * Currently reads from BlogPost (the only content model in Prisma schema).
 * A dedicated SocialPost model can be added when contentplanner DB sync is wired.
 *
 * GET /api/posts?format=blog
 * Workspace-scoped blog-shaped rows for the SEO planner tab (Tick AB).
 *
 * POST /api/posts
 * Creates a BlogPost draft or live post (Tick AB). isPublished=true makes the
 * post render on the tenant website blog and enter the site sitemap - that IS
 * the publish; GMB push is a separate, still-unbuilt integration.
 */
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');
  const format = searchParams.get('format');

  if (format === 'blog') {
    try {
      const access = await requireWorkspaceAccess(session);
      const posts = await prisma.blogPost.findMany({
        where: { workspaceId: access.workspaceId },
        orderBy: { createdAt: 'desc' },
        take: 100,
        select: {
          id: true,
          title: true,
          slug: true,
          keywords: true,
          isPublished: true,
          createdAt: true,
        },
      });
      return NextResponse.json({
        posts: posts.map((p) => ({
          id: p.id,
          title: p.title,
          slug: p.slug,
          keywords: p.keywords ?? '',
          status: p.isPublished ? 'PUBLISHED' : 'DRAFT',
          createdAt: p.createdAt.toISOString(),
        })),
      });
    } catch (e) {
      const mapped = workspaceErrorResponse(e);
      return mapped ?? NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  try {
    const posts = await prisma.blogPost.findMany({
      where: status === 'SCHEDULED' ? { isPublished: false } : undefined,
      orderBy: { createdAt: 'desc' },
      take: 100,
      select: {
        id: true,
        title: true,
        slug: true,
        isPublished: true,
        createdAt: true,
      },
    });

    // Map to the shape the calendar page expects
    const mapped = posts.map((p) => ({
      id: p.id,
      content: p.title,
      status: p.isPublished ? 'PUBLISHED' : 'SCHEDULED',
      scheduledAt: p.createdAt.toISOString(),
      platform: 'blog',
    }));

    return NextResponse.json(mapped);
  } catch {
    return NextResponse.json([]);
  }
}

function slugify(s: string): string {
  return (
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || `post-${Date.now()}`
  );
}

export async function POST(request: NextRequest) {
  let access;
  try {
    const session = await getServerSession(authOptions);
    access = await requireWorkspaceAccess(session);
  } catch (e) {
    const mapped = workspaceErrorResponse(e);
    return mapped ?? NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const title = String(body.title ?? '').trim();
  const content = String(body.content ?? '').trim();
  if (!title || !content) {
    return NextResponse.json({ error: 'title and content are required' }, { status: 400 });
  }
  const slug = slugify(String(body.slug ?? '').trim() || title);

  try {
    const post = await prisma.blogPost.create({
      data: {
        title,
        slug,
        content,
        excerpt: body.excerpt ? String(body.excerpt).slice(0, 300) : null,
        keywords: body.keywords ? String(body.keywords) : null,
        hasCta: body.hasCta === true,
        isPublished: body.isPublished === true,
        workspaceId: access.workspaceId,
        authorId: access.userId,
      },
    });
    return NextResponse.json(
      {
        id: post.id,
        title: post.title,
        slug: post.slug,
        keywords: post.keywords ?? '',
        status: post.isPublished ? 'PUBLISHED' : 'DRAFT',
        createdAt: post.createdAt.toISOString(),
      },
      { status: 201 },
    );
  } catch (e) {
    if (typeof e === 'object' && e !== null && 'code' in e && (e as { code?: string }).code === 'P2002') {
      return NextResponse.json({ error: 'A post with this slug already exists.' }, { status: 409 });
    }
    throw e;
  }
}
