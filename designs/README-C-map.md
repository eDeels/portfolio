# WAMiDiX · Capability map

AI-augmented development for government-grade products: **governance, security, offline-first, AI operations.**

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

## Evidence matrix

| | Governance | Security | Offline | AI ops | Excerpt |
|---|:-:|:-:|:-:|:-:|---|
| FlexiPact | ● | ● | | | [audit-hash.ts](../projects/flexipact/audit-hash.ts) |
| Data governance | ● | ● | | | [integrity.ts](../projects/data-governance/integrity.ts) |
| Mohkam | | ● | ● | | [passkey-accounts.js](../projects/mohkam/passkey-accounts.js) |
| eDeels | | ● | | | [edge-middleware.ts](../projects/edeels/edge-middleware.ts) |
| Maqdour | | ● | | | [http-guard.ts](../projects/maqdour/http-guard.ts) |
| Joumou | | ● | ● | | [build.py](../projects/joumou/build.py) |
| Dhahina | | | ● | ● | [asr_gate.py](../projects/dhahina/asr_gate.py) |
| HADHiQ | ● | | | ● | [ai-costs.server.ts](../projects/hadhiq/ai-costs.server.ts) |

## By the numbers

**9** governed AI agents · **27**-step security checklist · **7** patent applications · **5** registered works · **4** live products

## Also

Patent-pending systems, described without code → [PROTECTED.md](../PROTECTED.md) · Method → [HOW-I-BUILD.md](../HOW-I-BUILD.md) · Security → [SECURITY-PROGRAM.md](../SECURITY-PROGRAM.md)

<div dir="rtl">

أبني بالذكاء الاصطناعي ولا أدّعي إتقان لغة برمجة: أضع القواعد والاختبارات، ووكلاء البرمجة يكتبون، وأنا أراجع وأنشر.

</div>
