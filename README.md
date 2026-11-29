# Saans Saathi — breathe easier, live lighter

Saans Saathi is a GenAI-powered urban air-quality assistant for families and communities facing severe winter smog. It combines live local pollution forecasts with household context to create a practical, low-emission daily routine—and explains the direct impact of every choice.

- **Live demo:** [saans-saathi-61704205818.us-central1.run.app](https://saans-saathi-61704205818.us-central1.run.app)
- **Public repository:** [github.com/Ashinee-20/prompt-wars-6-urban](https://github.com/Ashinee-20/prompt-wars-6-urban)

> **Challenge vertical:** Climate resilience, urban air pollution, family health and sustainable living.

## Why this is different

Most AQI apps stop at a number. Saans Saathi turns that number into action:

- **Hyperlocal context:** city search, current US AQI, PM₂.₅, PM₁₀ and a 12-hour outlook.
- **Household-aware decisions:** uses stricter thresholds when children, older adults, pregnancy, asthma or heart conditions are present.
- **Two-sided impact:** reduces both personal exposure and pollution at its source.
- **Explainable choices:** every recommendation includes “direct impact” and “why this works.”
- **Budget and lifestyle fit:** considers commute, home type, outdoor time and budget.
- **Community multiplier:** suggests one safe, cooperative neighbourhood action.
- **Resilient by design:** a conservative evidence-informed fallback keeps the app useful if Gemini is unavailable.

## How it works

1. The user selects a city and a minimal household profile.
2. The server fetches current/forecast air quality from Open-Meteo's CAMS-backed Air Quality API.
3. Deterministic code calculates the AQI risk band, vulnerable-household flag, cleanest forecast hours and transparent CO₂e estimate.
4. Gemini on Vertex AI receives only this bounded context and returns a typed daily plan using a JSON response schema.
5. The UI presents morning, afternoon, evening and community actions with impact explanations and a medical safety note.
6. If the model call fails or is not configured, the server returns a safe deterministic plan instead of failing.

```text
Browser → Express API → input validation → live AQI + deterministic risk logic
                                      └──→ Gemini / Vertex AI → structured plan
                                      └──→ safe fallback on failure
```

## GenAI service used

**Google Gemini (`gemini-2.5-flash`) through Vertex AI / Gemini Enterprise Agent Platform**, using the official `@google/genai` SDK. Gemini personalizes daily routines, indoor-air actions, sustainable transport alternatives and community steps. A strict JSON schema makes responses predictable; a safety-focused system prompt blocks hazardous hacks, false precision and medication advice. Credentials stay on the server and Cloud Run uses Application Default Credentials—no keys are shipped to the browser or committed.

## Run locally

Requirements: Node.js 22+ and Google Cloud Application Default Credentials, or a server-side Gemini API key.

```bash
npm install
copy .env.example .env
npm run dev
```

Open `http://localhost:5173`. Without model credentials, the app intentionally uses its safe fallback so the complete flow remains demonstrable.

### Vertex AI configuration

```env
GOOGLE_CLOUD_PROJECT=your-project-id
GOOGLE_CLOUD_LOCATION=us-central1
GOOGLE_GENAI_USE_ENTERPRISE=true
GEMINI_MODEL=gemini-2.5-flash
```

For local ADC: `gcloud auth application-default login`. For Cloud Run, grant the runtime service account **Vertex AI User**; do not create or commit a service-account key.

## Quality checks

```bash
npm run check
```

This runs strict TypeScript validation, unit tests and the production build. Tests cover AQI boundary logic, vulnerable-household detection, cleanest-hour selection, transparent/non-negative impact calculations, and malicious/impossible input rejection.

## Security and privacy

- Zod validates every plan payload, coordinates and enum value.
- Per-IP rate limits protect external data and model endpoints.
- Helmet adds CSP and other browser security headers.
- Request bodies are capped at 32 KB; user strings have strict maximum lengths.
- API/model credentials are server-only; `.env` and credential files are gitignored.
- No user account, tracking script, database or profile retention.
- Model failure degrades to safe local logic; detailed internal errors are not returned to users.

See [SECURITY.md](SECURITY.md) for reporting and threat-model notes.

## Accessibility

- Semantic headings, landmarks, fieldsets and labels.
- Keyboard-operable location search, controls and expandable explanations.
- Skip link, visible focus states and polite live-status updates.
- Text accompanies every color-coded AQI state.
- Responsive layouts down to 320 px, large touch targets and reduced-motion support.
- Results receive programmatic focus after generation.

## Assumptions and responsible-use boundaries

- AQI is a modelled outdoor forecast and can differ from a nearby physical sensor.
- Saans Saathi is educational guidance, not a diagnosis or substitute for local public-health instructions.
- CO₂e savings are directional estimates with assumptions shown beside the result; they are not a carbon audit.
- The assistant never recommends medication changes, ozone generators, indoor burning or unsupported “air-purifying plant” claims.
- Emergency symptoms always direct the user to urgent medical care.

## Deployment

Google Cloud Run source deployment uses the native Node.js buildpack. A hardened multi-stage [`deploy/Dockerfile`](deploy/Dockerfile) that runs as a non-root user is also included for reproducible container builds:

```bash
gcloud run deploy saans-saathi --source . --region asia-south1 --allow-unauthenticated \
  --set-env-vars GOOGLE_CLOUD_LOCATION=us-central1,GEMINI_MODEL=gemini-2.5-flash
```

Cloud Run supplies `GOOGLE_CLOUD_PROJECT` automatically in many environments; explicitly set it if needed. The image contains production dependencies only. Repository artifacts stay well below the 10 MB submission limit; `node_modules`, builds, coverage and secrets are excluded.

## Data attribution

Air-quality forecasts: [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api), based on CAMS European/global atmospheric composition forecasts. US AQI is used for the displayed banding.

## Repository guide

```text
src/                  React UI and accessible interaction design
server/               API, Gemini integration, AQI client and deterministic logic
server/*.test.ts      Unit and validation tests
docs/                 Architecture, evaluation and submission notes
.github/workflows/    Single-branch CI quality gate
deploy/Dockerfile     Reproducible non-root container image
```

Built for PromptWars Challenge 6 with Google Antigravity/Codex-assisted development.
