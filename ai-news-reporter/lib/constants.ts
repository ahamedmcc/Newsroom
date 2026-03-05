import { ArticleStatus } from "@prisma/client";

/**
 * Display labels for article status (Phase 3).
 */
export const ARTICLE_STATUS_LABELS: Record<ArticleStatus, string> = {
  Draft: "Draft",
  Edited: "Edited",
  UnderReview: "Under Review",
  Approved: "Approved",
  Published: "Published",
};

export const ARTICLE_STATUSES: ArticleStatus[] = [
  "Draft",
  "Edited",
  "UnderReview",
  "Approved",
  "Published",
];
