import { z } from "zod";
import { NextResponse } from "next/server";
import { ArticleStatus } from "@prisma/client";
import { openai } from "@/lib/openai";
import { buildUserPrompt, getSystemPrompt, AI_TEMPERATURE } from "@/lib/promptBuilder";
import { validateArticleStructure } from "@/lib/styleValidator";
import { prisma } from "@/lib/db";

const GenerateInputSchema = z.object({
  title: z.string().min(1, "Event title is required"),
  location: z.string().min(1, "Location is required"),
  eventDate: z.string().min(1, "Event date is required"),
  keyFacts: z.string().min(1, "Key facts are required"),
  quotes: z.string().optional(),
  category: z.string().optional(),
  tags: z.string().optional(),
});

export type GenerateInput = z.infer<typeof GenerateInputSchema>;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parseResult = GenerateInputSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parseResult.error.flatten() },
        { status: 400 }
      );
    }
    const input = parseResult.data;

    const systemPrompt = getSystemPrompt();
    const userPrompt = buildUserPrompt(input);

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: AI_TEMPERATURE,
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      return NextResponse.json(
        { error: "No content in AI response" },
        { status: 500 }
      );
    }

    let parsed: { headline?: string; subHeadline?: string; byline?: string; body?: string };
    try {
      parsed = JSON.parse(content) as typeof parsed;
    } catch {
      return NextResponse.json(
        { error: "AI returned invalid JSON", raw: content },
        { status: 422 }
      );
    }

    const article = {
      headline: parsed.headline ?? "",
      subHeadline: parsed.subHeadline ?? "",
      byline: parsed.byline ?? "",
      body: parsed.body ?? "",
    };

    const validation = validateArticleStructure(article);
    if (!validation.valid) {
      return NextResponse.json(
        { error: "Style validation failed", violations: validation.errors, article },
        { status: 422 }
      );
    }

    const usage = completion.usage?.total_tokens ?? null;

    const fullContent = [
      article.headline,
      article.subHeadline,
      article.byline,
      "",
      article.body,
    ].join("\n");

    const saved = await prisma.article.create({
      data: {
        headline: article.headline,
        subHeadline: article.subHeadline,
        byline: article.byline,
        content: fullContent,
        status: ArticleStatus.Draft,
        aiTokenUsage: usage,
      },
    });

    return NextResponse.json({
      article: {
        id: saved.id,
        headline: saved.headline,
        subHeadline: saved.subHeadline,
        byline: saved.byline,
        body: saved.content,
        status: saved.status,
        aiTokenUsage: saved.aiTokenUsage,
      },
    });
  } catch (err) {
    console.error("Generate API error:", err);
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
