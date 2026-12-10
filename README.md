# UniLoop — Share • Access • Repeat

UniLoop is a campus resource and asset sharing platform for XIME Chennai. Campus members book college facilities for free, book their own hostel's laundry machines, and rent personal items to each other.

**Live:** https://uniloop-eight.vercel.app · **Release:** `v2.0-final`

**What it does**
- **Sign up and sign in** (US-12): a public home screen, then an account with your role and hostel. Everything else needs sign-in.
- **Book campus facilities, free** (US-03, US-04): classrooms, computer labs, seminar halls, auditorium, courts, dining hall and campus media (speakers, mics, spot lights, serial lights, projector). Pick an hourly slot; classrooms, seminar halls and the dining hall also ask how many VIP and common chairs you need. Double-bookings are blocked by the database. Reception, Medical Room and Junk Storage are never shown.
- **Hostel laundry slots, free** (US-05): 1-hour slots on washing machines and drying racks, shown only to residents of the same hostel.
- **List and rent items from people on campus** (US-01, US-02): Vehicles, Electronics, Utensils & Cookware, Stationery, Gym & Workout, Health Aids (ice packs, heat pads) and Other. Filter by category, price and time, then book the item for a time inside the lender's window. The lender sees who booked under My account.
- **Ask UniLoop AI search** (US-09): type what you need in plain words (e.g. *"scooter Saturday under ₹300"*). Google Gemini only turns the words into filters; results always come from the real database. Guardrails: phone numbers and emails are removed before anything is sent, off-topic requests are refused, AI output is re-checked, and `AI_ENABLED=false` (or any AI failure) falls back to normal search.

Rental payments are settled directly with the lender. Online payments, chat and external (non-college-day) venue bookings are out of scope (US-06/US-07 were deferred; see Deliverable 3).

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
| [`specs/003-ai-price-suggester/spec.md`](specs/003-ai-price-suggester/spec.md) | US-11 AI Price Suggester: **dropped** (final Deliverable 6 keeps pricing manual); kept for the record |
| [`specs/003-ai-price-suggester/tasks.md`](specs/003-ai-price-suggester/tasks.md) | US-11 tasks (built, then removed before release) |
| [`specs/004-login/spec.md`](specs/004-login/spec.md) | Sprint 2 Campus Login & My listings (US-12): rules, security, Gherkin criteria |
| [`specs/004-login/tasks.md`](specs/004-login/tasks.md) | US-12 tasks T-401 to T-405 |
| [`specs/005-campus-facilities/spec.md`](specs/005-campus-facilities/spec.md) | Campus facilities & hostel laundry booking (US-04, US-05): catalogue, rules R1–R7, Gherkin |
| [`specs/005-campus-facilities/tasks.md`](specs/005-campus-facilities/tasks.md) | Tasks T-501 to T-504 |
| [`docs/team-roles.md`](docs/team-roles.md) | Team roles and who owns each task, deliverable, metric and pitch part |
| [`docs/ship-evidence.md`](docs/ship-evidence.md) | Release checklist, rollback plan, 6-point usability & accessibility check |
| [`supabase/migrations/`](supabase/migrations/) | Database changes made after the first schema |

## Tech stack

React (Vite) · Node.js (Express) · Supabase PostgreSQL · Supabase Storage · Google Gemini API (`gemini-3.5-flash-lite`)

## How to run it locally

You need **Node.js 20 or newer** and a free **Supabase** project.

### 1. Set up the database (once)

1. Open your Supabase project → **SQL Editor** → **New query**.
2. Paste the contents of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.
   This creates the `p2p_listings` table and the `item-photos` photo bucket. Then run each file in [`supabase/migrations/`](supabase/migrations/) in date order.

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
- Passwords are handled only by Supabase Auth (stored hashed). The API checks the sign-in token on every protected request, limits sign-in attempts, and lets people remove only their own listings. Account names and emails are never sent to the AI service.
- Row Level Security is enabled on every table with no public access.
- Sample data must use clearly fake names and contact details.
