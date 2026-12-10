# Technical Plan — Sprint 1 (React + Node.js + Supabase)

## 1. Architecture Overview

- **Frontend (React + Figma):** Single-page React application (built with Vite) implementing the Figma wireframes for two primary views: **Browse P2P Rentals** (`/`) and **List an Item** (`/list`).
- **Backend (Node.js + Express):** Lightweight REST API serving JSON endpoints, validating all 6 mandatory fields, and communicating with Supabase via the official `@supabase/supabase-js` client.
- **Database & Photo Storage (Supabase PostgreSQL):** Stores P2P listings in a single `p2p_listings` table and stores uploaded item photos in a public Supabase Storage bucket (`item-photos`).
- **Security boundary:** The browser only talks to the Express API. Only the backend holds the Supabase service key (in `server/.env`). Row Level Security is enabled on `p2p_listings` with no public policies, so the table cannot be read or written directly from a browser.

## 2. Repository Folder Structure

> **Change log (Sprint 1, T-101):** Root folder renamed from `campus-asset-platform/` to `uniloop/` (product brand). Added `server/controllers/`, `server/middleware/` (error handler + photo upload limits), `server/tests/` and `supabase/schema.sql` so that routes, business logic, error handling and the database script each live in one place. No change to stack, endpoints or schema.

```
uniloop/
├── AGENTS.md
├── README.md
├── .gitignore
├── memory/
│   └── constitution.md
├── specs/
│   └── 001-campus-p2p/
│       ├── spec.md
│       ├── plan.md
│       └── tasks.md
├── client/                          # React (Vite) Frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/                  # UniLoop logo
│   │   ├── styles/                  # Brand tokens (colours, Inter font)
│   │   ├── components/              # ListingCard, FilterBar, ListingForm, Header, EmptyState
│   │   │                            # + Hero, Footer, MobileNav, Icons, AskUniLoop (Sprint 2), each with its own .css
│   │   ├── pages/                   # BrowsePage, CreateListingPage
│   │   ├── services/
│   │   │   └── api.js               # fetch calls to Node.js backend
│   │   ├── utils/
│   │   │   └── format.js            # price/date display helpers, categories
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── .env.example
├── server/                          # Node.js (Express) Backend
│   ├── config/
│   │   └── supabase.js              # Supabase client initialized from process.env
│   ├── controllers/
│   │   └── p2pListingsController.js # Create + list logic
│   ├── routes/
│   │   └── p2pListings.js           # POST & GET /api/p2p-listings
│   ├── validation/
│   │   └── listing.js               # 6-field validation rules
│   ├── middleware/
│   │   ├── errorHandler.js          # Single place for error responses
│   │   └── upload.js                # Photo upload: JPG/PNG/WebP, max 5 MB
│   ├── tests/
│   ├── index.js
│   ├── package.json
│   └── .env.example
├── supabase/
│   └── schema.sql                   # Table, constraints, RLS and photo bucket
└── design/
    └── figma-explore-desktop-and-mobile.webp   # Figma reference (team design)
```

**Figma adaptation (T-103 / T-202):** Figma shows the Explore page only. "Sign in", "My requests" and the Requests/Account tabs need login (out of scope), so they became "List an item". The "Spaces / Equipment" chips became the five item categories. The hero photo became a brand-coloured pattern. The List an Item form has no Figma frame, so it reuses the same colours, cards, inputs and buttons.

## 3. Supabase PostgreSQL Schema (`p2p_listings`)

| Column Name | Data Type | Constraints / Notes |
|---|---|---|
| `id` | uuid | Primary Key, default `gen_random_uuid()` |
| `item_name` | text | NOT NULL (Mandatory Field 1) |
| `category` | text | NOT NULL (Laptops, Tripods, Tablets, Vehicles, Calculators, Cameras, Books & Gear, Other) |
| `photo_url` | text | NOT NULL (Mandatory Field 2 — Supabase Storage URL) |
| `info_details` | text | NOT NULL (Mandatory Field 3 — specs/condition) |
| `price_inr` | numeric | NOT NULL CHECK (`price_inr > 0`) (Mandatory Field 4) |
| `available_from` | timestamptz | NOT NULL (Mandatory Field 5a) |
| `available_to` | timestamptz | NOT NULL CHECK (`available_to > available_from`) (Mandatory Field 5b) |
| `contact_details` | text | NOT NULL (Mandatory Field 6 — lender name & phone/room) |
| `status` | text | NOT NULL DEFAULT `'active'` |
| `created_at` | timestamptz | NOT NULL DEFAULT `now()` |

## 4. REST API Contract (Node.js / Express)

### `POST /api/p2p-listings`
- Accepts multipart/JSON payload with all 6 mandatory fields + category.
- Uploads photo to Supabase Storage (`item-photos`) or validates photo URL.
- Validates `price_inr > 0` and `available_to > available_from`.
- Returns `201 Created` with the saved listing, or `400 Bad Request` with a list of missing/invalid fields.

### `GET /api/p2p-listings`
- Optional query parameters: `category`, `maxPrice`, `neededFrom`, `neededTo`.
- Filters `status = 'active'` and returns rows ordered by `created_at DESC` (newest first).
- Returns `200 OK` with an array of listings (or `[]` if none match).
- Time-window rule: an item matches only if its Available Time Frame covers the **whole** needed window (`available_from <= neededFrom` and `available_to >= neededTo`).
- Listings whose time frame has already ended are not shown. At most 100 listings are returned (newest first).
- Invalid filter values (unknown category, non-numeric price, `neededTo <= neededFrom`) return `400 Bad Request` naming each problem.

### `GET /api/health` (setup check, T-101)
- Returns whether the API is running and whether it can reach the `p2p_listings` table.

## 5. Key Technical Decisions & Deployment

- **No Auth in Sprint 1:** Keeps Sprint 1 focused on the 8-point commitment (US-01 & US-02). Login added in Sprint 2 (US-12, `specs/004-login/`).
- **Deployment:** Frontend deployed to Vercel (or Netlify) and Node.js backend deployed to Render (or Vercel serverless), connected to Supabase via environment variables so the live link opens cleanly on any mobile phone.
