// Excerpt from a private repository (file: functions/_middleware.ts, lines 1-141). Shown read-only for portfolio purposes.
// Cloudflare Pages Functions middleware for the eDeels sites while they are
// behind a password (item 14أ, owner, 28 November 2026;
// claude/item14a-cloudflare-plan-2026-11-28.md). It does on Cloudflare what
// the hosting's .htaccess does on Hostinger (deploy/staging.htaccess):
//
//   1. one address: any other host (the project's *.pages.dev address, a
//      preview address) is sent to SITE_HOST, so the Edge Functions' CORS
//      and Supabase Auth see the same origin as today;
//   2. the same password as edeels.com (HTTP Basic, realm "Restricted
//      Access"), on every request, static files included. The password is
//      the encrypted variable SITE_BASIC_AUTH ("user:password"), pasted by
//      the owner in Cloudflare; it is never in this repository. When it is
//      missing, nothing is served (fail closed);
//   3. the security headers of today, exactly (the site monitor checks them:
//      tools/monitor/site-monitor.sh, expected_csp). A _headers file is not
//      used: Cloudflare does not apply it to responses that pass through
//      Functions;
//   4. no-cache for HTML pages and sw.js, as the FilesMatch block does.
//
// Set in the Pages project (Settings, Functions): "Fail closed", so that past
// the free daily request limit the site refuses requests instead of serving
// the files without this middleware.
//
// At the launch the password goes: this file is deleted and a _headers file
// with the same headers takes its place (static requests are then free).

export interface MiddlewareEnv {
  SITE_HOST?: string;
  SITE_BASIC_AUTH?: string;
  VITE_SUPABASE_PROJECT_ID?: string;
}

export interface MiddlewareContext {
  request: Request;
  env: MiddlewareEnv;
  next: () => Promise<Response>;
}

const PROJECT_REF_RE = /^[a-z0-9]{20}$/;

/** The Content-Security-Policy of the site that talks to Supabase project `ref`. */
export function contentSecurityPolicy(ref: string): string {
  return (
    "default-src 'self'; " +
    "script-src 'self' https://challenges.cloudflare.com; " +
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
    "font-src 'self' data: https://fonts.gstatic.com; " +
    `img-src 'self' data: blob: https://${ref}.supabase.co https://images.unsplash.com https://*.tile.openstreetmap.org; ` +
    `media-src 'self' blob: data: https://${ref}.supabase.co; ` +
    `connect-src 'self' https://${ref}.supabase.co wss://${ref}.supabase.co https://nominatim.openstreetmap.org; ` +
    "frame-src https://www.google.com https://maps.google.com https://www.openstreetmap.org https://challenges.cloudflare.com; " +
    "worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
  );
}

/** Every header the hosting sets today, for the site of project `ref`. */
export function securityHeaders(ref: string): Record<string, string> {
  return {
    "X-Robots-Tag": "noindex, nofollow",
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(self), microphone=(self), geolocation=()",
    "Strict-Transport-Security": "max-age=31536000",
    "Content-Security-Policy": contentSecurityPolicy(ref),
  };
}

function withHeaders(res: Response, headers: Record<string, string>): Response {
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(headers)) out.headers.set(k, v);
  return out;
}

async function sha256(text: string): Promise<Uint8Array> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return new Uint8Array(buf);
}

/** Compares the two strings through their SHA-256, in a time that does not depend on where they differ or on their length. */
export async function sameSecret(given: string, expected: string): Promise<boolean> {
  const [a, b] = await Promise.all([sha256(given), sha256(expected)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/** The "user:password" of a Basic Authorization header, or null. */
export function basicCredentials(header: string | null): string | null {
  if (!header) return null;
  const m = /^Basic\s+([A-Za-z0-9+/=]+)\s*$/i.exec(header);
  if (!m) return null;
  try {
    const bytes = Uint8Array.from(atob(m[1]), (c) => c.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

function plain(status: number, text: string, headers: Record<string, string>): Response {
  return new Response(text, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", ...headers },
  });
}

export async function onRequest(context: MiddlewareContext): Promise<Response> {
  const { request, env } = context;
  const host = (env.SITE_HOST || "").trim().toLowerCase();
  const ref = (env.VITE_SUPABASE_PROJECT_ID || "").trim();
  const secret = env.SITE_BASIC_AUTH || "";

  // A missing or wrong setting never opens the site.
  if (!host || !PROJECT_REF_RE.test(ref) || secret.indexOf(":") < 1) {
    return plain(503, "Site settings are incomplete.", {});
  }
  const headers = securityHeaders(ref);
  const url = new URL(request.url);

  if (url.hostname.toLowerCase() !== host || url.protocol !== "https:") {
    const to = `https://${host}${url.pathname}${url.search}`;
    return new Response(null, { status: 301, headers: { Location: to, ...headers } });
  }

  const given = basicCredentials(request.headers.get("Authorization"));
  if (given === null || !(await sameSecret(given, secret))) {
    return plain(401, "Authentication required.", {
      ...headers,
      "WWW-Authenticate": 'Basic realm="Restricted Access", charset="UTF-8"',
    });
  }

  const res = await context.next();
  const out = withHeaders(res, headers);
  const type = out.headers.get("Content-Type") || "";
  if (type.startsWith("text/html") || url.pathname === "/sw.js") {
    out.headers.set("Cache-Control", "no-cache");
  }
  return out;
}
