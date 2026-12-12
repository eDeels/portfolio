# eDeels — online marketplace

Moved from a no-code builder to GitHub + Cloudflare Pages (Hostinger as fallback).

| File | What it shows |
|---|---|
| [edge-middleware.ts](edge-middleware.ts) | Edge middleware that fails closed: one canonical host, HTTP Basic gate with constant-time comparison, strict CSP/HSTS/frame headers, no-cache for HTML and the service worker. The password lives only in the hosting's encrypted settings. |

The transport-capacity part of eDeels is patent pending and is not shown.
