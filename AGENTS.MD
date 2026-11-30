PROJECT: KrishiMitra, a crop advisory platform for Indian farmers (Smart India Hackathon 2025).

CURRENT STATE: Vite + TypeScript frontend (KrishiMitraApp) calls backend Express API at
backend/ (MongoDB + Neon PostgreSQL). JWT auth, profile, weather, soil, crops, market,
pest detection (Gemini vision), AI advisory (Groq with Gemini fallback), crop calendar,
and government schemes are implemented as REST endpoints under /api. Frontend services
use the API only; AI and vision keys stay in backend/.env.

GOAL: Add a real backend so the following statement is TRUE and demonstrable:
"Built the backend (Node.js, Express.js, MongoDB, PostgreSQL) with REST APIs powering
10 advisory features across crop, weather, soil and market-intelligence modules,
integrating 5 external data sources (IMD, OpenWeatherMap, ISRO Bhuvan, eNAM, APMC)."

STACK DECISIONS (do not change without asking):
- backend/ folder: Node.js + Express + TypeScript
- MongoDB (Mongoose): farmer profiles, detection history, advisory chat history
- PostgreSQL (Prisma): crop reference data, soil reference data, cached market prices
- Auth: bcrypt password hashing + JWT; validation with Zod
- Keep the existing frontend; do not rewrite it into React

HARD RULES:
1. Never fabricate an integration. For each external source, only integrate if a documented
   public API exists. If not, build a provider adapter with a clearly labelled static
   fallback (response field source: "static-reference") and TELL ME which ones are fallbacks.
2. No API keys in code or in the frontend. Keys live in backend/.env; provide .env.example.
3. No silent fallbacks to random mock data. If an upstream fails, return a clear error or a
   labelled cached value.
4. Write small, readable code with comments explaining WHY. I must be able to explain every
   file in an interview. After each task, give me a short summary of what was built and why.
5. Do not touch git history. Make small logical changes I can commit one by one.
6. Add basic tests for every endpoint (Vitest + Supertest).

DATABASE UPDATE: PostgreSQL is hosted on Neon, MongoDB on Atlas. No local database
containers are needed. Prisma uses DATABASE_URL (pooled) at runtime and DIRECT_URL
(direct) for migrations. Update .env.example with both, with placeholders only. Remove
the Postgres service from docker-compose (keep it optional for local dev). Add a
connect_timeout and retry on first connection to handle Neon cold starts. Document
Neon and Atlas setup and the migrate deploy command in the README.