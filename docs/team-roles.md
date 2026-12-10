# UniLoop — Team Roles & Ownership Matrix

This matrix records **who owns each piece of work according to their assigned Agile role**, as defined in Deliverable 3 (Capacity & Sprint Plan), Deliverable 4 (Metrics View) and Deliverable 6 (AI Note). It is an accountability map (who is responsible and answers for each item), not a timesheet.

## 1. Team & Roles

| Member | Agile Role | Role in our deliverables |
|---|---|---|
| **Mridula** | Product Owner | Owns the product backlog, priorities, acceptance sign-off, user interviews, AI risk policy (D6) and the cost & pricing model (D7) |
| **Vedika Riana** | Scrum Master | Owns the Jira board, sprint ceremonies, burndown charts, Sprint Review notes, Retrospective actions, flow metric |
| **Sanjay** | Developer 1 — Frontend / UI | Owns the React screens, Figma-to-React design, mobile layout, accessibility |
| **Kirupajai** | Developer 2 — Backend / Database / Release | Owns the Express API, Supabase database and storage, Gemini integration and guardrails, API-key security, deployments and rollback |
| **Ashwin** | QA Member | Owns Gherkin test execution, Definition of Done checks, AI guardrail audit, defect log, outside-user tests, quality metric |

## 2. Sprint Task Ownership

### Sprint 1 — US-01 (5 pts) + US-02 (3 pts) = 8 pts

| Task | Description | Owner |
|---|---|---|
| T-101 | Repo, folder structure, Supabase table & photo bucket | Kirupajai (Dev 2) |
| T-102 | `POST /api/p2p-listings` with 6-field validation | Kirupajai (Dev 2) |
| T-103 | "List an Item" form (mobile & desktop) | Sanjay (Dev 1) |
| T-104 | US-01 Gherkin QA on phone & desktop | Ashwin (QA) |
| T-201 | `GET /api/p2p-listings` with category / price / time filters | Kirupajai (Dev 2) |
| T-202 | Browse & Filter page, item cards, empty state | Sanjay (Dev 1) |
| T-203 | US-02 Gherkin QA on phone & desktop | Ashwin (QA) |
| T-204 | Live deployment (Vercel + Render) & DoD audit | Kirupajai (Dev 2, release owner) with Sanjay (Dev 1) and Ashwin (QA) |
| — | Sprint 1 goal, backlog order, acceptance sign-off | Mridula (PO) |
| — | Sprint 1 board, burndown, review & retro | Vedika Riana (SM) |

### Sprint 2 — US-09 AI Assistant (5 pts) + US-12 Campus Login + US-04/US-05 Facilities (US-11 price suggester dropped per D6)

| Task | Description | Owner |
|---|---|---|
| T-301 | AI spec approval, constitution amendment, AI risk thresholds | Mridula (PO) — approval; whole team reviews |
| T-302 | `POST /api/ai/search` with guardrails, kill switch, fallback | Kirupajai (Dev 2) |
| T-303 | "Ask UniLoop" search box on Browse page | Sanjay (Dev 1) |
| T-304 | AI guardrail tests, 10-phrasing audit, AI bug report | Ashwin (QA) |
| T-305 | Final release with AI on, `v2.0-final` tag | Kirupajai (Dev 2) with Sanjay (Dev 1) and Ashwin (QA) |
| T-401, T-402 | Login: database link, sign-up/sign-in API, protected routes, My listings & remove API | Kirupajai (Dev 2) |
| T-403, T-404 | Login: Sign in / Create account pages, header & Account tab, My listings page | Sanjay (Dev 1) |
| T-405 | Login: 5 Gherkin scenarios on phone & desktop | Ashwin (QA) |
| T-501, T-502 | Facilities: database, catalogue seed, no-double-booking rule, booking API | Kirupajai (Dev 2) |
| T-503 | Facilities: home screen, Explore tabs, booking page, My bookings | Sanjay (Dev 1) |
| T-504 | Facilities: 5 Gherkin scenarios with two accounts in different hostels | Ashwin (QA) |
| — | Sprint 2 board, burndown, review & retro | Vedika Riana (SM) |

## 3. Capstone Submission Ownership

| # | Capstone item | Owner (accountable) | Supported by |
|---|---|---|---|
| 1 | Live product | Kirupajai (Dev 2, release owner) | Sanjay, Ashwin |
| 2 | GitHub repo & README | Kirupajai (Dev 2) | Sanjay |
| 3 | Sprint evidence (backlog, boards, burndowns, review notes, retro actions) | Vedika Riana (SM) | Mridula (backlog) |
| 4 | Metrics view | Vedika Riana (SM) | Ashwin (quality), Mridula (value), Kirupajai (DORA) |
| 5 | Ship evidence (release checklist, rollback owner, usability & accessibility check, ~5 outside users) | Ashwin (QA) | Kirupajai (release & rollback), Sanjay (accessibility fixes) |
| 6 | AI note (risk, guardrail, AI bug report) | Mridula (PO, risk owner) | Kirupajai (guardrails), Ashwin (bug report) |
| 7 | Cost & pricing sheet | Mridula (PO) | Ashwin (formula audit), Kirupajai (stack costs) |
| 8 | Pitch deck | Mridula (PO) | Every member builds their own slide |

## 4. Metrics Ownership (from Deliverable 4)

| Metric family | Measure | Owner |
|---|---|---|
| Flow | Task cycle time | Vedika Riana (SM) |
| Quality | First-pass Gherkin & DoD acceptance rate | Ashwin (QA) |
| Value | Valid listings & user test completions | Mridula (PO) |
| Predictability | Committed vs completed story points | Vedika Riana (SM) & Mridula (PO) |
| DORA-style | Change failure rate | Kirupajai (Dev 2, release owner) |

## 5. Suggested Pitch Speakers (10 minutes, one slide each)

| Pitch part | Time | Speaker |
|---|---|---|
| Who is the first paid user, and what problem do they have | 1 min | Mridula (PO) |
| Live demo on the real link | 3 min | Sanjay (Dev 1) |
| How we built it: sprints, backlog, what we dropped and why | 2 min | Vedika Riana (SM) |
| AI feature: what it does, the guardrail, the risk | 1 min | Kirupajai (Dev 2) |
| Evidence: outside users, metrics, what we learned | 1 min | Ashwin (QA) |
| Cost and price: running cost, what we charge, break-even | 1 min | Mridula (PO) |
| What we would do next, and the ask | 1 min | Mridula (PO) |

## 6. Suggested Code Walkthrough Areas (Q&A)

Every member must walk through part of the code with it open. Suggested areas by role:

| Member | Code to walk through |
|---|---|
| Mridula (PO) | `server/validation/listing.js` — how the 6 mandatory fields and business rules are enforced |
| Vedika Riana (SM) | `specs/001-campus-p2p/tasks.md` → `server/routes/p2pListings.js` — how a task became a working route |
| Sanjay (Dev 1) | `client/src/components/ListingForm.jsx` and `client/src/pages/BrowsePage.jsx` |
| Kirupajai (Dev 2) | `server/services/aiGuardrails.js` and `server/controllers/aiController.js` |
| Ashwin (QA) | `specs/002-ai-assistant/ai-test-log.md` and the validation error responses in `server/validation/listing.js` |
