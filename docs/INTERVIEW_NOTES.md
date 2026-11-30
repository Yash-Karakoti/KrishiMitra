# KrishiMitra — interview notes (by module)

Read this with the codebase open. Paths are relative to the repo root unless noted.

---

## 1. Auth (`backend/src/routes/authRoutes.ts`, `services/authService.ts`)

**What it does:** Register farmers (Postgres `User`), hash password with bcrypt, issue JWT. Login returns token + user id. Delete account removes user and Mongo profile when authenticated.

**Data flow:**  
`POST /api/auth/register` → Zod validate → bcrypt hash → Prisma `User.create` → optional FarmerProfile in Mongo → JWT.

**Why:** Split stores — Postgres for credentials (relational, unique email), Mongo for rich farmer document (soil, location) that the advisory modules read often.

**Limitations:** No email verification, no refresh tokens, no OAuth.

**Next:** Refresh tokens, rate limit on login, account recovery.

---

## 2. Profile (`profileRoutes`, `profileService`, `FarmerProfile` model)

**What it does:** JWT-protected GET/PUT for name, location, farm size, language, optional embedded soil snapshot.

**Data flow:** Frontend stores JWT in `localStorage`; `AuthService` sends `Authorization: Bearer`. PUT merges into Mongo `FarmerProfile`; used as default context for advisory.

**Why:** Soil on profile avoids re-entry; advisory merges client context with profile server-side.

**Limitations:** No image storage for farm; soil is user-entered or from analyze API, not lab integration.

**Next:** Validate soil updates through analyze endpoint only; audit trail.

---

## 3. Weather (`weatherRoutes`, `weatherApiService`, `openWeatherProvider`, `imdProvider`)

**What it does:** Forecast and alerts from lat/lng. Numbers from **OpenWeatherMap** One Call / fallback endpoints. Irrigation and alert text from deterministic rules in `domain/weatherAdvisory.ts`.

**Data flow:** Client geolocation → `GET /api/weather/forecast` → OWM HTTP → JSON to UI. IMD adapter adds `meta.imd` (disabled/unavailable/active) — **does not override OWM temperatures**.

**Why:** IMD’s public API needs registration and server-bound keys; OWM is fast to demo. Rules engine is explainable in judging (thresholds, not black box).

**Limitations:** IMD not fully live without credentials; alerts are heuristics not official IMD bulletins.

**Next:** Cache forecasts by grid cell; wire IMD bulletins when keys exist.

---

## 4. Soil (`soilRoutes`, `soilApiService`, `domain/soilAnalysis`, `bhuvanProvider`)

**What it does:** `POST /analyze` scores health from NPK, pH, organic matter. `POST /fertilizer` picks products from **seeded** Prisma tables. `GET /location` returns regional hints.

**Data flow:** User soil JSON → `analyzeSoilHealth` → score + status. Location route joins lat/state to `SoilRegionalRef` seed data; Bhuvan adapter returns **`source: static-reference`**.

**Why:** No public Bhuvan point-query REST API for hackathon timeline; seeded agro-ecological hints are honest and labelled.

**Limitations:** Farmer must supply or save soil numbers; not satellite-derived.

**Next:** Optional soil test lab CSV import; Bhuvan WMS tile URL if partner provides access.

---

## 5. Crop recommendation (`cropRoutes`, `cropApiService`, `domain/cropScoring`, Prisma `CropReference`)

**What it does:** Weighted match of 26 seeded crops against soil, weather, farm size, season. Returns `scoreBreakdown`, sowing window from DB, `estimatedRevenue` heuristic.

**Data flow:** Frontend sends soil + weather snapshot from its own weather fetch → `POST /api/crops/recommend` → load crops from Postgres → score in TS → sorted list.

**Why:** Transparent scoring beats opaque “ML” for interviews; all weights in code/DB.

**Limitations:** Not a trained model; revenue is indicative using static yield/price assumptions in seed.

**Next:** Log recommendations per farmer; A/B weight tuning from historical outcomes.

---

## 6. Market (`marketRoutes`, `marketApiService`, `agmarknetProvider`, `enamProvider`)

