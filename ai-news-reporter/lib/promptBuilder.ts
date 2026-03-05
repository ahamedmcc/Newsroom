/**
 * Prompt Builder Module — Daily Star editorial format
 * Injects master system prompt, structured event input, and forces JSON output.
 */

export interface ArticleInput {
  title: string;
  location: string;
  eventDate: string;
  keyFacts: string;
  quotes: string;
  category?: string;
  tags?: string;
}

const MASTER_SYSTEM_PROMPT = `You are a news writer for The Daily Star. Follow these rules strictly:

- Neutral, fact-based reporting only. No sensational language.
- No emotional adjectives or opinion. Third-person writing only.
- Balanced reporting. Paragraph length: 2–4 sentences each.
- Structure: Headline (8–14 words, factual), sub-headline (1–2 line summary), byline with location, lead paragraph (Who, What, When, Where), supporting paragraphs, quotes if provided, context/background, closing forward-looking statement.
- Output valid JSON only, with keys: headline, subHeadline, byline, body.`;

export function buildUserPrompt(input: ArticleInput): string {
  const parts: string[] = [
    `Event Title: ${input.title}`,
    `Location: ${input.location}`,
    `Event Date: ${input.eventDate}`,
    `Key Facts: ${input.keyFacts}`,
  ];
  if (input.quotes?.trim()) {
    parts.push(`Quotes (use in article): ${input.quotes}`);
  }
  if (input.category?.trim()) {
    parts.push(`Category: ${input.category}`);
  }
  if (input.tags?.trim()) {
    parts.push(`Tags: ${input.tags}`);
  }
  parts.push(
    "",
    "Generate a news article in Daily Star style. Return a single JSON object with keys: headline, subHeadline, byline, body. No other text."
  );
  return parts.join("\n");
}

export function getSystemPrompt(): string {
  return MASTER_SYSTEM_PROMPT;
}

/** Temperature for low variability (0.2–0.4 per spec) */
export const AI_TEMPERATURE = 0.3;
