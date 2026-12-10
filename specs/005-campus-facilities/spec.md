# Spec 005 — Campus Facilities & Hostel Appliances Booking (Track B, ₹0)

**Stories:** US-04 Internal Free College Facility Booking (Conflict-Free) · US-05 Hostel Washing Machine & Drying Rack Slot Booking · US-03 Admin Master Catalog (catalogue **seeded** from the domain model; the Admin screen itself is not built)
**Sprint:** 2 (added after Sprint 1 review: "the app link is sent once, so it must show the full campus catalogue")
**Source of truth:** `campus_resource_asset_management_domain_model.md` §3 and Deliverable 1 §3 (category names match D1)

## App flow (changed)
1. **Home screen** (public): what UniLoop offers, with examples, and *Sign in / Create account*. No listings are shown before sign-in.
2. **Sign in / Create account.** Sign-up also asks *Where do you stay?* (Boys Hostel / Girls Hostel / Guest House / Not in a hostel). It can't be changed later in the app, so people can't switch to another hostel's laundry.
3. **Explore** (signed in) has two tabs (D1 "Role Routing" → internal members):
   - **Campus facilities · Free (₹0)**: the college catalogue, which is always there.
   - **Peer rentals · Paid**: P2P listings, with filters and Ask UniLoop AI.
4. **Facility page** → pick a date and time → **Confirm booking** (₹0).
5. **Account** → My bookings (cancel) + My listings (remove).

## Catalogue (seeded, 58 bookable + 3 restricted)
| Category | Assets |
|---|---|
| Academic Spaces | Classroom 1–8, Computer Lab 1–2, Library |
| Event & Seminar Venues | Auditorium, Seminar Hall 1–2, Board Room 1–2, Open Hall, Amphitheatre, Open Lawn 1–2 |
| Offices, Cabins & Support | Cabineted Room 1–4, Individual Cabin Room 1–2, Solo Cabin 1–2, Dining Hall |
| Sports & Recreation | Basketball Court, Volleyball Court, Indoor Games Room |
| Campus Media | Common TV 1–2, Common Notice Board 1–6 |
| Hostel Appliances | Washing Machine 1–3 + Drying Rack 1–3 for each of Boys Hostel, Girls Hostel, Guest House |
| *(Restricted)* | Reception, Medical Room, Junk Storage Room: `is_restricted = true`, **never returned by the API** |

Every asset has the 6 mandatory fields. `price_inr` is always 0, shown as "₹0 · Free". The contact is the Admin Office / Reception. No capacities or phone numbers are invented.

## Rules (server-side)
- **R1 No double-booking.** A database exclusion constraint on (asset, time range) means an overlapping booking is rejected with **409 "Slot Already Booked"**, even if two people click at the same moment.
- **R2 Restricted rooms.** Reception, Medical Room and Junk Storage are filtered out of every query and can't be booked (404).
- **R3 Hostel isolation.** Laundry units are visible and bookable only by residents of the same hostel. Boys Hostel units are hidden from Girls Hostel residents, and vice versa.
- **R4 Slot length.** Laundry bookings are exactly 1 hour. Other facilities: 30 min to 12 h. A booking can't start in the past and must sit inside the asset's availability window.
- **R5 Sign-in required** for everything except the home screen (P2P browse and AI search now need sign-in too).
- **R6 Privacy.** Other people's bookings show only as "Booked" time ranges, with no names or emails.
- **R7 Fair use.** Each person can hold at most 10 upcoming bookings.

## Gherkin
**US-04 Scenario 1: Free booking**
Given "Computer Lab 2" is unbooked on Thursday 2:00–4:00 PM
When I select that slot and click "Confirm booking"
Then the price shows ₹0 (Free), and the booking appears under My bookings.

**US-04 Scenario 2: Conflict**
Given someone has booked Computer Lab 2 on Thursday 2:00–4:00 PM
When a second user tries 3:00–5:00 PM
Then they see "Slot Already Booked" and nothing is saved.

**US-05 Scenario: Hostel isolation**
Given I signed up as a Girls Hostel resident
When I open "Hostel Appliances"
Then I see only the 3 Girls Washing Machines and 3 Girls Drying Racks, I can book an open 1-hour slot at ₹0, and Boys Hostel units are hidden.

**Restricted rooms**
Given any signed-in user
When they browse or search facilities
Then Reception, Medical Room and Junk Storage Room never appear.

**Sign-in gate**
Given I am not signed in
When I open the app link
Then I see the home screen with Sign in / Create account, and no listings or facilities.

## Out of scope (still dropped)
Admin catalogue editing screen (US-03 UI), Non-College Day calendar and external pricing (US-06), external portal (US-07), payments, and approval workflows.
