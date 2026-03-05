import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { ArticleStatus } from "@prisma/client";

const UpdateArticleSchema = z.object({
  headline: z.string().min(1).optional(),
  subHeadline: z.string().optional(),
  byline: z.string().optional(),
  content: z.string().optional(),
  status: z.nativeEnum(ArticleStatus).optional(),
});

/**
 * GET /api/articles/[id] — fetch one article with version history (Phase 3).
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const article = await prisma.article.findUnique({
      where: { id },
      include: {
        versions: {
          orderBy: { editedAt: "desc" },
          select: {
            id: true,
            contentSnapshot: true,
            editedBy: true,
            editedAt: true,
          },
        },
      },
    });
    if (!article) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }
    return NextResponse.json({
      article: {
        id: article.id,
        headline: article.headline,
        subHeadline: article.subHeadline,
        byline: article.byline,
        content: article.content,
        status: article.status,
        aiTokenUsage: article.aiTokenUsage,
        createdAt: article.createdAt,
        updatedAt: article.updatedAt,
        versions: article.versions,
      },
    });
  } catch (err) {
    console.error("Article get error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to fetch article" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/articles/[id] — update article; save version snapshot on content change (Phase 3).
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const parseResult = UpdateArticleSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parseResult.error.flatten() },
        { status: 400 }
      );
    }
    const input = parseResult.data;

    const existing = await prisma.article.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    const contentChanged =
      (input.headline !== undefined && input.headline !== existing.headline) ||
      (input.subHeadline !== undefined && input.subHeadline !== existing.subHeadline) ||
      (input.byline !== undefined && input.byline !== existing.byline) ||
      (input.content !== undefined && input.content !== existing.content);

    if (contentChanged) {
      await prisma.articleVersion.create({
        data: {
          articleId: id,
          contentSnapshot: existing.content,
          editedBy: null,
        },
      });
    }

    const updated = await prisma.article.update({
      where: { id },
      data: {
        ...(input.headline !== undefined && { headline: input.headline }),
        ...(input.subHeadline !== undefined && { subHeadline: input.subHeadline }),
        ...(input.byline !== undefined && { byline: input.byline }),
        ...(input.content !== undefined && { content: input.content }),
        ...(input.status !== undefined && { status: input.status }),
      },
    });

    return NextResponse.json({
      article: {
        id: updated.id,
        headline: updated.headline,
        subHeadline: updated.subHeadline,
        byline: updated.byline,
        content: updated.content,
        status: updated.status,
        aiTokenUsage: updated.aiTokenUsage,
        createdAt: updated.createdAt,
        updatedAt: updated.updatedAt,
      },
    });
  } catch (err) {
    console.error("Article update error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update article" },
      { status: 500 }
    );
  }
}
