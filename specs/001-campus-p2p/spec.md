# Feature Specification: Internal Campus P2P Rental Marketplace (Sprint 1)

## 1. Sprint 1 Goal (What & Why)

Launch the core internal campus P2P rental marketplace so campus members (300 students, 20 admin staff, 10 regular faculty, and 5 visiting faculty) can publish paid personal item rentals with all 6 mandatory fields and browse/filter available items on desktop and mobile.

## 2. Jobs-to-be-Done (JTBD)

- **Producer / Lender (US-01):** When I have personal gadgets or a vehicle (laptops, tripods, tablets, two-wheelers) sitting idle on campus, I want to list them with clear pricing, photos, and available time slots, so I can earn extra money safely from fellow campus members.
- **Internal Consumer (US-02):** When I need a peer's gadget or vehicle for a few hours or days, I want to browse and filter available campus listings by category, price, and time frame, so I can rent quickly without spamming WhatsApp groups.

## 3. Scope Boundaries

### IN Scope (Sprint 1 — 8 Story Points)

- **US-01 (5 pts | REQ-001):** Create and publish a P2P paid rental listing with all 6 mandatory fields (Item Name, Photo, Information Details, Price, Available Time Frame, Contact Details) plus validation.
- **US-02 (3 pts | REQ-002):** Browse active P2P rental listings (newest first) and filter by item category, maximum price, and required date/time window.
- **Empty & Error States:** Clear empty-state message when no listings exist or match a filter, and clear inline validation messages for missing/invalid fields.

### OUT of Scope (Strictly Excluded from Sprint 1)

- User authentication / login / signup (deferred; Sprint 1 focuses on core listing and discovery flows). **Delivered in Sprint 2 as US-12 — see `specs/004-login/spec.md`.**
- Online payment gateway or escrow (payments are settled directly using lender contact details).
- In-app real-time chat or messaging.
- College facility booking (US-03, US-04), hostel washing machine/drying rack booking (US-05), External Non-College Day portal (US-06, US-07), and AI Assistant (US-09) — all scheduled for Sprint 2.

## 4. Testable Acceptance Criteria (Gherkin)

### US-01: Create a P2P Paid Rental Listing

**Happy Path — Successful Publish**
- **Given** I am on the "List an Item" page,
- **When** I enter an Item Name, upload a Photo, enter Information Details, set a Price (> ₹0), select a valid Available Time Frame (start < end), enter Contact Details, and click "Publish",
- **Then** the listing is saved in Supabase and immediately appears in the P2P Browse catalog with all 6 mandatory fields visible.

**Edge Case — Missing Mandatory Fields**
- **Given** I am on the "List an Item" form,
- **When** I leave any of the 6 mandatory fields blank (e.g., Photo, Price, Time Frame, or Contact Details) and click "Publish",
- **Then** submission is blocked and a clear error message names each missing field.

**Edge Case — Invalid Time Frame**
- **Given** I am selecting the Available Time Frame,
- **When** I enter an end date/time earlier than or equal to the start date/time,
- **Then** the system rejects the input and prompts me to select a valid future time frame.

### US-02: Browse & Filter P2P Rental Listings

**Happy Path — Browse Active Listings**
- **Given** active P2P listings exist in the database,
- **When** I open the Browse page,
- **Then** I see all active listings sorted newest first, each displaying Photo, Item Name, Price, Information Details, Available Time Frame, and Lender Contact Details.

**Happy Path — Filter Listings**
- **Given** multiple items exist across categories (Laptops, Tripods, Tablets, Vehicles, Calculators, Cameras, Books & Gear, Other),
- **When** I filter by category (e.g., "Tripods"), set a max price, and enter a required date/time window,
- **Then** only matching items available during that time window are displayed.

**Edge Case — Empty State**
- **Given** no listings exist in the database (or no listings match my active filter),
- **When** I view the Browse page,
- **Then** I see a friendly empty-state message: "No items available right now. Try adjusting your filters or list an item!"
