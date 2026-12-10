# Sprint 2 Task List — US-09 "Ask UniLoop" AI Search (5 Points)

**Sprint 2 Goal:** Add a plain-language AI search to the live Browse page, with guardrails and a kill switch.

**Prerequisite:** Sprint 1 (T-101 to T-204) is live and tagged `v1.0-sprint1`.

- [x] **T-301 | Spec & Constitution Approval** (Owner: Team)
  - Team approves `specs/002-ai-assistant/spec.md`, `plan.md` and the constitution amendment adding the Gemini API.
  - *Done when:* Approved in Jira; Gemini API key created and stored in `server/.env` only.

- [x] **T-302 | Backend POST /api/ai/search with Guardrails** (Owner: Developer 2)
  - Gemini service, redaction, length + rate limits, output validation, kill switch, timeout and keyword fallback.
  - *Done when:* All 4 Gherkin scenarios pass via API calls, including `AI_ENABLED=false`.

- [ ] **T-303 | Frontend "Ask UniLoop" Box** (Owner: Developer 1)
  - Search box on the Browse page; shows results and the AI-chosen filters labelled "AI Suggestion"; shows fallback / off-topic messages.
  - *Done when:* Works on mobile and desktop and matches the Figma style.

- [ ] **T-304 | QA, Guardrail Tests & AI Bug Report** (Owner: QA Member)
  - Run all US-09 scenarios; try at least 10 real phrasings; record one real AI-answer bug for the AI note (capstone item 6).
  - *Done when:* Scenarios pass and the bug report is written from real test results.

- [ ] **T-305 | Final Release** (Owner: Dev 1, Dev 2, QA)
  - Deploy with `AI_ENABLED=true`, test on a phone, audit GitHub for keys, tag `v2.0-final`.
  - *Done when:* Live link works on a stranger's phone with AI on; Sprint 2 burndown, review and retro recorded in Jira.
