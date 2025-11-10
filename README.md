# TechBuild

High-fidelity frontend app showcasing advanced UI/UX, state management, drag-and-drop, and AI-integrated flows for Candidates (/c) and Recruiters (/r). Includes a mocked FastAPI backend with realistic latency.

## Stack

- Frontend: React + Vite + TypeScript, Tailwind v4, React Router, Zustand, react-hook-form + zod, dnd-kit
- Backend: FastAPI + Uvicorn (mock AI endpoints with delay)

## Quick Start

### 1) Frontend

```bash
cd techbuild-frontend
npm install
npm run dev
```

Open: http://localhost:5173

Routes:
- `/` Home
- `/c` Candidate workspace
- `/r` Recruiter workspace

### 2) Backend (Mock AI)

```bash
cd techbuild-backend
python -m venv venv
venv\Scripts\pip install -r requirements.txt
venv\Scripts\python -m uvicorn app.main:app --reload --port 8000
```

Open: http://127.0.0.1:8000/docs for Swagger.

CORS is enabled for `http://localhost:5173`.

## Features

### Candidate (/c)
- Profile Builder Wizard
  - 4 steps: Basic, Summary, Skills, Experience
  - Validation with zod
  - Dynamic add/remove for skills and experience
  - Persists profile to LocalStorage
- Companies & Jobs
  - Browse companies (industry, location)
  - Browse available jobs with tags and live applicants count
  - One-click Apply (mock) updates applicants count
- AI Assistance
  - AI Profile Suggestions panel (headline, summary, skills, work)
  - AI Profile Critique grouped by severity
  - All AI calls use backend with OpenAI fallback to mock when no key is set

### Recruiter (/r)
- ATS Kanban
  - Drag-and-drop across columns and reorder
  - Persists to LocalStorage
- Job Post Live Preview
  - Real-time preview from form input
- Post Job (backend)
  - Create jobs selecting a company, location, and tags
  - Immediately available in the jobs list and matching engine
- Best-fit Candidates
  - Heuristic matching based on skill overlap and experience
  - Ranked results with score and reason
- AI Job Description Generator
  - Validates Title & Location and generates JD
  - Uses backend OpenAI client if `OPENAI_API_KEY` present; otherwise mock
- Hiring Activity
  - Simple sparkline for a professional dashboard feel

## Screenshots Checklist
- Home: Counters and Trusted by teams grid
- Candidate: Wizard steps (Basic, Summary with AI suggestions, Skills, Experience), save success
- Candidate: Companies grid and Available Jobs list; Apply flow
- Candidate: Resume Upload & Quality (score, suggestions, recommendations)
- Candidate: AI critique output
- Candidate: Apply flow with success/error toasts
- Candidate Workspace overview
- Recruiter Workspace overview
- Recruiter: AI JD Generator
- Recruiter: Post Job form with auto tag extraction
- Recruiter: Hiring Activity sparkline
- Recruiter: Best-fit Candidates panel
- Recruiter: AI JD generating loading bar, then filled description

## Notes
- Tailwind v4 is used via `@import "tailwindcss";` in `src/style.css` (no config needed).
- Update API base URLs in `techbuild-frontend/src/lib/api.ts` if backend runs on another host/port.
- For deployment, host frontend (Netlify/Vercel) and backend (Render/Fly/railway). Add proper CORS or reverse proxy.

## Architecture Overview

- Frontend (Vite React TS): routes in `src/pages`, UI in `src/components/ui`, features under `src/features`.
- State: Zustand stores in `src/store` for candidate, recruiter, and UI toasts.
- Forms: `react-hook-form` + `zod` for validation and multi-step wizard.
- Backend (FastAPI): mock data + AI endpoints in `techbuild-backend/app/main.py` with CORS enabled for Vite dev.
- Dev proxy: `vite.config.ts` proxies `/api` to FastAPI (`http://127.0.0.1:8000`). Netlify redirect mirrors this.

## Data Models (Backend)

- Company: `{ id, name, logo?, industry, location }`
- Job: `{ id, title, companyId, location, tags[], applicants }`
- JobSeeker: `{ id, name, experienceYears, skills[], resumeSummary }`

Seeded with a realistic set of companies, jobs, and seekers to simulate usage at scale.

## API Reference

Base URL (dev): `http://127.0.0.1:8000`

- GET `/api/stats`
  - Response: `{ companies, jobs, job_seekers, applications_last_30d }`

