# AGENTS.md — UniLoop (Campus Resource & Asset Management Platform)

## 1. Project Context

This repository contains **UniLoop** (*Share • Access • Repeat*), the Campus Resource & Asset Management Platform built for our residential campus (300 students across 2 batches, 20 supporting/admin staff, 10 regular faculty, and 5 visiting faculty).

- **IDE & AI Tools:** Antigravity IDE with Gemini and Claude
- **Design & Frontend:** Figma → React
- **Backend:** Node.js (Express)
- **Database:** Supabase (PostgreSQL)

## 2. Read These Files in Order Before Any Work

1. `memory/constitution.md` — Non-negotiable stack, quality, security, and testing rules.
2. `specs/001-campus-p2p/spec.md` — What we are building in Sprint 1, why, acceptance criteria, and what is strictly out of scope.
3. `specs/001-campus-p2p/plan.md` — Architecture, folder structure, API endpoints, and Supabase PostgreSQL schema.
4. `specs/001-campus-p2p/tasks.md` — The ordered Sprint 1 task list (T-101 to T-204).

## 3. How to Work (Mandatory Agent Workflow)

- **Announce the Task:** Always state which exact Task ID from `tasks.md` (e.g., T-101) you are implementing.
- **Single-Task Focus:** Build only that task. Do not add extra features, payment gateways, or UI screens that are not in an approved spec (login was approved for Sprint 2 in `specs/004-login/spec.md`).
- **Ask, Do Not Guess:** If any requirement, field name, or Figma layout detail is unclear, stop and ask the developer before writing code.
- **Verify Before Closing:** When finished with a task:
  - Run the code locally and verify it against the relevant Gherkin criterion in `spec.md`.
  - Show the output/result to the developer for human review.
  - Tick the completed checkbox in `tasks.md`, then stop.

## 4. Conflict Resolution Order

If any two project files conflict, follow this strict priority order and report the conflict immediately to the team:

`constitution.md` > `spec.md` > `plan.md` > `tasks.md`
