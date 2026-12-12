// Excerpt from a private repository (file: src/lib/integrity.ts, lines 1-102). Shown read-only for portfolio purposes.
// Client-side integrity helpers for the TAWTHeQA demo.
//
// AUDIT FINDING this module fixes: portal.tsx's "VoucherModal" — presented
// to the user as an official, tamper-evident "سند إثبات العذر التقني"
// (technical-failure proof voucher) with a "hash" and an "RSA-SHA256"
// signature — actually rendered two hardcoded constants:
//
//   const STATIC_HASH = "9f4c2a7b1e6d8c3f...";
//   const STATIC_SIGNATURE = "RSA-SHA256:9f4c2a7b1e6d8c3f";
//
// Every single incident produced the *exact same* hash and signature,
// regardless of when it happened or what triggered it — the opposite of
// what a tamper-evident, per-incident proof is supposed to guarantee. The
// serial number shown alongside it was built from `Math.random()`, which is
// a predictable, non-cryptographic PRNG and must never back anything
// presented as a security or legal-proof artifact.
//
// This module fixes both problems using the browser's native Web Crypto
// API (available in all supported browsers and in SSR-safe code, since we
// only ever call it from client-side event handlers/effects):
//   - `sha256Hex` computes a genuine SHA-256 digest of real input.
//   - `secureRandomHex` / `secureSerial` use `crypto.getRandomValues`
//     (a CSPRNG), not `Math.random()`.
//   - `computeIncidentFingerprint` mixes the incident timestamp with a
//     fresh random nonce, so every simulated incident gets its own unique,
//     content-bound fingerprint instead of one constant reused forever.
//
// HONEST LIMITATION (documented rather than papered over): this still
// cannot produce a legally non-repudiable digital *signature*. A real
// RSA/ECDSA signature requires a private key held server-side (or in
// secure hardware) — any key shipped in client JavaScript is public and
// signs nothing. That's why the label below says "SHA256-FINGERPRINT",
// not "RSA-SHA256" — it would be actively misleading to claim an
// asymmetric signature when only a hash is being computed. A production
// deployment that needs real non-repudiation should add a server function
// (mirroring analyze-case.functions.ts's pattern of keeping secrets
// server-side) that signs this digest with a server-held key.

function getWebCrypto(): Crypto {
  if (typeof crypto === "undefined" || !crypto.subtle) {
    throw new Error(
      "Web Crypto API is unavailable in this environment (requires a secure context/browser).",
    );
  }
  return crypto;
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Genuine SHA-256 digest of `input`, as a lowercase hex string. */
export async function sha256Hex(input: string): Promise<string> {
  const c = getWebCrypto();
  const bytes = new TextEncoder().encode(input);
  const digest = await c.subtle.digest("SHA-256", bytes);
  return toHex(new Uint8Array(digest));
}

/** `byteLength` bytes of CSPRNG output, as a lowercase hex string. */
export function secureRandomHex(byteLength: number): string {
  const c = getWebCrypto();
  const bytes = new Uint8Array(byteLength);
  c.getRandomValues(bytes);
  return toHex(bytes);
}

/**
 * CSPRNG-backed replacement for the previous `Math.random()`-based serial.
 * Produces e.g. "106A-1H8K2LQ0-9F3A2B7C" — same rough shape/length as the
 * original demo serial, but the random portion is now unpredictable.
 */
export function secureSerial(prefix: string): string {
  const stamp = Date.now().toString(36).toUpperCase().padStart(8, "0").slice(-8);
  const nonce = secureRandomHex(4).toUpperCase(); // 8 hex chars, CSPRNG-backed
  return `${prefix}-${stamp}-${nonce}`;
}

export type IncidentFingerprint = {
  /** Full SHA-256 hex digest, unique per incident. */
  hash: string;
  /** Short, labeled display value — a hash fingerprint, NOT a digital signature. */
  signature: string;
};

/**
 * Produces a unique, content-bound fingerprint for a simulated "technical
 * failure" incident. Mixing in a fresh CSPRNG nonce and the incident
 * timestamp means every call yields a different hash, unlike a hardcoded
 * constant reused for every voucher the demo ever generates.
 */
export async function computeIncidentFingerprint(
  timestamp: Date,
  context: Record<string, unknown> = {},
): Promise<IncidentFingerprint> {
  const nonce = secureRandomHex(16);
  const payload = JSON.stringify({ ts: timestamp.toISOString(), nonce, ...context });
  const hash = await sha256Hex(payload);
  return { hash, signature: `SHA256-FINGERPRINT:${hash.slice(0, 16)}` };
}