- GET `/api/companies`
  - Response: `Company[]`

- GET `/api/jobs`
  - Response: `Job[]`

- POST `/api/jobs`
  - Body: `{ title: string, companyId: number, location: string, tags: string[] }`
  - Response: `{ id: number }`

- GET `/api/job_seekers`
  - Response: `JobSeeker[]`

- POST `/api/apply`
  - Body: `{ jobId: number, seekerId: number }`
  - Response: `{ ok: boolean, applicants: number }` (increments in-memory count)

- GET `/api/match_best?jobId=ID&top=5`
  - Response: `{ seekerId, name, score, reason }[]`

- POST `/api/ai/critique`
  - Body: `{ summary: string }`
  - Response: `{ items: { field, message, severity }[] }`

- POST `/api/ai/generate_jd`
  - Body: `{ title: string, location: string }`
  - Response: `{ content: string }`

- POST `/api/ai/profile_suggestions`
  - Body: `{ headline: string, summary: string, skills: string[], work: { role, description }[] }`
  - Response: `{ suggestions: { field, message }[], score: number }`

### API Examples

Apply to a job:

```bash
curl -X POST http://127.0.0.1:8000/api/apply \
  -H "Content-Type: application/json" \
  -d '{"jobId":101,"seekerId":201}'
```

Create a job:

```bash
curl -X POST http://127.0.0.1:8000/api/jobs \
  -H "Content-Type: application/json" \
  -d '{"title":"Fullstack Engineer","companyId":1,"location":"Remote","tags":["React","FastAPI"]}'
```

Get best-fit candidates for a job:

```bash
curl "http://127.0.0.1:8000/api/match_best?jobId=101&top=5"
```

### Eligibility Rules (Applications)

- Endpoint: `POST /api/apply`
- Rule: At least one overlap between the job `tags[]` and the candidate `skills[]` is required.
- Response includes `ok`, `applicants`, and a human-friendly `message` explaining success or failure.

## Authentication

- Mock, in-memory auth is provided for demo flows.
- Endpoints:
  - `POST /api/auth/signup` → `{ id, role, name, email, companyId?, seekerId? }`
    - If role is `seeker`, a `JobSeeker` entry is created and linked via `seekerId`.
  - `POST /api/auth/login` → same shape; returns `null` if invalid.
- Frontend:
  - Zustand `auth` store persists the session in `localStorage`.
  - Header shows Log in / Sign up or a greeting with Log out.
  - Candidate Apply uses `seekerId` from the session; prompts login if absent.

## Environment & AI Configuration

- Set `OPENAI_API_KEY` in the backend environment to enable real OpenAI calls.
- Without a key, endpoints return realistic mock responses with small delays (5s for JD/critique; ~3s for suggestions).
- Model name defaults to `gpt-4o-mini` (overridable in `app/app_key.py` if provided).

## Frontend Usage Guide

- Home: Counters show number of companies, jobs, job seekers, and applications in last 30 days. Company chips highlight adoption.
- Candidate:
  - Build or refine profile in the wizard (with AI suggestions panel).
  - Browse companies and open jobs; apply with one click (eligibility enforced).
  - Resume Upload & Quality: upload a .txt resume to get a quality score, suggestions, and recommended jobs based on inferred skills.
- Recruiter:
  - Live Job Post preview and AI JD generator.
  - Post a Job: Fill Title/Location, generate a JD via AI, auto-extract tags, and post.
  - Simple “Hiring Activity” sparkline for a professional dashboard feel.

## Development Workflow

1) Run backend (FastAPI) with optional `OPENAI_API_KEY`.
2) Run frontend (Vite). Proxy handles `/api` to backend.
3) Iterate on features; mock data enables full demo without external systems.

## Deployment Notes

- Frontend: Netlify/Vercel; ensure redirects for SPA and proxy (see `netlify.toml`).
- Backend: Render/Fly/Railway; enable CORS for frontend origin and set `OPENAI_API_KEY` secret.

## Testing & Smoke Checks

- Verify Home counters load without errors.
- Candidate: Save profile, fetch AI suggestions, critique results, apply to a job updates counter.
- Recruiter: Post a job, see it in job list, fetch best-fit candidates.

## Troubleshooting

- CORS errors: confirm backend runs on `127.0.0.1:8000` and Vite proxy is active.
- AI timeouts: if no key is set, expect mocked delays; set `OPENAI_API_KEY` for real responses.
- Missing data: backend stores are in-memory; restart resets to seeds.

