# UniLoop — Share • Access • Repeat

UniLoop is a campus resource and asset sharing platform where campus members rent personal items to each other.

**Sprint 1**
- **List an item for rent** (US-01): publish a personal item such as a laptop, tripod, tablet or two-wheeler with all 6 mandatory details: Item Name, Photo, Information Details, Rental Price, Available Time Frame and Lender Contact Details.
- **Browse and filter items** (US-02): see active listings newest first and filter by category, maximum price and the date/time window you need.

**Sprint 2**
- **Ask UniLoop AI search** (US-09): type what you need in plain words (e.g. *"tripod this Saturday under ₹200"*). Google Gemini turns it into filters; results always come from the real database. Guardrails: personal data is removed before anything is sent to the AI, off-topic requests are refused, AI output is re-checked, and `AI_ENABLED=false` (or any AI failure) falls back to keyword search.

Payments are settled directly with the lender using their contact details. Login, payments, chat, and college facility / hostel / external bookings are out of scope (see the specs below).

## Project documents (Spec & MD files)

| File | What it contains |
|---|---|
| [`AGENTS.md`](AGENTS.md) | How humans and AI agents must work in this repo |
| [`memory/constitution.md`](memory/constitution.md) | Non-negotiable stack, security and quality rules |
| [`specs/001-campus-p2p/spec.md`](specs/001-campus-p2p/spec.md) | Sprint 1 scope and Gherkin acceptance criteria |
| [`specs/001-campus-p2p/plan.md`](specs/001-campus-p2p/plan.md) | Architecture, folder structure, API and database schema |
| [`specs/001-campus-p2p/tasks.md`](specs/001-campus-p2p/tasks.md) | Ordered Sprint 1 tasks T-101 to T-204 |
| [`specs/002-ai-assistant/spec.md`](specs/002-ai-assistant/spec.md) | Sprint 2 AI search: scope, guardrails, Gherkin criteria |
| [`specs/002-ai-assistant/plan.md`](specs/002-ai-assistant/plan.md) | AI architecture, API and settings |
| [`specs/002-ai-assistant/tasks.md`](specs/002-ai-assistant/tasks.md) | Sprint 2 tasks T-301 to T-305 |
| [`specs/002-ai-assistant/ai-test-log.md`](specs/002-ai-assistant/ai-test-log.md) | Real AI test results and AI-answer bug report |

## Tech stack

React (Vite) · Node.js (Express) · Supabase PostgreSQL · Supabase Storage · Google Gemini API (`gemini-3.5-flash-lite`)

## How to run it locally

You need **Node.js 20 or newer** and a free **Supabase** project.

### 1. Set up the database (once)

1. Open your Supabase project → **SQL Editor** → **New query**.
2. Paste the contents of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.
   This creates the `p2p_listings` table and the `item-photos` photo bucket.

### 2. Start the backend (API)

```bash
cd server
cp .env.example .env      # then open .env and paste your Supabase URL + secret key,
                          # and (optional) your Gemini API key with AI_ENABLED=true
npm install
npm run dev
```

Check it works: open <http://localhost:4000/api/health>. You should see `"database": "connected"`.

### 3. Start the frontend (website)

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Open <http://localhost:5173>.

## Security

- Secret keys (Supabase, Gemini) live only in `server/.env`, which is ignored by Git. Only `.env.example` files with placeholders are committed.
- Lender contact details and listings are never sent to the AI service.
- The browser never talks to Supabase directly. All reads and writes go through the Express API.
- Row Level Security is enabled on `p2p_listings` with no public access.
- Sample data must use clearly fake names and contact details.
