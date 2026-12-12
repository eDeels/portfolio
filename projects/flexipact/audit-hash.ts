// Excerpt from a private repository (file: src/lib/audit-hash.ts, lines 1-101). Shown read-only for portfolio purposes.
/**
 * Content-derived, chained "fingerprint" for audit-log entries.
 *
 * BEFORE: `store/flexipact.tsx` generated the audit entry's `hash` field with
 *
 *   const trackingHash = () =>
 *     `#FP-${Math.floor(Math.random() * 90000 + 10000)}-${...random letter}`;
 *
 * That value is pure `Math.random()` output — it has no relationship to the
 * entry's actor, action, or timestamp, and no relationship to any other
 * entry. Despite being displayed next to copy like "سجل غير قابل للتعديل"
 * ("tamper-proof log") and "التوقيع الرقمي" in the UI, it could not detect a
 * single edited character, a reordered entry, or a fabricated one — it was
 * decorative, not an integrity mechanism.
 *
 * AFTER: `chainedFingerprint()` below derives the fingerprint from the
 * entry's own fields AND the previous entry's fingerprint, the same
 * "hash-chain" principle used by git commits and (in spirit) blockchains:
 * changing, deleting, or reordering any past entry changes every fingerprint
 * computed after it, so a chain that still "adds up" is real evidence that
 * the log wasn't edited after the fact — and one that doesn't is immediately
 * detectable (see `verifyChain` below).
 *
 * HONEST LIMITATION (documented rather than hidden): this runs entirely in
 * the user's own browser, computed by the same JavaScript the user's
 * devtools can inspect and re-run. That makes it a genuine integrity
 * *checksum* — great for catching accidental corruption and for demonstrating
 * the chain-of-custody concept — but it is NOT cryptographic non-repudiation.
 * Anyone with devtools access can recompute a "valid" chain for fabricated
 * entries just as easily as this module does. A trail that needs to hold up
 * to a real compliance or legal review must be signed server-side (e.g.
 * HMAC-SHA-256 with a key the browser never sees), because no purely
 * client-side mechanism can be trusted when the client also controls the
 * code computing it. This is the same caveat that applies to every other
 * "governance" control in this codebase — see the audit report.
 */

export interface AuditHashInput {
  kind: string;
  actor: string;
  text: string;
  preciseTime: string;
}

/** Standard FNV-1a 32-bit hash. Fast, dependency-free, deterministic. */
function fnv1a32(input: string, seed: number): number {
  let hash = seed >>> 0;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619); // FNV prime
  }
  return hash >>> 0;
}

const DISPLAY_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ"; // no I/O — avoids 1/0 confusion

/**
 * Computes a fingerprint for `entry`, chained to `previousFingerprint`
 * (pass `null` for the first entry in the log). Formatted to match the
 * existing `#FP-XXXXX-Y` display style used throughout the UI, so this is a
 * drop-in replacement for the old `trackingHash()` wherever `hash` is read.
 */
export function chainedFingerprint(
  entry: AuditHashInput,
  previousFingerprint: string | null,
): string {
  const material = [
    previousFingerprint ?? "GENESIS",
    entry.kind,
    entry.actor,
    entry.preciseTime,
    entry.text,
  ].join("::");

  const primary = fnv1a32(material, 0x811c9dc5);
  const secondary = fnv1a32(`${material}::salt`, 0x9e3779b9);

  const digits = 10000 + (primary % 90000); // always exactly 5 digits
  const letter = DISPLAY_LETTERS[secondary % DISPLAY_LETTERS.length];
  return `#FP-${digits}-${letter}`;
}

/**
 * Re-derives every fingerprint in a chain (oldest → newest) and reports the
 * first mismatch, if any. Entries are expected oldest-first; the app stores
 * them newest-first, so callers should reverse before verifying.
 */
export function verifyChain(
  entriesOldestFirst: Array<AuditHashInput & { hash: string }>,
): { valid: boolean; brokenAtIndex: number | null } {
  let previous: string | null = null;
  for (let i = 0; i < entriesOldestFirst.length; i++) {
    const entry = entriesOldestFirst[i];
    const expected = chainedFingerprint(entry, previous);
    if (expected !== entry.hash) {
      return { valid: false, brokenAtIndex: i };
    }
    previous = entry.hash;
  }
  return { valid: true, brokenAtIndex: null };
}
