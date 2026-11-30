# Resume claims vs implementation

Use this before interviews and on your resume. **Implemented** = demonstrable in this repo with honest labels for external data.

| Claim | Verdict | Evidence |
|-------|---------|----------|
| Node.js + Express REST API | **Yes** | `backend/src`, 20+ routes |
| MongoDB + PostgreSQL | **Yes** | Atlas + Neon; Mongoose + Prisma |
| JWT auth + bcrypt | **Yes** | `authService`, `middleware/auth.ts` |
| 10 advisory features / modules | **Yes** | See root README feature table |
| OpenWeatherMap integration | **Yes** | `openWeatherProvider.ts`; forecast numbers |
| IMD integration | **Partial** | Metadata only unless IMD keys configured; numbers from OWM |
| ISRO Bhuvan | **Partial** | `static-reference` regional hints, not live WMS |
| eNAM / APMC market data | **Partial** | Agmarknet live via data.gov.in; eNAM is labelled static meta |
| Pest detection (vision ML) | **Yes** | Gemini vision + Zod; `modelReportedConfidence` |
| LLM crop advisory | **Yes** | Groq primary, Gemini fallback; en/hi/pa prompts |
| Multilingual UI | **Yes** | i18n service + LLM language param |
| Voice input | **Partial** | Browser Web Speech API; needs HTTPS/localhost |
| Offline-first | **No** | Requires API; no service worker / offline DB |
| React frontend | **No** | Vite + vanilla TS class renderer |
| Python ML microservice | **No** | Scoring in TS; vision via Gemini API |
| AWS/Azure deployed CI/CD | **Not in repo** | You can deploy; no pipeline committed |
| Yield prediction ML model | **Partial** | Heuristic revenue estimate from DB crop params, not trained ML |
| Docker production stack | **Partial** | `docker-compose` optional local Mongo only |

**Strong one-liner for resume (accurate):**  
Built KrishiMitra’s Express + TypeScript backend with MongoDB Atlas and Neon PostgreSQL, REST APIs for 10 farmer advisory modules, integrating OpenWeatherMap, data.gov.in Agmarknet, Groq/Gemini, with labelled fallbacks for IMD/Bhuvan/eNAM.