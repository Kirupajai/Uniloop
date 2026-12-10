> **Status: DROPPED before release (10 Dec 2026).** The final Deliverable 6 says rental price suggestion is excluded from the Sprint 2 build so lenders keep full manual pricing control (Guardrail 2). The code was built and tested (see `specs/002-ai-assistant/ai-test-log.md`), then removed from the app. This spec is kept as a record for the Sprint Review and Retrospective.

# Spec 003 — US-11 AI Price Suggester (Sprint 2)

**Source:** Deliverable 6 (AI Governance & Risk Specification), §1 "Operational Purpose" (second use) and §3 "Guardrail 2 — Price Band Clamping, Attribution & Human Override"; domain model §4 "AI Assistant Guardrail".
**Story points:** proposed 3 — to be confirmed by the team in Planning Poker.
**Owners:** Kirupajai (Dev 2, backend) · Sanjay (Dev 1, form button) · Ashwin (QA, price-band tests) · Mridula (PO, approves thresholds).

## User Story
**US-11:** As a campus lender, I want the AI to suggest a fair daily rental price for my item, so I don't under- or over-price it — while I still decide the final price.

## What It Does
1. On the "List an Item" form, the lender fills in Item Name and Category (Details optional) and taps **Suggest a price**.
2. The backend sends **only** the item name, category and details (personal data removed) to Gemini. Contact details, time frame and photo are never sent.
3. Gemini returns a daily range. The backend **clamps it to ₹50–₹2,000 per day**, rounds to ₹10 and labels it **"AI Suggestion — You decide the final price"**.
4. The lender taps **Use ₹X** to copy it into the price box, or types any price they want. Nothing is filled in without the lender's tap.

## Guardrails
| ID | Risk | Guardrail |
|---|---|---|
| P1 | Unrealistic price (₹5/day or ₹50,000/day) | Server clamps to ₹50–₹2,000/day; a note says when the range was adjusted |
| P2 | Lender trusts AI blindly | Labelled "AI Suggestion — You decide the final price"; lender must tap "Use" or type a price |
| P3 | Personal data sent to AI | Only name, category, details; emails, phone and room numbers removed first |
| P4 | Prompt injection / non-items ("ignore your rules…") | Gemini must answer in a fixed schema; non-items get "Describe a real item…" |
| P5 | AI down, slow or switched off | `AI_ENABLED=false`, 8 s timeout, one retry on overload → "AI Assistant is temporarily unavailable — please set your own price." The form still works. |
| P6 | Cost / abuse | Shares the 10-requests-per-minute AI limit |

## Gherkin Acceptance Criteria
**Scenario 1 — Suggestion shown and labelled**
- **Given** I entered "Canon EOS 200D camera" and chose "Cameras"
- **When** I tap "Suggest a price"
- **Then** I see a daily price range labelled "AI Suggestion — You decide the final price" and a "Use" button.

**Scenario 2 — Outlier is clamped (D6 test 3)**
- **Given** I describe an outlier item such as "Broken calculator" or "Luxury car"
- **When** I ask for a suggestion
- **Then** the range stays within ₹50–₹2,000 per day and I can still type any price.

**Scenario 3 — Service off (D6 test 4)**
- **Given** `AI_ENABLED=false` or the AI service fails
- **When** I tap "Suggest a price"
- **Then** I see "AI Assistant is temporarily unavailable — please set your own price." and can publish normally.

## Out of Scope
- Saving the suggestion, price history, or automatic pricing without the lender's tap.
