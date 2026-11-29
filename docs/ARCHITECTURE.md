# Architecture and decision record

## Design goal

Convert a fluctuating outdoor hazard into a safe, explainable plan without letting a language model control measurements, risk bands or impact calculations.

## Hybrid decision system

- **Deterministic layer:** validation, AQI thresholds, sensitive-member detection, forecast sorting, CO₂e assumptions and emergency boundaries.
- **Generative layer:** phrasing and selection of context-fitting actions within a strict response schema.
- **Resilience layer:** cached provider calls and a conservative local plan if model credentials, quota or networking fail.

This separation makes outputs more testable and limits hallucination risk. Gemini is not asked to invent AQI, pollutant values or quantitative health outcomes.

## Data flow

1. Browser sends coordinates to `GET /api/air-quality`.
2. Server obtains current and hourly US AQI/particulate data, cached for 15 minutes per rounded coordinate.
3. Browser sends the selected profile and the server-returned air object to `POST /api/plan`.
4. Zod rejects untrusted or out-of-range data.
5. The server recomputes derived context and requests schema-constrained Gemini output.
6. The response combines the plan with a deterministic impact estimate.

## Deliberate non-features

- No account/database: reduces privacy and security risk for a hackathon prototype.
- No client-side AI SDK: prevents credential leakage.
- No autonomous actions: neighbourhood reporting and medical actions require human judgment.
- No claims of medical-grade indoor air measurement.
