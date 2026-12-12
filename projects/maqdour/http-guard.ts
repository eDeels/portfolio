// Excerpt from a private repository (file: lib/http-guard.ts, lines 1-92). Shown read-only for portfolio purposes.
/**
 * حارس موحد لكل مسارات API التي تغير البيانات.
 *
 * يحل محل أربع صيغ مختلفة لفحص المصدر موزعة على المسارات (sameOriginRequest،
 * وفحص origin فقط في state/events/scan، ودالة sameOrigin في push، وفحص ثالث في receipt)،
 * ويحل مشكلة قراءة جسم الطلب كاملا في الذاكرة قبل فحص حجمه (request.text()).
 */

import { securityLog } from './security-log.ts';

function originHost(origin: string | null): string {
  if (!origin) return '';
  try {
    return new URL(origin).host.slice(0, 80);
  } catch {
    return 'invalid';
  }
}

export class HttpError extends Error {
  readonly status: number;
  readonly headers: Record<string, string>;
  constructor(message: string, status = 400, headers: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.headers = headers;
  }
}

const NO_STORE = { 'Cache-Control': 'no-store' } as const;

export function json(data: unknown, status = 200, headers: HeadersInit = {}): Response {
  return Response.json(data, { status, headers: { ...NO_STORE, ...headers } });
}

/** يرفض الطلبات العابرة للمواقع. مطلوب في كل POST/PUT/DELETE. */
export function assertSameOrigin(request: Request): void {
  const site = request.headers.get('sec-fetch-site');
  const origin = request.headers.get('origin');
  const crossSite = site && site !== 'same-origin' && site !== 'none';
  if (crossSite || (origin && origin !== new URL(request.url).origin)) {
    // مصدر الطلب (موقع آخر) لا يخص المستخدم، فيُسجل اسم مضيفه فقط.
    securityLog('origin-rejected', { path: new URL(request.url).pathname.slice(0, 60), site: (site ?? '').slice(0, 20), origin: originHost(origin) });
    throw new HttpError('طلب غير مسموح.', 403);
  }
}

/** يقرأ JSON بحد أقصى فعلي للحجم أثناء القراءة، ويشترط Content-Type صحيحا. */
export async function readJsonObject(request: Request, maxBytes = 8192): Promise<Record<string, unknown>> {
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    throw new HttpError('نوع المحتوى غير مدعوم.', 415);
  }
  const declared = Number(request.headers.get('content-length') ?? '0');
  if (declared > maxBytes) throw new HttpError('الطلب كبير.', 413);
  if (!request.body) throw new HttpError('طلب غير صالح.');

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel().catch(() => {});
      throw new HttpError('الطلب كبير.', 413);
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    throw new HttpError('طلب غير صالح.');
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new HttpError('طلب غير صالح.');
  return parsed as Record<string, unknown>;
}

/** يحول أي خطأ إلى استجابة؛ الأخطاء غير المتوقعة تسجل ولا تكشف تفاصيلها للمستخدم. */
export function errorResponse(error: unknown, route: string): Response {
  if (error instanceof HttpError) return json({ error: error.message }, error.status, error.headers);
  console.error(`[${route}] unexpected failure`, error instanceof Error ? error.message : error);
  return json({ error: 'تعذر إكمال الطلب. حاول مجددا.' }, 503);
}
