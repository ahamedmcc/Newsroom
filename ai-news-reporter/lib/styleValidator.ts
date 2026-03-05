/**
 * Style Compliance Engine — Phase 2
 * Stub for Phase 1; full validation in Phase 2.
 */

export interface ArticleStructure {
  headline: string;
  subHeadline: string;
  byline: string;
  body: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateArticleStructure(article: ArticleStructure): ValidationResult {
  const errors: string[] = [];
  const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

  if (!article.headline?.trim()) errors.push("Headline is required.");
  else {
    const count = wordCount(article.headline);
    if (count < 8 || count > 14) errors.push(`Headline must be 8–14 words (got ${count}).`);
  }
  if (!article.subHeadline?.trim()) errors.push("Sub-headline is required.");
  if (!article.byline?.trim()) errors.push("Byline is required.");
  if (!article.body?.trim()) errors.push("Body is required.");

  return {
    valid: errors.length === 0,
    errors,
  };
}