**What it does:** Mandi prices from **data.gov.in** Agmarknet resource; upserts `MandiPriceCache`. Trends compare 7-day cache. Alerts on trend + MSP seed fields. eNAM returns static meta block only.

**Data flow:** `GET /api/market/prices` → fetch or cache → map rows to UI shape + `meta.provider`, `cachedOnly`. On missing API key, returns error or stale cache with label — not random data.

**Why:** Agmarknet is the documented open government API; eNAM full API isn’t integrated without partner access.

**Limitations:** API latency; commodity name matching imperfect; eNAM not live.

**Next:** Background cron to refresh cache; state-specific commodity normalization.

---

## 7. Pest detection (`pestRoutes`, `pestService`, `geminiVisionProvider`, `DetectionRecord`)

**What it does:** Multipart image → Gemini vision JSON → Zod `geminiDetectionJsonSchema` → persist in Mongo per `userId`. History list for farmer.

**Data flow:** `requireAuth` → multer 5MB → base64 to Gemini → parse JSON → store. Response uses **`modelReportedConfidence`** (not calibrated accuracy).

**Why:** No on-device CV model training in hackathon window; server-side key security; Zod prevents malformed LLM output.

**Limitations:** Confidence is model self-report; images not stored in DB (frontend uses object URL for session thumbs).

**Next:** Store thumbnail in GridFS/S3; human-in-the-loop feedback field.

---

## 8. AI advisory (`advisoryRoutes`, `advisoryService`, `advisoryLlmProvider`)

**What it does:** `POST /api/advisory/chat` merges profile + optional client context into prompt; **Groq** chat first, **Gemini** text on failure; saves `AdvisoryChat` in Mongo. System prompts for en/hi/pa.

**Data flow:** JWT → load FarmerProfile → append JSON context to user message → LLM → reply + `provider` field.

**Why:** Groq is fast/cheap for demos; Gemini fallback avoids single point of failure; multilingual in system prompt matches farmer language setting.

**Limitations:** No RAG over scheme PDFs; no streaming; context window limits.

**Next:** Retrieval over scheme/crop tables; SSE streaming; moderation layer.

---

## 9. Calendar (`calendarRoutes`, `calendarService`, Prisma `CropCalendarEntry`)

**What it does:** `GET /api/calendar?crop=wheat&season=rabi` returns seeded tasks (month-day, priority, type).

**Data flow:** Prisma query → frontend `CalendarService.toAgriculturalTasks` maps to UI due dates in current year.

**Why:** PostgreSQL fits reference data; same seed pipeline as crops/soil.

**Limitations:** Not personalized to farmer’s exact sowing date; generic regional calendar.

**Next:** Tie calendar to top recommended crop automatically; push notifications.

---

## 10. Government schemes (`schemeRoutes`, `schemeService`, Prisma `GovernmentScheme`)

**What it does:** `GET /api/schemes` lists seeded schemes (PM-Kisan, PMFBY, etc.) with eligibility bullets.

**Data flow:** Prisma read → frontend replaces old `mockFinancialSchemes`.

**Why:** Stable content for demos; easy to extend via seed without scraping govt sites.

**Limitations:** Not synced with live govt portals; no application workflow.

**Next:** Deep links to official portals; eligibility checker from profile (land size).

---

## Cross-cutting

| Topic | Choice |
|-------|--------|
| Validation | Zod on body/query; central `errorHandler` |
| Security | Helmet, CORS, rate limit, JWT, keys only in `backend/.env` |
| Health | `/health` liveness; `/api/health` DB readiness |
| Tests | Vitest + Supertest; integration auth gated by `INTEGRATION_TEST` |
| Frontend | Single `KrishiMitraApp` class — no React to match original SIH codebase |

---

## Files to open in a viva (5-minute map)

1. `backend/src/routes/index.ts` — all mounts  
2. `backend/src/providers/` — external honesty  
3. `backend/prisma/seed.ts` — reference data  
4. `src/services/*` — frontend API clients  
5. `docs/openapi.yaml` — contract