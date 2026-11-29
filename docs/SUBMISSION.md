# Submission helper

## Final links

- Public GitHub repository: https://github.com/Ashinee-20/prompt-wars-6-urban
- Deployed application: https://saans-saathi-61704205818.us-central1.run.app
- Demo video: add your unlisted YouTube or public Google Drive URL after recording
- LinkedIn post: add the published post URL after posting

## Deployed-version changes (under 1,024 characters)

Built Saans Saathi, a production-ready GenAI clean-air assistant rather than a generic chatbot. Added live city-level US AQI, PM2.5/PM10 and hourly forecasts; vulnerable-household risk thresholds; personalised morning/afternoon/evening routines; indoor source-control hacks; commute and community alternatives; and transparent direct-impact/CO2e explanations. Added Gemini structured output on Vertex AI, a safe deterministic fallback, validation, rate limits, security headers, privacy-by-design, responsive WCAG-minded UI, automated tests, Cloud Run containerisation and complete architecture/security documentation.

## GenAI services used (under 1,024 characters)

Google Gemini 2.5 Flash through Vertex AI (Gemini Enterprise Agent Platform), integrated server-side with Google's official @google/genai SDK. Gemini converts live air-quality readings plus consented household context (city, vulnerable members, commute, home, outdoor time and budget) into a structured daily plan covering exposure reduction, indoor-air source control, sustainable alternatives and one community action. JSON schema-constrained output improves reliability. Deterministic code owns AQI bands and impact math, and a conservative fallback handles model outages. Cloud Run uses Application Default Credentials, so no key reaches the browser or repository.

## 90-second demo flow

1. Open on the hero and point out that this is action beyond an AQI number.
2. Show current AQI, PM₂.₅/PM₁₀ and the hourly shape.
3. Search a city; select children/asthma, solo car, apartment and free budget.
4. Generate the plan and show how each choice has a direct impact plus an expandable explanation.
5. Show the transparent weekly CO₂e assumption and community multiplier.
6. Close with privacy, safety fallback, tests and server-side Vertex AI.

## LinkedIn post draft

Severe winter smog gives families a number—but rarely a practical next step. For PromptWars Challenge 6, I built **Saans Saathi**, a GenAI-powered assistant that turns live local air quality into a safer, lower-emission day.

It adapts to children, older adults, health conditions, commute, home and budget. Every suggestion explains its direct impact, from timing ventilation and reducing cooking smoke to combining trips and coordinating cleaner community routines.

The stack: React + TypeScript, Node/Express, Google Gemini on Vertex AI, Open-Meteo/CAMS data and Google Cloud Run. I also added schema-constrained AI output, a deterministic safety fallback, privacy-by-design, rate limiting, accessibility and automated tests.

The biggest lesson: responsible GenAI works best when deterministic code owns measurements and safety boundaries, while the model handles contextual reasoning and clear communication.

#BuildWithAI #GoogleCloud #Gemini #PromptWars #ClimateTech #AirQuality #GenAI
