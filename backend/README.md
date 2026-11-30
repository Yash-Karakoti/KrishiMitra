# KrishiMitra API

Express + TypeScript: JWT auth, MongoDB Atlas farmer profiles (Mongoose), Neon PostgreSQL (Prisma).

## Databases (Neon + Atlas)

Production uses **Neon PostgreSQL** and **MongoDB Atlas** only — no local DB containers required.

### Neon (PostgreSQL)

1. Create a project at [neon.tech](https://neon.tech).
2. Copy **pooled** connection string → `DATABASE_URL`.
3. Copy **direct** connection string → `DIRECT_URL` (migrations only).

### MongoDB Atlas

1. Sign in at [cloud.mongodb.com](https://cloud.mongodb.com) → **Create** → **Deployment** → choose **M0 FREE** (or M2+ for production).
2. **Provider / region**: pick one close to your API (e.g. AWS Mumbai `ap-south-1` if you deploy in India).
3. **Database access** → **Add new database user**:
   - Username + strong password (save these).
   - Built-in role: `Atlas admin` for a hackathon dev cluster, or `readWrite` on database `krishimitra` for tighter prod.
4. **Network access** → **Add IP address**:
   - Dev: **Allow access from anywhere** (`0.0.0.0/0`) so your laptop and future PaaS host can connect.
   - Tighter prod: add your host’s outbound IP only.
5. **Connect** → **Drivers** → Node.js → copy the SRV URI, e.g.  
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/krishimitra?retryWrites=true&w=majority`
6. URL-encode special characters in the password (`@` → `%40`, etc.).
7. Set in `backend/.env`:

```env
MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/krishimitra?retryWrites=true&w=majority
```

8. Verify from your machine:

```powershell
cd backend
npm run dev
```

You should see `MongoDB connected` in the console. Then:

```powershell
curl http://localhost:3001/api/health
```

Expect `"mongodb": "up"` when Atlas is reachable.

### Local env + migrations

```bash
cd backend
cp .env.example .env   # Windows: copy .env.example .env
npm install
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed
npm run dev
```

`connectPrismaWithRetry` and `connectMongo` retry on cold starts (Neon / Atlas).

Optional: `docker compose up -d` still runs **local MongoDB** only if you want an offline fallback — comment it out once Atlas is configured.

## API

| Endpoint | Description |
|----------|-------------|
| `GET /health` | Liveness (process up; no DB probe) |
| `GET /api/health` | Readiness — MongoDB + PostgreSQL status |
| `GET /api/weather/forecast?lat&lng` | OpenWeatherMap current + 7-day |
| `GET /api/weather/alerts?lat&lng` | Alerts + irrigation heuristics |
| `POST /api/soil/analyze` | Soil health score |
| `POST /api/soil/fertilizer` | Fertilizer plan (seeded product prices) |
| `GET /api/soil/location?lat&lng&state&district` | Regional land/soil hints |
| `POST /api/crops/recommend` | Weighted crop scoring from DB |
| `GET /api/market/prices` | Agmarknet via data.gov.in + cache |
| `GET /api/market/trends` | 7-day modal price change |
| `GET /api/market/alerts` | Trend + MSP alerts |
| Auth / profile | See previous auth table |

## Tests

```bash
npm test
INTEGRATION_TEST=true npm test   # auth E2E when DBs are reachable
```