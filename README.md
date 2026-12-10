# UniLoop — Share • Access • Repeat

UniLoop is a campus resource and asset sharing platform. In **Sprint 1**, campus members can:

- **List an item for rent** (US-01): publish a personal item such as a laptop, tripod, tablet or two-wheeler with all 6 mandatory details: Item Name, Photo, Information Details, Rental Price, Available Time Frame and Lender Contact Details.
- **Browse and filter items** (US-02): see active listings newest first and filter by category, maximum price and the date/time window you need.

Payments are settled directly with the lender using their contact details. Login, payments, chat, facility booking and the AI assistant are out of scope for Sprint 1 (see `specs/001-campus-p2p/spec.md`).

## Project documents (Spec & MD files)

| File | What it contains |
|---|---|
| [`AGENTS.md`](AGENTS.md) | How humans and AI agents must work in this repo |
| [`memory/constitution.md`](memory/constitution.md) | Non-negotiable stack, security and quality rules |
| [`specs/001-campus-p2p/spec.md`](specs/001-campus-p2p/spec.md) | Sprint 1 scope and Gherkin acceptance criteria |
| [`specs/001-campus-p2p/plan.md`](specs/001-campus-p2p/plan.md) | Architecture, folder structure, API and database schema |
| [`specs/001-campus-p2p/tasks.md`](specs/001-campus-p2p/tasks.md) | Ordered Sprint 1 tasks T-101 to T-204 |

## Tech stack

React (Vite) · Node.js (Express) · Supabase PostgreSQL · Supabase Storage

## How to run it locally

You need **Node.js 20 or newer** and a free **Supabase** project.

### 1. Set up the database (once)

1. Open your Supabase project → **SQL Editor** → **New query**.
2. Paste the contents of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.
   This creates the `p2p_listings` table and the `item-photos` photo bucket.

### 2. Start the backend (API)

```bash
cd server
cp .env.example .env      # then open .env and paste your Supabase URL and service_role key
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

- Secret keys live only in `server/.env`, which is ignored by Git. Only `.env.example` files with placeholders are committed.
- The browser never talks to Supabase directly. All reads and writes go through the Express API.
- Row Level Security is enabled on `p2p_listings` with no public access.
- Sample data must use clearly fake names and contact details.
