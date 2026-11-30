# KrishiMitra — Smart Crop Advisory (SIH 2025)

Crop advisory platform for Indian farmers: weather, soil, crop scoring, mandi prices, pest image analysis, LLM advisory, calendar, and government schemes. **Frontend:** Vite + TypeScript (class-based UI, no React). **Backend:** Express + TypeScript, **MongoDB Atlas** (profiles, detections, chat), **Neon PostgreSQL** (reference data, market cache).

## Architecture

```mermaid
flowchart TB
  subgraph client["Browser (Vite)"]
    UI[KrishiMitraApp]
    SVC[services/* → fetch API]
    UI --> SVC
  end

  subgraph api["Express API :3001"]
    R[routes / controllers]
    V[Zod validators]
    R --> V
  end

  subgraph data["Data stores"]
    M[(MongoDB Atlas)]
    P[(Neon PostgreSQL)]
  end

  subgraph external["External (server-side keys)"]
    OWM[OpenWeatherMap]
    DG[data.gov.in Agmarknet]
    GROQ[Groq LLM]
    GEM[Gemini vision + text]
    IMD[IMD meta optional]
  end

  SVC -->|JWT + REST| R
  R --> M
  R --> P
  R --> OWM
  R --> DG
  R --> GROQ
  R --> GEM
  R --> IMD
```

Bhuvan (soil hints) and eNAM metadata are **labelled static-reference** adapters — not live REST integrations. Details below.

## Ten advisory features → API endpoints

| # | Feature | Endpoints | Auth |
|---|---------|-----------|------|
| 1 | **Farmer auth & accounts** | `POST /api/auth/register`, `POST /api/auth/login`, `DELETE /api/auth/account` | JWT on delete |
| 2 | **Farmer profile** | `GET /api/profile`, `PUT /api/profile` | JWT |
| 3 | **Weather forecast** | `GET /api/weather/forecast?lat&lng` | — |
| 4 | **Weather alerts & irrigation** | `GET /api/weather/alerts?lat&lng` | — |
| 5 | **Soil health & fertilizer** | `POST /api/soil/analyze`, `POST /api/soil/fertilizer`, `GET /api/soil/location?lat&lng&state` | — |
| 6 | **Crop recommendation** | `POST /api/crops/recommend` | — |
| 7 | **Market intelligence** | `GET /api/market/prices`, `GET /api/market/trends`, `GET /api/market/alerts` | — |
| 8 | **Pest / disease detection** | `POST /api/pest/detect` (multipart `image`), `GET /api/pest/history` | JWT |
| 9 | **AI crop advisory (multilingual)** | `POST /api/advisory/chat` | JWT |
| 10 | **Calendar & government schemes** | `GET /api/calendar?crop&season`, `GET /api/schemes` | — |

**Ops:** `GET /health` (liveness), `GET /api/health` (Mongo + Postgres readiness).

Full contract: [`docs/openapi.yaml`](docs/openapi.yaml) (import into Postman: **Import → OpenAPI**).

## External data sources: live vs fallback

| Source | Role | Status in this repo |
|--------|------|---------------------|
| **OpenWeatherMap** | Current + 7-day forecast; alert heuristics | **Live** when `OPENWEATHER_API_KEY` is set |
| **IMD** | Supplementary `meta.imd` only; does not replace OWM numbers | **Meta / optional** — needs IMD registration + keys |
| **ISRO Bhuvan** | Regional soil/land hints | **`static-reference`** via seeded `SoilRegionalRef` (no WMS at runtime) |
| **data.gov.in / Agmarknet** | Mandi modal prices + Postgres cache | **Live** when `DATA_GOV_IN_API_KEY` is set; else labelled **cached-only** or error |
| **eNAM** | National market narrative | **`static-reference`** meta in responses (`providers/enamProvider.ts`) |
| **APMC** | Covered via Agmarknet commodity/market fields | **Indirect** (Agmarknet rows), not a separate API |
| **Groq** | Primary LLM for advisory | **Live** when `GROQ_API_KEY` is set |
| **Google Gemini** | Vision (pest) + LLM fallback | **Live** when `GEMINI_API_KEY` is set |

API responses include `meta.provider`, `source`, or `cachedOnly` where applicable — no silent random mocks on upstream failure (errors or labelled cache).

## Project structure

```
KrishiMitra-main/
  src/                 # Vite frontend (KrishiMitraApp, services)
  backend/             # Express API, Prisma, Mongoose
  docs/                # OpenAPI, interview notes, screenshot placeholders
  docker-compose.yml   # Optional local Mongo (Atlas preferred)
```

## Clean clone setup

**Prerequisites:** Node.js 20+, npm, Neon + MongoDB Atlas accounts (no local DB required).

### 1. Backend

```bash
cd backend
cp .env.example .env    # Windows: copy .env.example .env
```

Fill `backend/.env`:

- `DATABASE_URL` / `DIRECT_URL` (Neon pooled + direct)
- `MONGODB_URI` (Atlas SRV URL, database `krishimitra`)
- `JWT_SECRET` (min 8 chars)
- `CORS_ORIGIN=http://localhost:5173`
- `OPENWEATHER_API_KEY`, `DATA_GOV_IN_API_KEY` (optional but recommended)
- `GROQ_API_KEY`, `GEMINI_API_KEY` (pest + advisory)

```bash
npm install
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed
npm run dev
```

Expect: `MongoDB connected` and `KrishiMitra API listening on http://localhost:3001`.

Verify:

```bash
curl http://localhost:3001/api/health
```

### 2. Frontend

```bash
cd ..   # repo root
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`. Default `VITE_API_URL` is `http://localhost:3001`.

### 3. Tests & production build

```bash
cd backend && npm test && npm run build
cd .. && npm run build
```

Optional auth E2E (needs reachable DBs): `INTEGRATION_TEST=true npm test` in `backend/`.

More detail: [`backend/README.md`](backend/README.md).

## Screenshots (add before demo / README publish)

Place PNGs under `docs/screenshots/` and embed here when ready:

| File | Screen |
|------|--------|
| `docs/screenshots/01-dashboard.png` | Dashboard — weather, recommendations |
| `docs/screenshots/02-crop-recommend.png` | Crop recommendation scores |
| `docs/screenshots/03-market.png` | Mandi prices & trends |
| `docs/screenshots/04-soil.png` | Soil analysis |
| `docs/screenshots/05-pest-detect.png` | Pest detection result |
| `docs/screenshots/06-advisory.png` | AI advisory chat |
| `docs/screenshots/07-schemes-calendar.png` | Schemes + calendar |

Until images exist:

<!-- ![Dashboard](docs/screenshots/01-dashboard.png) -->

## Documentation

- [`docs/INTERVIEW_NOTES.md`](docs/INTERVIEW_NOTES.md) — module-by-module flows and trade-offs
- [`docs/RESUME_VS_IMPLEMENTATION.md`](docs/RESUME_VS_IMPLEMENTATION.md) — honest resume claims
- [`docs/openapi.yaml`](docs/openapi.yaml) — REST contract
- [`AGENTS.MD`](AGENTS.MD) — contributor constraints

## License

MIT (hackathon / educational use).