## Glossary

- ATS: Applicant Tracking System
- JD: Job Description
- Mock: Simulated data/behavior to avoid external dependencies during development

## UX Rationale & Design Principles

- Clarity first: Minimal chrome, clear hierarchy, and consistent spacing to reduce cognitive load.
- Progressive disclosure: Wizards and collapsible sections reveal complexity only when needed.
- Instant feedback: Loading states, toast notifications, optimistic updates (e.g., Apply) keep interactions snappy.
- Consistency: Shared UI primitives (`Button`, `Card`, `Input`, `Section`) ensure uniform behavior and styling.
- Accessibility: Semantic headings, labels, and contrast-aware color choices for readability.

## Architecture Diagrams

```mermaid
flowchart LR
  subgraph Frontend [Vite React TS]
    A[Pages: Home/Candidate/Recruiter]
    B[Features: Candidate/Recruiter]
    C[UI Components]
    S[Zustand Stores]
    A --> B --> C
    A --> S
  end

  subgraph Backend [FastAPI]
    D[(In-memory Data)]
    E[/AI Endpoints/]
    F[/Jobs/Companies/Seekers/]
  end

  A <-->/api via proxy/ F
  B <-->/api via proxy/ E
  E -->|OpenAI| G[(OPENAI_API_KEY)]
  E -->|Mock fallback| D
```

### Candidate Profile Suggestion Sequence

```mermaid
sequenceDiagram
  participant UI as ProfileWizard (UI)
  participant FE as Frontend API
  participant BE as FastAPI
  participant AI as OpenAI (optional)

  UI->>FE: profileSuggestions(payload)
  FE->>BE: POST /api/ai/profile_suggestions
  alt OPENAI_API_KEY set
    BE->>AI: chat.completions(payload)
    AI-->>BE: suggestions + score
  else
    BE->>BE: _suggestions_mock
  end
  BE-->>FE: { suggestions, score }
  FE-->>UI: Render tips + score
```

## Performance & Scaling Notes

- Fast renders: Co-locate state in pages/features, memoize derived data (`useMemo`) and avoid unnecessary re-renders.
- Perceived speed: Optimistic updates (apply button), animated stat counters, and skeleton/loading placeholders.
- Backend scalability: Replace in-memory data with a database (Postgres), add pagination to `/api/jobs`, `/api/companies`, and `/api/job_seekers`.
- Caching: Introduce HTTP caching headers for static lists and client-side SWR-style caching for repeated fetches.
- Concurrency: For AI endpoints, add request idempotency and server-side rate limiting.

## Security & Privacy Considerations

- Secrets: `OPENAI_API_KEY` read from environment; never committed to source control.
- PII handling: Avoid storing sensitive candidate data in logs. If persisted later, encrypt at rest and restrict access.
- CORS: Explicit origins in backend; lock down for production.
- Abuse prevention: Add basic rate limiting and input validation on write endpoints (create job, apply).
- Data isolation: When moving beyond mock, tenant-by-tenant scoping for recruiter data.

## Roadmap: Next Ideas to Push Workflow Further

- Job detail modal and company profile pages with richer content and media.
- Candidate profile page with resume preview, AI “match fit” explanation, and exportable PDF.
- Recruiter analytics: conversion metrics per stage, time-to-hire, applicants over time.
- Saved jobs, bookmarks, and application history; email/web push notifications.
- Company logos & asset pipeline; media CDN and responsive images.
- Pagination, sorting, and advanced filtering for large job and candidate datasets.
- Admin tools to seed and manage demo datasets from the UI.
- AI enhancements:
  - Interview question generator tailored to job and candidate profile.
  - JD improver and tone/style variants (concise, friendly, technical).
  - Semantic search across candidates and jobs using embeddings.
- Persistence upgrade: swap in Postgres + SQLAlchemy, introduce migrations, and seed scripts.

## Reporting Guidance (for a long-form write-up)

- Executive summary: What TechBuild is and who it serves.
- Architecture overview: Tech choices, data flow, and integration points.
- Feature deep-dives: Candidate wizard, AI assistance, Recruiter tools, matching logic.
- API reference snapshots: Key endpoints with sample requests/responses.
- Screenshots: Follow the checklist to illustrate end-to-end flows.
- Deployment plan: Frontend + Backend hosting and environment configuration.
- Future roadmap: Outline the Next Ideas and their potential impact.
