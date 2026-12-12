# حوكمة جودة البيانات · Data-quality & flow-integrity governance

Triages incoming records into audit paths and logs every step.

| File | What it shows |
|---|---|
| [integrity.ts](integrity.ts) | Audit fix: hard-coded "signatures" replaced with real SHA-256 fingerprints and CSPRNG serials, and the label changed so the UI never claims a signature it cannot make. |
