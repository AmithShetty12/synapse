# Synapse

**Research Paper Management & Citation Graph Explorer**

Synapse is a research workspace: save the papers you care about, organize them into
collections with tags and notes, and — the part that makes it more than a bookmarking
app — explore how those papers actually connect through citations on an interactive
graph. Click a paper in the graph to pull in the papers it cites or the papers that
cite it, even ones you haven't saved yet. A Gemini-powered AI layer generates
summaries, explains why two papers are connected, compares papers side by side, and
labels clusters in the graph.

## Table of contents

- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Running the app](#running-the-app)
- [How the app behaves with no keys configured](#how-the-app-behaves-with-no-keys-configured)
- [API overview](#api-overview)
- [Design notes](#design-notes)

## Tech stack

**Frontend** — React 18 + Vite (JavaScript), React Router v6, Tailwind CSS v4,
TanStack Query for all server data, Zustand for auth/UI state, `react-force-graph-2d`
for the citation graph, `react-hook-form` + `zod` for forms, `react-hot-toast` for
notifications, `lucide-react` for icons.

**Backend** — Node.js + Express, Mongoose (MongoDB), `jsonwebtoken` + `bcryptjs` for
auth with the JWT delivered via an httpOnly cookie, `cookie-parser`, `cors`,
`multer` (memory storage) streaming PDFs to Cloudinary, `@google/genai` for Gemini,
`express-rate-limit`, `helmet`, `morgan`, `dotenv`, `zod` for request validation.

**Database** — MongoDB (Atlas, local, or — for zero-config local dev — an automatic
in-memory fallback; see [Environment variables](#environment-variables)).

**External APIs** — Semantic Scholar Graph API (paper metadata + citation graph),
Google Gemini API (AI analysis), Cloudinary (PDF storage).

## Project structure

```
synapse/
├── server/                     Express API
│   ├── src/
│   │   ├── config/             env loading, MongoDB connection
│   │   ├── models/              User, Paper, UserPaper, Citation, Collection
│   │   ├── controllers/        route handlers, grouped by resource
│   │   ├── routes/             Express routers, grouped by resource
│   │   ├── middleware/         auth, validation, error handling
│   │   ├── services/           semanticScholarService, geminiService, cloudinaryService
│   │   ├── utils/               ApiError, asyncHandler, JWT cookie helpers
│   │   ├── app.js              Express app wiring (helmet/cors/morgan/routes)
│   │   └── index.js            entry point — connects to Mongo, starts the server
│   ├── .env / .env.example
│   └── package.json
├── client/                      Vite + React SPA
│   ├── src/
│   │   ├── api/                 thin axios wrappers per resource
│   │   ├── hooks/               React Query hooks per resource
│   │   ├── store/               Zustand stores (auth, UI/theme)
│   │   ├── components/
│   │   │   ├── ui/               Button, Input, Card, Modal, Tag, EmptyState, etc.
│   │   │   ├── layout/           Sidebar, Topbar, AppLayout, ProtectedRoute
│   │   │   ├── papers/           PaperCard, AddPaperModal
│   │   │   └── graph/            GraphCanvas, GraphSidePanel, GraphFilterBar
│   │   ├── pages/                one file per route (see below)
│   │   ├── lib/                  axios instance, React Query client
│   │   ├── App.jsx               router
│   │   ├── main.jsx              providers (React Query, Router, Toaster)
│   │   └── index.css             design tokens (Tailwind v4 `@theme`)
│   ├── .env / .env.example
│   └── package.json
└── package.json                 root convenience script (`npm run dev`)
```

## Getting started

Requires Node.js 18+ (built and tested on Node 24) and npm.

```bash
git clone <this-repo>
cd synapse
npm run install:all      # installs server + client dependencies
```

Then see [Environment variables](#environment-variables) below, and
[Running the app](#running-the-app) to start it.

## Environment variables

Every credential is read from `process.env` — none are ever hardcoded. Copy the
`.env.example` file in each of `server/` and `client/` to `.env` and fill in what you
have. **The app runs end-to-end with every value blank** — see the next section for
exactly what that looks like.

### `server/.env`

| Variable | What it's for | Where to get it |
|---|---|---|
| `PORT` | Port the API listens on | — (defaults to `5000`) |
| `CLIENT_URL` | Frontend origin, used for CORS + cookie settings | — (defaults to `http://localhost:5173`) |
| `MONGODB_URI` | MongoDB connection string | [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (free tier) or a local `mongod` |
| `JWT_SECRET` | Signs the auth cookie | any long random string, e.g. `openssl rand -hex 32` |
| `JWT_EXPIRES_IN` | Session lifetime | — (defaults to `7d`) |
| `GEMINI_API_KEY` | Enables all `/api/ai/*` routes | [Google AI Studio](https://aistudio.google.com/app/apikey) |
| `GEMINI_MODEL` | Which Gemini model to call | — (defaults to a current free-tier Flash model; see note below) |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Enables PDF upload | the "API Environment variable" box on your [Cloudinary dashboard](https://cloudinary.com/console) |
| `SEMANTIC_SCHOLAR_API_KEY` | Raises Semantic Scholar's rate limit | optional — [request one here](https://www.semanticscholar.org/product/api); the app works without it at lower volume |

**`GEMINI_MODEL` note:** Google renames and retires free-tier model IDs every few
months. If the configured model starts returning 404s, check
[ai.google.dev](https://ai.google.dev/gemini-api/docs/models) for the current
free-tier Flash model and update this one value — nothing else needs to change.

### `client/.env`

| Variable | What it's for |
|---|---|
| `VITE_API_URL` | Base URL of the API the frontend talks to (defaults to `http://localhost:5000/api`) |

## Running the app

```bash
npm run dev
```

This runs the server (`http://localhost:5000`) and client (`http://localhost:5173`)
concurrently from the repo root. Or run them separately:

```bash
npm run dev --prefix server
npm run dev --prefix client
```

Open `http://localhost:5173`, register an account, and go.

## How the app behaves with no keys configured

Every credential in `server/.env` can be left blank and the app still boots and is
fully navigable:

- **`MONGODB_URI` blank** — the server automatically starts a temporary in-memory
  MongoDB (via `mongodb-memory-server`) so you can register, log in, and use every
  feature immediately. Data does **not** survive a server restart in this mode; set a
  real `MONGODB_URI` for anything you want to keep.
- **`JWT_SECRET` blank** — a random secret is generated for that process only, with a
  console warning. Sessions won't survive a restart, but auth otherwise works
  normally.
- **`GEMINI_API_KEY` blank** — every `/api/ai/*` endpoint returns a clear error
  ("AI analysis isn't configured yet — add `GEMINI_API_KEY` to `server/.env` and
  restart the server"), which the UI renders inline instead of crashing. Rate-limit
  responses (HTTP 429) from Gemini are caught specifically and shown as "Rate limit
  reached, try again in a minute."
- **Cloudinary keys blank** — PDF upload returns the equivalent friendly error instead
  of crashing; every other feature (including AI analysis from the abstract) keeps
  working.
- **`SEMANTIC_SCHOLAR_API_KEY` blank** — paper lookup/expand still works, just at a
  lower shared rate limit; 429s are caught and shown as "wait a moment and try again."

In short: only the specific action that needs a missing credential is unavailable,
and it fails with an in-UI message telling you exactly which env var to set — never a
stack trace, never a crashed server.

## API overview

All routes are prefixed `/api`. Everything except `/auth/register` and `/auth/login`
requires the httpOnly session cookie set on login.

- **Auth** — `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`
- **Papers** — `GET /papers`, `POST /papers/lookup`, `POST /papers`, `GET /papers/:id`,
  `PUT /papers/:id`, `DELETE /papers/:id`, `POST /papers/:id/pdf`,
  `DELETE /papers/:id/pdf`, `GET /papers/:id/expand`
- **Graph** — `GET /graph/:paperId?depth=1`, `GET /graph/collection/:collectionId`
- **Collections** — `GET /collections`, `POST /collections`, `GET /collections/:id`,
  `PUT /collections/:id`, `DELETE /collections/:id`, `POST /collections/:id/papers`,
  `DELETE /collections/:id/papers/:paperId`
- **AI** — `POST /ai/summarize/:paperId`, `POST /ai/explain-connection`,
  `POST /ai/compare`, `POST /ai/cluster-label`, `POST /ai/suggest-tags/:paperId`
- **Users** — `PUT /users/me`, `PUT /users/me/password`, `POST /users/me/avatar`,
  `DELETE /users/me/avatar`

`Paper` is a single, deduplicated cache shared by all users — the same paper looked up
by two different people is stored once. Each user's personal relationship to a paper
(tags, notes, saved PDF, collections) lives on a separate `UserPaper` document. A
paper only counts as "saved" for a user if a `UserPaper` exists for that pair —
otherwise it's a "stub" pulled in by the citation graph, computed at query time.

## Design notes

Synapse's visual language is built around *connections* — the way a citation links
one paper's thinking to another's — rather than a generic dashboard template:

- **Palette:** a deep blue-slate "night sky" ground (`#0d1120` dark / `#f5f6fb`
  light) with a violet "signal" accent (`#8b7dff`) for saved/primary state, a teal
  accent (`#35e0c9`) for citation edges, and a coral accent (`#ff85a6`) for
  AI-touched moments — so the graph itself carries two-color meaning instead of one
  lonely neon accent.
- **Type:** Space Grotesk (display, used sparingly for H1/H2 and the wordmark) +
  Inter (body/UI) + JetBrains Mono (DOIs, arXiv IDs, dates, counts).
- **Layout:** quiet, disciplined cards and forms — 1px hairline borders, a 10px
  radius, no heavy shadows — so all the visual energy is reserved for the one place
  Synapse is allowed to be loud: the graph.
- **Signature element:** the "synapse mark," a small node-and-synapse glyph
  (`components/ui/SynapseMark.jsx`) reused deliberately in exactly three places — the
  logo, the loading spinner (pulsing), and empty-state illustrations — rather than
  scattered around as decoration.
- **Dark mode** is the default (researchers live in it), toggled via a class on
  `<html>` and persisted in `localStorage`.

See the comment block at the top of `client/src/index.css` for the full token
rationale.
