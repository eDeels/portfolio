# Pre-launch security program

Applied to every product before launch, with evidence for each step and an independent review.

| Area | Examples from the projects |
|---|---|
| Transport & headers | HSTS, strict CSP, `frame-ancestors 'none'`, `nosniff`, Referrer and Permissions policies ([edeels](projects/edeels/edge-middleware.ts)) |
| Authentication | Passkeys (WebAuthn), `__Host-` HttpOnly SameSite=Strict cookies, session hashes only ([mohkam](projects/mohkam/passkey-accounts.js)) |
| Input handling | Same-origin enforcement, streamed body size limits, strict UTF-8 JSON ([maqdour](projects/maqdour/http-guard.ts)) |
| Integrity | Hash chains and SHA-256 fingerprints instead of decorative values ([flexipact](projects/flexipact/audit-hash.ts), [data-governance](projects/data-governance/integrity.ts)) |
| Privacy | No personal identifiers where not needed; PDPL-aligned privacy notices; rank-only reporting ([hadhiq](projects/hadhiq/ai-costs.server.ts)) |
| Secrets | Secrets live only in the hosting's encrypted settings; this repository is scanned with gitleaks before every publish |
| Operations | Fail-closed defaults, DNS migration with a rollback plan, backups before changes |
