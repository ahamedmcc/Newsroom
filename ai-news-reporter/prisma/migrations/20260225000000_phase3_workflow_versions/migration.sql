-- Phase 3: Article status enum and ArticleVersion model

-- CreateEnum
CREATE TYPE "ArticleStatus" AS ENUM ('Draft', 'Edited', 'UnderReview', 'Approved', 'Published');

-- AlterTable Article: change status from TEXT to ArticleStatus
ALTER TABLE "Article" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Article" ALTER COLUMN "status" TYPE "ArticleStatus" USING ("status"::"ArticleStatus");
ALTER TABLE "Article" ALTER COLUMN "status" SET DEFAULT 'Draft'::"ArticleStatus";

-- CreateTable
CREATE TABLE "ArticleVersion" (
    "id" TEXT NOT NULL,
    "articleId" TEXT NOT NULL,
    "contentSnapshot" TEXT NOT NULL,
    "editedBy" TEXT,
    "editedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ArticleVersion_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "ArticleVersion" ADD CONSTRAINT "ArticleVersion_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "Article"("id") ON DELETE CASCADE ON UPDATE CASCADE;
