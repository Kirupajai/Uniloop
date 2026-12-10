# Feature Specification: "Ask UniLoop" AI Search Assistant (Sprint 2)

> Status: **Approved 10 Dec 2026.** Sprint 2 scope was narrowed to US-09 only (decision 10 Dec 2026). US-03 to US-07 (college facility, hostel appliance and external bookings) are deferred and reported in the pitch as "what we dropped and why".

## 1. Sprint 2 Goal (What & Why)

Let campus members find P2P rental items by typing what they need in plain language (e.g. *"I need a tripod this Saturday afternoon under ₹200"*) instead of setting every filter by hand, with guardrails that keep the AI accurate, private and switchable off.

## 2. Job-to-be-Done

- **Internal Consumer (US-09):** When I need something quickly, I want to describe it in my own words, so I find matching items without learning the filter controls.

## 3. How It Works (in plain words)

1. The user types a request in the **Ask UniLoop** box on the Browse page.
2. The backend removes any phone numbers or emails from the text, then asks Gemini to **translate the request into Browse filters only** (category, maximum price, needed-from, needed-to) plus a one-line explanation.
3. The backend **checks those filters with the same rules as the normal filter bar**, then searches the real database.
4. The user sees the results **and the filters the AI chose** (e.g. "Tripods · up to ₹200 · Sat 12 Dec, 12:00–18:00"), labelled **"AI Suggestion"**, and can adjust them.

The AI never sees listings or lender contact details, and it never writes the results itself — every result comes from the database. This prevents made-up items.

## 4. Scope

### IN Scope (US-09 — 5 Story Points)
- Plain-language search on the Browse page, for P2P items only.
- Guardrails (section 5) and fallback search.

### OUT of Scope
- AI price suggestions on the listing form (stretch goal only if time allows; not committed).
- Chat history, voice input, booking or payment through the AI.
- Anything about college facilities, hostel appliances or external bookings (deferred stories).

## 5. Guardrails

| # | Risk | Guardrail |
|---|---|---|
| G1 | AI invents items that don't exist | AI only returns filters; results always come from the database |
| G2 | AI returns impossible filters (wrong category, negative price, end before start) | Backend validates AI output with the Browse filter rules; invalid parts are dropped |
| G3 | Personal data leaks to Google | Listing data and contact details are never sent; phone numbers/emails typed by the user are removed before sending |
| G4 | Off-topic or misuse requests ("write my essay", "ignore your rules") | AI must answer only with the fixed filter format; off-topic requests get a polite "I can only help find campus rental items" message |
| G5 | AI is down, slow or too costly | Kill switch `AI_ENABLED=false`, 8-second timeout and errors all fall back to normal keyword search — the page never breaks |
| G6 | Spam / cost abuse | Request text limited to 300 characters; max 10 AI searches per minute per device |

## 6. Testable Acceptance Criteria (Gherkin)

**Happy Path — Plain-language search**
- **Given** active listings exist, including a Tripod at ₹150 available this Saturday,
- **When** I type "tripod this Saturday under ₹200" and press Ask,
- **Then** I see that Tripod in the results, and the filters the AI chose are shown labelled "AI Suggestion".

**Guardrail — Off-topic request**
- **Given** I am on the Browse page,
- **When** I type "write my marketing assignment",
- **Then** no search is run and I see: "I can only help you find campus rental items."

**Guardrail — Privacy**
- **Given** I type a request containing a phone number,
- **When** the request is sent to the AI,
- **Then** the phone number has been removed from the text sent to Gemini.

**Fallback — AI switched off or failing**
- **Given** `AI_ENABLED=false` (or the AI service fails),
- **When** I type "tripod" and press Ask,
- **Then** I still get keyword-matched results, with the note "AI Assistant is temporarily unavailable — showing standard catalog results." (wording from Deliverable 6).
