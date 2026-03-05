import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

/**
 * GET /api/articles — list articles for editor/archive (Phase 3).
 */
export async function GET() {
  try {
    const articles = await prisma.article.findMany({
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        headline: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return NextResponse.json({ articles });
  } catch (err) {
    console.error("Articles list error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to list articles" },
      { status: 500 }
    );
  }
}
