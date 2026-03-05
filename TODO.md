AI News Reporter
Cursor Phase-Wise Coding Execution Plan

(Production Discipline Mode Enabled)

Reference Writing Pattern:

📰 The Daily Star
🔴 GLOBAL RULE (Non-Negotiable)

After each phase:

✅ Manual testing must be completed

✅ Test cases must pass

✅ You must explicitly approve

❌ No next phase coding allowed before approval

PHASE 0 — Project Foundation Setup
🎯 Objective

Prepare production-ready project skeleton.

Step 0.1 — Create Project
npx create-next-app@latest ai-news-reporter

Select:

TypeScript ✅

App Router ✅

Tailwind ✅

ESLint ✅

Step 0.2 — Install Dependencies
npm install prisma @prisma/client openai zod bcrypt jsonwebtoken
Step 0.3 — Initialize Prisma
npx prisma init

Configure PostgreSQL connection.

Step 0.4 — Basic Folder Structure

Create:

/lib
   ├── db.ts
   ├── openai.ts
   ├── promptBuilder.ts
   ├── styleValidator.ts
/app
   ├── api/
   ├── dashboard/
   ├── editor/
   ├── reporter/
✅ PHASE 0 MANUAL TEST CHECKLIST

App runs locally

DB connects

Prisma migration works

No TypeScript errors

🚫 STOP HERE

Do NOT move to Phase 1 until approved.

PHASE 1 — Core AI Article Generation Engine
🎯 Objective

Generate article with strict Daily Star structure.

Step 1.1 — Create Article Model (Prisma)

Fields:

id

headline

subHeadline

byline

content

status (default: Draft)

aiTokenUsage

createdAt

Run:

npx prisma migrate dev --name init_article
Step 1.2 — Build Prompt Builder Module

Create /lib/promptBuilder.ts

Responsibilities:

Inject master system prompt

Insert structured event input

Force JSON output format

Set temperature low (0.2–0.4)

Step 1.3 — Create AI API Route

/app/api/generate/route.ts

Flow:

Validate input (Zod)

Build prompt

Call OpenAI API

Parse JSON

Return response

Step 1.4 — Basic UI Form

Create simple input form:

Title

Location

Date

Facts

Quotes

Display generated article.

✅ PHASE 1 MANUAL TEST CHECKLIST

Test Cases:

Article generates

JSON format correct

Headline exists

Subheadline exists

Byline exists

Lead paragraph answers 4Ws

No sensational words

Response time < 10 sec

🚫 STOP

You must manually test and approve.

PHASE 2 — Style Compliance Engine
🎯 Objective

Automated structural enforcement.

Step 2.1 — Create /lib/styleValidator.ts

Validation Rules:

Headline word count (8–14)

No banned words

Subheadline present

Lead paragraph present

Quotes properly formatted

Paragraph length rule enforced

Step 2.2 — Integrate Validator in API Flow

After AI response:

AI Response → Style Validator → Pass/Fail

If fail:

Return style violation error

Allow regeneration

Step 2.3 — Add “Regenerate” Button

Options:

Regenerate headline only

Regenerate full article

✅ PHASE 2 MANUAL TEST CHECKLIST

Test:

Invalid headline rejected

Missing subheadline rejected

Banned word rejected

Regeneration works

Validator logs violation

🚫 STOP

Manual validation required.

PHASE 3 — Editorial Workflow & Version Control
🎯 Objective

Introduce structured newsroom lifecycle.

Step 3.1 — Extend Article Model

Add:

status enum

updatedAt

Create ArticleVersions model.

Step 3.2 — Status Control UI

Implement:

Draft

Edited

Under Review

Approved

Published

Step 3.3 — Version Snapshot Logic

On every edit:

Save previous content

Store timestamp

✅ PHASE 3 MANUAL TEST CHECKLIST

Status changes properly

Version history stored

Edit snapshot saved

No data loss

🚫 STOP

Testing approval mandatory.

PHASE 4 — Search & Archive
🎯 Objective

Production retrieval system.

Step 4.1 — Build Search API

Allow:

Keyword

Category

Date

Status

Step 4.2 — Build Archive UI

Paginated list

Sorting

Filtering

✅ PHASE 4 MANUAL TEST CHECKLIST

Search returns correct results

Filters work

Pagination correct

Performance acceptable

🚫 STOP

Approval required.

PHASE 5 — Dashboard & Analytics
🎯 Objective

Production monitoring layer.

Metrics:

Total articles

Category breakdown

Average AI time

Token usage

Style violation rate

Create /dashboard route.

✅ PHASE 5 MANUAL TEST CHECKLIST

Metrics correct

Graph data accurate

No calculation errors

No performance degradation

🚫 STOP

Manual validation required.

PHASE 6 — Authentication & Role-Based Access (Final Phase)
🎯 Objective

Secure production deployment.

Step 6.1 — User Model

Add:

email

password (hashed)

role enum

Step 6.2 — Implement JWT Auth

Register

Login

Middleware protection

Role-based route protection

Step 6.3 — Restrict Access
Role	Access
Reporter	Generate
Sub-editor	Edit
Editor	Approve
Admin	Manage prompts
✅ PHASE 6 MANUAL TEST CHECKLIST

Registration works

Login works

JWT valid

Role restriction enforced

Unauthorized access blocked

Password hashed

🚫 FINAL APPROVAL REQUIRED BEFORE PRODUCTION DEPLOYMENT
PRODUCTION DEPLOYMENT CHECKLIST

Environment variables secured

API key hidden

HTTPS enabled

Database backup enabled

Error logging active

Load test completed

Cost monitoring enabled

🔐 Execution Discipline Summary
Phase	Move Forward?
Phase 0	Only after test approval
Phase 1	Only after test approval
Phase 2	Only after test approval
Phase 3	Only after test approval
Phase 4	Only after test approval
Phase 5	Only after test approval
Phase 6	Final deployment