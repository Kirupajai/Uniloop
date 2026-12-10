# UniLoop — Ship Evidence (Capstone Item 5)

**Owner:** Ashwin (QA Member) · **Release & rollback owner:** Kirupajai (Developer 2) · **Sign-off:** Mridula (Product Owner)
**Live link:** https://uniloop-eight.vercel.app · **Repo:** https://github.com/Kirupajai/Uniloop

> Rows marked *[QA to complete]* must be filled in from the team's own testing. Do not invent results.

## 1. Release Checklist

| # | Check | How it is verified | Status |
|---|---|---|---|
| 1 | All Sprint stories meet their Gherkin criteria on phone and desktop | T-104, T-203, T-304, T-313 QA runs | *[QA to complete]* |
| 2 | No API keys, passwords or real student data in GitHub | `.env` is gitignored; full git history scanned for key patterns | ✅ Checked 10 Dec 2026 |
| 3 | Keys stored only in Render / Vercel environment settings | Render: Supabase + Gemini keys; Vercel: backend address only (not secret) | ✅ |
| 4 | Database changes applied before the code that needs them | All 3 files in `supabase/migrations/` (new categories; listing owner for login; campus facilities) run in Supabase first | *[Dev 2 to tick after running]* |
| 5 | Live health check passes | `https://uniloop-75hx.onrender.com/api/health` → `{"status":"ok","database":"connected"}` | ✅ 10 Dec 2026 |
| 6 | AI switched on with guardrails | Live AI search and off-topic refusal tested on Render | ✅ 10 Dec 2026 |
| 7 | Live link opens on a real phone | Open on 2+ team phones (Android & iPhone) | *[QA to complete]* |
| 8 | Test data removed | Supabase table and photo bucket checked after testing | ✅ 0 listings, 0 photos after 10 Dec tests |
| 9 | Release tagged in GitHub | `v1.0-sprint1`, `v2.0-final` | *[Dev 2 after approval]* |

## 2. Release Strategy

- **Continuous delivery from `main`:** every push to `main` on GitHub automatically redeploys the website (Vercel) and the backend (Render). Small, frequent releases, not one big end-of-sprint release.
- **Order of release:** database change first (only ever *adds* options, so the old code keeps working) → backend → website.
- **Feature switch:** the AI can be turned off instantly with `AI_ENABLED=false` in Render, without a code change. The site then uses normal search and manual pricing.
- **Release markers:** Git tags `v1.0-sprint1` (Sprint 1: US-01, US-02) and `v2.0-final` (Sprint 2: US-09 AI search, US-12 login, US-04/US-05 facility & hostel booking).

## 3. Rollback Plan — Owner: Kirupajai (Developer 2)

| Problem | Action | Time |
|---|---|---|
| AI gives wrong or unsafe answers | Render → Environment → set `AI_ENABLED=false` → Save | ~1 min |
| New website version broken | Vercel → Deployments → previous working deployment → **Promote to Production** | ~1 min |
| New backend version broken | Render → Deploys → previous working deploy → **Rollback** | ~2 min |
| Code needs to be undone permanently | `git revert` the bad commit and push to `main` | ~5 min |

Target (Deliverable 4): restore service within 2 hours.

## 4. Six-Point Usability & Accessibility Check

Measured with automated browser checks on 10 Dec 2026 at phone width (375 px), Browse and List pages. **QA must add the screenshots** (take them on a real phone; no real phone numbers or names in screenshots).

| # | Check | Result | Screenshot |
|---|---|---|---|
| 1 | **Fits a phone screen**: no sideways scrolling at 375 px | ✅ Both pages 375 px wide. One bug found and fixed on 10 Dec (hidden photo input caused 34 px sideways scroll) | *[QA]* |
| 2 | **Readable contrast**: text vs background ≥ 4.5 : 1 (WCAG AA) | ✅ 0 text elements below 4.5 : 1 on either page | *[QA]* |
| 3 | **Every form field has a label** (screen readers can name it) | ✅ 0 unlabelled fields on both pages | *[QA]* |
| 4 | **Clear error messages**: empty "Publish" names every missing field; errors linked to their fields | ✅ "Please fix these fields: Item Name, Category, Photo, …" — all 8 fields named | *[QA]* |
| 5 | **Keyboard use**: Tab moves through fields in order with a visible focus highlight | ✅ Tab reaches Item Name next; blue focus border shown | *[QA]* |
| 6 | **Images & tap targets**: every image has alt text; no button smaller than 24 px | ✅ 0 images without alt text; 0 tap targets below 24 px; page language set to English | *[QA]* |

## 5. Outside-User Tests (~5 users) — *[QA to complete with real people]*

Ask each person (not on the team) to: (1) open the link on their phone, (2) find an item with a filter, (3) ask the AI a question, (4) book a free facility slot (e.g. Computer Lab 2), and (5) list an item. Record what they actually said.

| # | User type (e.g. student, faculty, staff) | Tasks completed (of 4) | Time taken | What confused them (their words) | Would they use it? |
|---|---|---|---|---|---|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |
| 4 | | | | | |
| 5 | | | | | |
