# Project Constitution — UniLoop (Campus Resource & Asset Management Platform)

These rules apply to every human developer and every AI coding agent (Gemini / Claude inside Antigravity IDE) working on this repository. No task may override this constitution.

## 1. Approved Tech Stack & Tooling

- **Frontend:** React (responsive web app built to match our Figma designs).
- **Backend:** Node.js with Express REST API.
- **Database & Storage:** Supabase (PostgreSQL database + Supabase Storage for item photos).
- **IDE & AI Assistance:** Antigravity IDE using Gemini and Claude for code generation, review, and documentation.
- **Project Management & Version Control:** Jira (Scrum board) and GitHub.
- **In-app AI Service (Sprint 2, US-09):** Google Gemini API (model set by `GEMINI_MODEL`, default `gemini-3.5-flash-lite`), called **only from the Node.js backend** using plain HTTPS `fetch`. The Gemini API key lives only in `server/.env`. The feature must be switchable off with `AI_ENABLED=false`.

Do not introduce alternative frameworks, ORMs, or databases without updating this constitution first.

> **Amendment (Sprint 2 planning, 10 Dec 2026):** Added the Gemini API as the in-app AI service for US-09. Reason: the capstone requires a live AI feature with a guardrail. Gemini was already the team's approved AI tool; this extends its use from coding assistant to product feature.
> **Model change (T-302, 10 Dec 2026):** Planned model `gemini-2.5-flash` was rejected by Google ("no longer available to new users"). Switched to `gemini-3.5-flash-lite` after it passed all live tests (see `specs/002-ai-assistant/ai-test-log.md`).

## 2. Security & Privacy Rules (Zero-Tolerance)

- **Never commit secrets:** API keys, Supabase service keys, database URLs, and passwords must never be hardcoded or committed to GitHub. Store all secrets in `.env` files and keep `.env` in `.gitignore`. Provide a `.env.example` template with placeholder values only.
- **No personal data to the AI:** Lender contact details, phone numbers, room numbers and emails must never be sent to the AI service.
- **No real private user data in the repo:** Seed data and test fixtures must use clearly fake/sample names and dummy contact details — never real student phone numbers or personal emails.

## 3. Domain & Data Integrity Rules

**6 Mandatory Listing Fields:** Every P2P rental listing must enforce and display all 6 required fields:

1. Product / Item Name
2. Photo
3. Information Details (specs/condition)
4. Price (> ₹0 for P2P rentals)
5. Available Time Frame (valid start date/time and end date/time, where end > start)
6. Contact Details (lender name and phone/hostel room)

**Server-Side Validation:** Never rely solely on frontend validation. The Node.js backend must validate all 6 fields and reject invalid payloads with clear HTTP 400 error messages.

## 4. Quality, UI & Testing Standards (Definition of Done Alignment)

- **Mobile & Desktop First:** Every React screen must render cleanly on both a mobile phone viewport and a desktop browser, aligned with the Figma layout.
- **Test Every Feature:** Every API endpoint and UI flow must be verified against its Gherkin Given / When / Then acceptance criteria in `spec.md` before marking a task complete.
- **Small, Clean Commits:** Commit one task at a time with a clear message referencing the Task ID (e.g., `T-102: Add POST /api/p2p-listings validation`).
- **Human Review Required:** AI-generated code is never merged or marked Done in Jira until a human developer or QA member has run it, inspected it, and confirmed zero out-of-scope additions.
