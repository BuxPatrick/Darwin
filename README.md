# Darwin

[Open the live app](https://darwin-eight-alpha.vercel.app)

An education platform built with React, TypeScript, Flask, Firebase Authentication, Gemini, and PostgreSQL. Explore starter lessons, practice new concepts, save lessons for later, and get an explanation from an AI tutor that adapts to your level and interests.

![Darwin student dashboard with subjects, lesson recommendations, and learning progress](docs/screenshots/dashboard.png)

## What works

- Email/password signup, sign-in, sign-out, and password recovery through Firebase.
- Student dashboard, searchable subject catalog, and eight starter lessons across mathematics, physics, computer science, biology, chemistry, and humanities.
- Worked examples and practice questions with answer feedback. Completing a practice question correctly earns lesson progress.
- Saved lessons and progress persist in browser storage, separately for each signed-in account. These are local study records, not verified academic grades or cross-device records.
- Protected Gemini explanations that use the learner's level, preferred explanation style, interests, and recent conversation.
- Responsive learning workspace, starter questions, Markdown answers, and separate study threads within the current tab.
- Voice input with the browser's speech recognition, plus explicit read-aloud controls where supported. Voice transcripts use the same authenticated API as typed questions.
- Recoverable errors: the question stays in the composer so it can be retried. A transient provider failure receives at most one automatic retry.

Threads and tutor preferences are held in memory and disappear on reload. Saved lesson IDs, completed lesson IDs, and the most recently opened lesson are stored in this browser under the account's user ID. No conversation text is stored in browser storage or in the application database. Firebase retains sign-in state using its SDK. Questions, recent conversation, and the chosen learner profile are sent to Gemini when you ask for an explanation. Opening a lesson or preparing a tutor question does not make a model request. Browser speech recognition may use the browser vendor's speech service.

## Security and usage

The browser calls the same-origin Flask API using a Firebase ID token. Flask verifies the token's signature, issuer, audience, expiry, and subject before making any model request. The Gemini key and database URL are server environment variables; neither belongs in a `VITE_` variable. Public Firebase web configuration is separate from the private Gemini key.

Each upstream generation attempt reserves quota in a short PostgreSQL transaction before contacting Gemini. Defaults are **20 attempts per user per UTC day**, **5 per user per minute**, and **100 for the whole application per UTC day**. Retries consume another attempt. A shared advisory lock enforces limits across workers. If the quota database is unavailable, generation is disabled. These request limits are safeguards, not a provider billing cap: configure provider quotas and monitor billing separately.

Input sizes and allowed profile values are validated. Clients cannot select models or supply system roles. Output is rendered without raw HTML, script links are removed, upstream errors are sanitized, and responses have security headers. No provider credentials are included in prompts or logs.

Any credentials previously published in this repository's history must be revoked at the provider. Removing a tracked environment file does not remove its history. The current server key must never be committed.

## Local development

Use Node 24 and Python 3.12. Run commands from the repository root:

```powershell
npm ci
python -m venv .venv
.venv/Scripts/python -m pip install -r requirements-dev.txt
Copy-Item .env.example .env.local
```

Fill in `.env.local` with a Firebase project's web configuration, its server project ID, a private Gemini key, and a PostgreSQL connection string. Enable Firebase email/password authentication. Run `scripts/001_usage.sql` against the database using an administrator account, then use a separate runtime role with access to `darwin_usage` for `DATABASE_URL`.

Start Flask and Vite in separate terminals:

```powershell
.venv/Scripts/python -m flask --app api.index run --host 127.0.0.1 --port 5001
npm run dev
```

Visit `http://127.0.0.1:5174`. Vite proxies `/api` to Flask locally. Production uses the rewrites in `vercel.json`.

## Validation

```powershell
npm run typecheck
npm run build
npx playwright install chromium
npm run e2e
.venv/Scripts/python -m pytest -q
npm audit
.venv/Scripts/python -m pip_audit -r requirements.txt
```

Set `TEST_DATABASE_URL` to a dedicated PostgreSQL database whose name ends in `_test` to include the three real database tests. They truncate only the usage table in that test database and check concurrency, per-user limits, and burst limits. Without this variable they are skipped. Browser tests intercept Firebase and model HTTP responses; they never use a real Gemini key. They cover catalog search, subject navigation, saved lessons, earned practice progress, tutor context and history, voice input, safe rendering, layouts at 320/768/1024/1440 pixels, and automated WCAG checks with axe. Backend tests cover JWT validation, rejected requests, sanitized failures, quota reservations, and retry behavior.

## Vercel deployment

Import the repository with its root directory set to the repository root and the application preset set to **Other**. `vercel.json` builds the Vite client and serves Flask through `api/index.py`. Use Python 3.12 and Node 24. Set all variables from `.env.example` in the project's environment settings; mark `GEMINI_API_KEY` and `DATABASE_URL` sensitive. The Firebase web variables must be available during the frontend build, and server variables must be available to the Python function.

`GET /api/health` is a public liveness probe. `GET /api/session` and `POST /api/explain` require authentication. A successful health probe alone does not prove the provider or database is configured.

## Project layout

| Path                    | Purpose                                                                   |
| ----------------------- | ------------------------------------------------------------------------- |
| `frontend/src`          | React workspace, Firebase client auth, voice controls, Axios client       |
| `server`                | Flask API, JWT verification, request validation, quotas, Gemini transport |
| `api/index.py`          | Vercel Python function entrypoint                                         |
| `scripts/001_usage.sql` | Usage table schema                                                        |
| `tests`                 | Backend security and real PostgreSQL tests                                |
| `e2e`                   | Browser interaction, rendering safety, and responsive layout tests        |

`description.md` preserves the original project concept; this README describes the implemented version.
