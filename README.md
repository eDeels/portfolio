<h1 align="center">WAMiDiX</h1>
<p align="center"><b>Governed · Secure · Shipped</b><br>Enterprise solutions architect · AI-augmented developer<br>Digital products for government and semi-government needs, from idea to production</p>
<p align="center"><a href="https://wamidix.com">wamidix.com</a> · <a href="HOW-I-BUILD.md">Method</a> · <a href="SECURITY-PROGRAM.md">Security</a> · <a href="PROTECTED.md">Patents</a></p>

<div dir="rtl">

**مهندس حلول مؤسسية · مطوّر معزَّز بالذكاء الاصطناعي.** منتجات رقمية من الفكرة إلى الإنتاج، بحوكمة وأمن مدمجين. أحدد المشكلة والقواعد والاختبارات، ووكلاء البرمجة يكتبون الكود، وأنا أراجع وأختبر وأنشر.

</div>

> Code here is **read-only excerpts** from private repositories. No secrets. Patent-pending systems are described without code.

**9** governed AI agents · **27**-step security checklist · **7** patent applications · **5** registered works · **4** live products

## Capability map

```mermaid
flowchart LR
  M((Method<br>rules · tests · agents)) --> G[Governance]
  M --> S[Security]
  M --> O[Offline-first]
  M --> A[AI operations]
  G --> FP[FlexiPact]
  G --> DG[Data governance]
  S --> MK[Mohkam]
  S --> ED[eDeels]
  S --> MQ[Maqdour]
  O --> JM[Joumou]
  O --> DH[Dhahina]
  A --> HD[HADHiQ]
  A --> DH
```

## Projects

| Project | What it does | Governance | Security | Offline | AI ops | Excerpt | Live |
|---|---|:-:|:-:|:-:|:-:|---|---|
| Data-quality governance | Triages incoming records into audit paths and logs every step | ● | ● | | | [integrity.ts](projects/data-governance/integrity.ts) | [page](https://wamidix.com/projects/dataq/) |
| FlexiPact | Measures real workload across office, field and hybrid work | ● | ● | | | [audit-hash.ts](projects/flexipact/audit-hash.ts) | |
| HADHiQ | Adaptive learning tied to the approved curriculum | ● | | | ● | [ai-costs.server.ts](projects/hadhiq/ai-costs.server.ts) | |
| Mohkam | Construction & finishing estimator | | ● | ● | | [passkey-accounts.js](projects/mohkam/passkey-accounts.js) | [muhkam.wamidix.com](https://muhkam.wamidix.com) · [page](https://wamidix.com/projects/mohkam/) |
| Joumou | Real-estate office operations | | ● | ● | | [build.py](projects/joumou/build.py) | [joumou.wamidix.com](https://joumou.wamidix.com) · [page](https://wamidix.com/projects/joumou/) |
| Dhahina | Chinese for middle-school students | | | ● | ● | [asr_gate.py](projects/dhahina/asr_gate.py) | [dhahina.wamidix.com](https://dhahina.wamidix.com) · [page](https://wamidix.com/projects/dhahina/) |
| Maqdour | Deal alerts | | ● | | | [http-guard.ts](projects/maqdour/http-guard.ts) | [maqdour.wamidix.com](https://maqdour.wamidix.com) · [page](https://wamidix.com/projects/maqdour/) |
| eDeels | Online marketplace | | ● | | | [edge-middleware.ts](projects/edeels/edge-middleware.ts) | |

All project pages: [wamidix.com/projects](https://wamidix.com/#projects)

## Case studies

Each case: **problem → what was built → the code that proves it.**

<details open>
<summary><b>Integrity · FlexiPact & data governance</b> — fake audit values replaced with real ones</summary>

- **Problem:** the UI promised a "tamper-proof log", but the hash was random and the "signature" was a constant.
- **Built:** a hash chain that detects edits, deletions and reordering, plus real SHA-256 fingerprints and CSPRNG serials.
- **Proof:** [audit-hash.ts](projects/flexipact/audit-hash.ts) · [integrity.ts](projects/data-governance/integrity.ts)
</details>

<details>
<summary><b>Identity · Mohkam</b> — accounts with no personal data</summary>

- **Problem:** count real users and paid plans without collecting names, emails or phones.
- **Built:** passkey (WebAuthn) accounts, hashed sessions, per-network limits, no IP stored.
- **Proof:** [passkey-accounts.js](projects/mohkam/passkey-accounts.js) · [calc.test.js](projects/mohkam/calc.test.js)
</details>

<details>
<summary><b>Edge security · eDeels & Maqdour</b> — fail-closed by default</summary>

- **Problem:** pre-launch sites must never open by mistake; write APIs must reject cross-site and oversized requests.
- **Built:** edge middleware with constant-time checks and strict headers; one API guard that limits body size while streaming.
- **Proof:** [edge-middleware.ts](projects/edeels/edge-middleware.ts) · [http-guard.ts](projects/maqdour/http-guard.ts)
</details>

<details>
<summary><b>AI operations · HADHiQ & Dhahina</b> — measured, checked AI</summary>

- **Problem:** AI spend must be visible, and generated audio must be correct, tones included.
- **Built:** rank-only cost dashboard; an offline recogniser that re-listens to every generated clip.
- **Proof:** [ai-costs.server.ts](projects/hadhiq/ai-costs.server.ts) · [asr_gate.py](projects/dhahina/asr_gate.py)
</details>

<details>
<summary><b>Delivery · Joumou</b> — ship only what each office uses</summary>

- **Built:** one-command build; add-on code stays on the server.
- **Proof:** [build.py](projects/joumou/build.py)
</details>

## Patent pending (no code)

FBQi · AppoSlot · GEASRAC · Executive AI agent · Exhausted-alternatives certificate · Adhud · Sekka Wahda → [PROTECTED.md](PROTECTED.md)

## Method

[How I build](HOW-I-BUILD.md) · [Security program](SECURITY-PROGRAM.md) · [wamidix.com](https://wamidix.com)
