# Technical Plan — Sprint 2 (US-09 AI Search)

## 1. Architecture

```
Browser ──POST /api/ai/search {query}──▶ Express
                                          │ 1. limit length, rate-limit, redact phone/email
                                          │ 2. AI_ENABLED? ──no──▶ keyword fallback
                                          │ 3. Gemini (structured JSON, 8 s timeout) ──error──▶ keyword fallback
                                          │ 4. validateListingFilters(AI output)   (same rules as T-201)
                                          │ 5. same DB search as GET /api/p2p-listings
Browser ◀── { mode, filters, message, listings } ──┘
```

## 2. New / Changed Files

```
server/
├── services/gemini.js              # One function: ask Gemini for filters (fetch, JSON schema, timeout)
├── services/listingSearch.js       # Shared DB search used by GET /p2p-listings and AI search
├── services/aiGuardrails.js        # G2–G6 rules: redaction, length check, kill switch, filter mapping, keywords
├── controllers/aiController.js     # Runs the guardrails + fallback in order
├── routes/ai.js                    # POST /api/ai/search
└── .env.example                    # + AI_ENABLED, GEMINI_API_KEY, GEMINI_MODEL
client/src/components/AskUniLoop.jsx  # Search box + "AI Suggestion" filter chips
```

## 3. API Contract

### `POST /api/ai/search`
- Body: `{ "query": "tripod this Saturday under 200" }` (1–300 characters)
- `200 OK`:
  ```json
  {
    "mode": "ai" | "fallback" | "off_topic",
    "message": "Tripods · up to ₹200 · Sat, 12 Dec, 12:00 → 17:00",
    "filters": { "category": "Tripods", "maxPrice": 200, "neededFrom": "...", "neededTo": "..." },
    "listings": [ ... same shape as GET /api/p2p-listings ... ]
  }
  ```
- `400` if the query is empty or too long; `429` if rate-limited.

## 4. Gemini Call

- Endpoint: `https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent`, key sent in the `x-goog-api-key` header (never in the URL).
- `responseMimeType: application/json` with a `responseSchema` allowing only: `on_topic` (boolean), `category`, `maxPrice`, `neededFrom`, `neededTo`.
- The `message` shown to users is built by the backend from the **checked** filters, never from AI free text.
- Fallback responses also include `keywords` (the words used for the keyword search).
- Prompt includes: today's date/time in Asia/Kolkata, the 5 allowed categories, and the rule to answer only with the schema.
- Data sent: **only the user's redacted request text and today's date.**

## 5. Environment Variables (server only)

| Name | Example | Purpose |
|---|---|---|
| `AI_ENABLED` | `true` | Kill switch |
| `GEMINI_API_KEY` | *(secret)* | From Google AI Studio |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Model name, changeable without code changes |
