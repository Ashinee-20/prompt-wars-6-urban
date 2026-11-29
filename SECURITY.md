# Security policy

## Reporting

Please report a vulnerability privately to the repository owner instead of opening a public issue. Do not include credentials, personal health information or exploit payloads in an issue.

## Threat model and controls

| Risk | Control |
|---|---|
| Prompt injection through profile fields | Short validated fields, enumerated context, no agent tools or arbitrary URLs |
| Unexpected model shape | Gemini JSON response schema and server-owned fallback |
| API abuse / cost exhaustion | Global and stricter plan-generation rate limits |
| Credential disclosure | ADC/server-only environment variables; secret patterns ignored by Git |
| Oversized or malformed payload | 32 KB body limit and Zod validation |
| Cross-site injection | React output escaping, Helmet CSP and no `dangerouslySetInnerHTML` |
| Sensitive profile retention | No database, cookies, analytics or server-side profile storage |
| Harmful health guidance | Constrained prompt, conservative fallback, emergency disclaimer |

Before production use, add managed monitoring, Cloud Armor where appropriate, dependency scanning and an independent medical/public-health content review.
