<h1 align="center">WAMiDiX</h1>
<p align="center"><b>Governed · Secure · Shipped</b><br>AI-augmented builder of digital products for government and semi-government needs</p>
<p align="center"><a href="https://wamidix.com">wamidix.com</a> · <a href="../HOW-I-BUILD.md">Method</a> · <a href="../SECURITY-PROGRAM.md">Security</a> · <a href="../PROTECTED.md">Patents</a></p>

---

Each case below: **problem → what was built → the code that proves it.** Excerpts are read-only, secret-free, and taken from private repositories.

<details open>
<summary><b>Integrity · FlexiPact & data governance</b> — fake audit values replaced with real ones</summary>

- **Problem:** the UI promised a "tamper-proof log", but the hash was random and the "signature" was a constant.
- **Built:** a hash chain that detects edits, deletions and reordering, plus real SHA-256 fingerprints and CSPRNG serials.
- **Proof:** [audit-hash.ts](../projects/flexipact/audit-hash.ts) · [integrity.ts](../projects/data-governance/integrity.ts)
</details>

<details>
<summary><b>Identity · Mohkam</b> — accounts with no personal data</summary>

- **Problem:** count real users and paid plans without collecting names, emails or phones.
- **Built:** passkey (WebAuthn) accounts, hashed sessions, per-network limits, no IP stored.
- **Proof:** [passkey-accounts.js](../projects/mohkam/passkey-accounts.js) · [calc.test.js](../projects/mohkam/calc.test.js) · [live](https://muhkam.wamidix.com)
</details>

<details>
<summary><b>Edge security · eDeels & Maqdour</b> — fail-closed by default</summary>

- **Problem:** pre-launch sites must never open by mistake; write APIs must reject cross-site and oversized requests.
- **Built:** edge middleware with constant-time checks and strict headers; one API guard that limits body size while streaming.
- **Proof:** [edge-middleware.ts](../projects/edeels/edge-middleware.ts) · [http-guard.ts](../projects/maqdour/http-guard.ts)
</details>

<details>
<summary><b>AI operations · HADHiQ & Dhahina</b> — measured, checked AI</summary>

- **Problem:** AI spend must be visible, and generated audio must be correct, tones included.
- **Built:** rank-only cost dashboard; an offline recogniser that re-listens to every generated clip.
- **Proof:** [ai-costs.server.ts](../projects/hadhiq/ai-costs.server.ts) · [asr_gate.py](../projects/dhahina/asr_gate.py)
</details>

<details>
<summary><b>Delivery · Joumou</b> — ship only what each office uses</summary>

- **Built:** one-command build; add-on code stays on the server.
- **Proof:** [build.py](../projects/joumou/build.py) · [live](https://joumou.wamidix.com)
</details>

---

<div dir="rtl">

**أبني بالذكاء الاصطناعي:** أحدد المشكلة والقواعد والاختبارات، ووكلاء البرمجة يكتبون الكود، وأنا أراجع وأختبر وأنشر. لا أدّعي إتقان لغة برمجة. الأنظمة التي عليها طلبات براءة موصوفة بلا كود.

</div>
