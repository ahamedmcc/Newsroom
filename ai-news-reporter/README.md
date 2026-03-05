# AI News Reporter — Phase 1

Core AI article generation in Daily Star editorial format (no authentication).

## Setup

1. **Install dependencies** (already done if you ran `npm install`):
   ```bash
   npm install
   ```
   This runs `prisma generate` automatically.

2. **Environment variables**  
   Copy `.env.example` to `.env` and set:
   - `DATABASE_URL` — PostgreSQL connection string (e.g. `postgresql://user:pass@localhost:5432/ai_news_reporter`)
   - `OPENAI_API_KEY` — Your OpenAI API key

3. **Database**  
   With PostgreSQL running and `DATABASE_URL` set:
   ```bash
   npx prisma migrate deploy
   ```
   (Or for a fresh dev DB: `npx prisma migrate dev --name init_article`, then run again for Phase 3: `npx prisma migrate deploy`.)

## Run

```bash
npm run dev
```

- Home: [http://localhost:3000](http://localhost:3000)
- Article generator: [http://localhost:3000/reporter](http://localhost:3000/reporter)
- Editor (Phase 3): [http://localhost:3000/editor](http://localhost:3000/editor) — list articles, edit, change status, version history

## Phase 1 Checklist (from TODO.md)

- **Step 1.1** — Article model in Prisma (`id`, `headline`, `subHeadline`, `byline`, `content`, `status`, `aiTokenUsage`, `createdAt`); migration: `init_article`
- **Step 1.2** — Prompt builder in `/lib/promptBuilder.ts`: master system prompt, structured input, JSON output, temperature 0.2–0.4
- **Step 1.3** — API route `/app/api/generate/route.ts`: Zod validation → prompt → OpenAI → parse JSON → save to DB → return article
- **Step 1.4** — Reporter form at `/reporter`: Title, Location, Date, Facts, Quotes; displays generated article

Manual testing: run through the form, confirm article generates, JSON shape is correct, headline/subheadline/byline/lead present, no sensational words, response &lt; 10 s.

## Phase 3 — Editorial Workflow & Version Control

- **Step 3.1** — Article status enum (`Draft`, `Edited`, `UnderReview`, `Approved`, `Published`); `ArticleVersion` model (`contentSnapshot`, `editedBy`, `editedAt`). Migration: `20260225000000_phase3_workflow_versions`.
- **Step 3.2** — Status control UI at `/editor` (list) and `/editor/[id]` (edit article, change status dropdown, save).
- **Step 3.3** — On every content edit, previous content is saved to `ArticleVersion` before update; version history shown on the edit page.

After pulling or adding Phase 3, run:
```bash
npx prisma generate
npx prisma migrate deploy
```

Manual test: change an article’s status, edit headline/body, save; confirm version history appears and no data loss. If you see \"expected non-nullable type String, found incompatible value of Draft\", stop the dev server, delete .next, run npx prisma generate, then npm run dev again.
