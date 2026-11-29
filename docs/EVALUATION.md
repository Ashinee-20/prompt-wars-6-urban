# Evaluation matrix

| Criterion | Evidence in this repository |
|---|---|
| Code quality | Typed modules, separated deterministic/generative layers, shared schemas, clear naming, architecture record |
| Security | Server-only ADC, CSP, rate limiting, body cap, Zod validation, no persistence, threat model |
| Efficiency | 15-minute coordinate cache, one model call per plan, bounded 2,200-token output, compact production container |
| Testing | Boundary-driven unit tests and schema rejection tests; `npm run check` quality gate |
| Accessibility | Semantic form/landmarks, fieldsets, live regions, focus management, color + text states, reduced motion |
| Alignment | Live smog context, low-emission routines, indoor-air source control, community action, direct-impact explanations |

## Suggested human test scenarios

1. **Delhi family:** children + asthma, solo car, free budget, AQI above 150. Expect stricter exposure advice and zero-cost swaps.
2. **Healthy cyclist:** no vulnerable member, walk/cycle commute, good AQI. Expect the lower-emission behaviour to be preserved rather than replaced.
3. **Older adult at home:** senior, remote, apartment. Expect ventilation timing, cooking source control and minimal unnecessary outdoor exposure.
4. **Provider outage:** remove Google credentials. Expect a complete plan labelled “Safety fallback active.”
5. **Keyboard-only:** tab from skip link through planner, run search, select options, generate, and verify focus moves to results.
