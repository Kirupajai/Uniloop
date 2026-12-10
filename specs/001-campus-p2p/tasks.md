# Sprint 1 Task List — UniLoop (Campus Resource & Asset Management Platform)

**Sprint 1 Goal:** Launch the core internal campus P2P rental marketplace (US-01 [5 pts] + US-02 [3 pts] = 8 Story Points).

**Rule:** Work through tasks strictly in order. Do not tick a task until it is run, verified against `spec.md`, and reviewed by a human teammate.

## Story US-01: Create a P2P Paid Rental Listing (5 Points)

- [x] **T-101 | Repo & Supabase Schema Setup** (Owner: Developer 2 | Est: 1.0 day)
  - Initialize GitHub repo with `AGENTS.md`, `memory/constitution.md`, `specs/001-campus-p2p/{spec,plan,tasks}.md`, `client/` (React), and `server/` (Node.js).
  - Create the `p2p_listings` table and `item-photos` bucket in Supabase PostgreSQL.
  - *Done when:* Repo runs locally, `.env` is gitignored with zero committed keys, and the Supabase table matches `plan.md`.

- [x] **T-102 | Backend POST /api/p2p-listings Endpoint** (Owner: Developer 2 | Est: 1.5 days)
  - Build `POST /api/p2p-listings` in Node.js/Express with server-side validation for all 6 mandatory fields, `price_inr > 0`, and `available_to > available_from`.
  - *Done when:* Valid requests return 201 and persist to Supabase; missing fields or invalid time frames return 400 with clear error messages.

- [x] **T-103 | Frontend "List an Item" UI Form** (Owner: Developer 1 | Est: 2.0 days)
  - Build the React "List an Item" page matching the Figma design with photo upload, category selector, details, price, start/end time frame pickers, contact details, and inline validation alerts.
  - *Done when:* Form renders cleanly on mobile & desktop, submits to `POST /api/p2p-listings`, and displays inline errors on invalid input.

- [ ] **T-104 | QA Verification for US-01** (Owner: QA Member | Est: 1.5 days)
  - Execute all 3 Gherkin scenarios for US-01 (valid publish, missing field block, invalid time frame block) on desktop and mobile.
  - *Done when:* All 3 Gherkin criteria pass, any bugs are fixed, and US-01 is moved to Done in Jira.

## Story US-02: Browse & Filter P2P Rental Listings (3 Points)

- [x] **T-201 | Backend GET /api/p2p-listings Filter Endpoint** (Owner: Developer 2 | Est: 1.0 day)
  - Build `GET /api/p2p-listings` returning active listings newest first, with optional filters for `category`, `maxPrice`, and `neededFrom` / `neededTo`.
  - *Done when:* Endpoint returns accurate filtered JSON results and `[]` when no listings match.

- [x] **T-202 | Frontend P2P Browse & Filter Page** (Owner: Developer 1 | Est: 1.5 days)
  - Build the React Browse page matching the Figma design with responsive item cards (displaying all 6 mandatory fields), category/price/time-frame filter bar, and the empty-state message.
  - *Done when:* Cards render cleanly on mobile & desktop, filters update results live, and the empty-state message appears when zero items match.

- [ ] **T-203 | QA Verification for US-02** (Owner: QA Member | Est: 1.5 days)
  - Execute all 3 Gherkin scenarios for US-02 (browse newest first, filter by category/price/time frame, empty state) using sample campus items (laptops, tripods, tablets, vehicles) on mobile and desktop.
  - *Done when:* All US-02 Gherkin criteria pass with zero display defects and US-02 is moved to Done in Jira.

## Sprint 1 Release & DoD Closure

- [ ] **T-204 | Live Deployment & Final DoD Audit** (Owner: Dev 1, Dev 2, QA | Est: 1.5 days total)
  - Deploy React frontend and Node.js backend to a public URL connected to Supabase.
  - Verify the public link opens cleanly on a mobile phone and audit GitHub for zero exposed keys or real private student data.
  - *Done when:* Live link is accessible to anyone on mobile, full DoD checklist passes, and Sprint 1 Burndown is updated in Jira.
