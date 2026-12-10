# Spec 004 — US-12 Campus Login & My Listings (Sprint 2)

**Why now:** Sprint 1 (`specs/001-campus-p2p/spec.md`) deferred login to keep within 8 points. The Deliverable 2 Gherkin for US-01 starts *"Given I am logged in as an internal campus user"* and the Figma design shows "Sign in" and an "Account" tab, so login is delivered in Sprint 2.
**Story points:** proposed 5 — to be confirmed by the team in Planning Poker.
**Owners:** Kirupajai (Dev 2, backend & security) · Sanjay (Dev 1, screens) · Ashwin (QA) · Mridula (PO, acceptance).

## User Story
**US-12:** As a campus member, I want to create an account and sign in, so that only signed-in members can publish listings, and I can see and remove my own listings.

## Scope
**IN**
- Create account (name, email, password ≥ 8 characters), sign in, sign out. The user stays signed in on that device.
- **Signed in required:** everything except the home screen (Spec 005): browsing, AI search, facilities, publishing, My account.
- **Open to everyone:** browsing, filters and "Ask UniLoop" AI search — the capstone requires that a stranger can open the live link and use the AI.
- Every new listing is linked to the account that published it.
- **My listings:** see all my listings (including ended ones) and remove one (its photo is deleted too).
- Optional campus-only rule: if the server setting `ALLOWED_EMAIL_DOMAINS` is set (e.g. `xime.org`), only those emails can create an account. Empty = any email (needed for outside-user testing).

**OUT**
- Password reset by email, email verification, Google sign-in, roles (Admin / External), editing a listing.

## Security Rules
- Passwords are handled only by Supabase Auth (stored hashed by Supabase). Our code never stores or logs them.
- All login traffic goes through our backend; no Supabase key is placed in the website.
- The website keeps the sign-in token in the browser and sends it with each protected request; the backend checks it with Supabase on every request.
- Sign-in errors never reveal whether an email exists ("Email or password is incorrect.").
- Rate limits: at most 10 sign-in / sign-up attempts per 15 minutes per device.
- A user can remove only their own listings (checked on the server).
- The user's name and email are never sent to the AI service.

## Gherkin Acceptance Criteria
**Scenario 1 — Create account and publish**
- **Given** I have no account
- **When** I create one with my name, email and an 8+ character password, then publish a listing
- **Then** I am signed in, the listing is published, and it appears under "My listings".

**Scenario 2 — Publishing needs sign-in**
- **Given** I am not signed in
- **When** I open "List an item"
- **Then** I am taken to the Sign in page, and after signing in I return to the form.

**Scenario 3 — Wrong password**
- **Given** I have an account
- **When** I sign in with the wrong password
- **Then** I see "Email or password is incorrect." and stay signed out.

**Scenario 4 — Remove my listing**
- **Given** I am signed in and have a listing
- **When** I remove it from "My listings" and confirm
- **Then** it disappears from Browse and My listings, and nobody else can remove my listings.

**Scenario 5 — Browsing stays open**
- **Given** I am not signed in
- **When** I open the live link on a phone
- **Then** I can browse, filter and use "Ask UniLoop" without signing in.
