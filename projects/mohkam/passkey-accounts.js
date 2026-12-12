// Excerpt from a private repository (file: worker/accounts.js, lines 1-70). Shown read-only for portfolio purposes.
// حسابات مُحكَم بالبصمة (Passkey / WebAuthn) — الإصدار 1.21.
// قرار المالك (11 ديسمبر 2026): عدد المستخدمين الحقيقي وتمييز المدفوع من المجاني، والدخول «بصمة الجهاز».
// - لا اسم ولا بريد ولا جوال ولا كلمة مرور: لكل حساب رقم عشوائي يراه صاحبه (مثل MK-7F3A2K) ومفتاح البصمة العام.
// - بيانات المشروع تبقى على جهاز المستخدم كما كانت؛ الخادم يعرف الحساب فقط.
// - التخزين: Durable Object بقاعدة SQLite خاص بمُحكَم (MohkamAccounts)، لا D1 المشتركة مع مقدور.
// - الجلسة: كعكة __Host-mk بـ HttpOnly وSecure وSameSite=Strict، ويُحفظ في الخادم بصمتها SHA-256 فقط.
// - كل POST يتطلب Origin الموقع نفسه وJSON. حدود: طلبات البدء لكل IP في الذاكرة فقط (لا يُحفظ IP)، وحد يومي للحسابات الجديدة.
// - المالك: حساب رقمه في متغير OWNER_HANDLES (غير سري) في wrangler.jsonc وحده، لأن قيمة اللوحة تُستبدل مع كل نشر. لا مفتاح إضافي.
import { generateRegistrationOptions, verifyRegistrationResponse, generateAuthenticationOptions, verifyAuthenticationResponse } from '@simplewebauthn/server';

export const GUEST_PER_DAY = 5000, SESSION_DAYS = 180, CH_MIN = 5, NEW_PER_DAY = 1000, START_PER_IP = 30, NEW_PER_NET_HOUR = 3;
const ALPHA = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const enc = new TextEncoder();
const b64u = u8 => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const rnd = n => crypto.getRandomValues(new Uint8Array(n));
const hashHex = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
const newHandle = () => 'MK-' + [...rnd(6)].map(b => ALPHA[b % ALPHA.length]).join('');
const HANDLE_OK = s => typeof s === 'string' && /^MK-[2-9A-HJKMNP-Z]{6}$/.test(s);
const dayOf = ms => new Date(ms + 3 * 3600 * 1000).toISOString().slice(0, 10); // يوم الرياض
const COOKIE = '__Host-mk';
const json = (status, body, extra = {}) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', ...extra } });
const setCookie = (tok, days) => `${COOKIE}=${tok}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${Math.round(days * 86400)}`;
const clearCookie = () => `${COOKIE}=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0`;
/* الحد لكل شبكة لا لكل عنوان (مراجعة إكسترا): IPv6 بأول 64 بت، لأن الخادم الواحد يملك ملايين العناوين فيها */
export function netKey(ip){
  if (!ip) return '-';
  if (!ip.includes(':')) return ip;
  let [a, b] = ip.toLowerCase().split('::');
  const head = a ? a.split(':') : [], tail = b !== undefined && b ? b.split(':') : [];
  const full = b === undefined ? head : [...head, ...Array(Math.max(0, 8 - head.length - tail.length)).fill('0'), ...tail];
  return full.slice(0, 4).map(x => (x || '0').replace(/^0+(?=.)/, '')).join(':') + '::/64';
}
function cookieTok(req){ const m = /(?:^|;\s*)__Host-mk=([A-Za-z0-9_-]{20,100})/.exec(req.headers.get('Cookie') || ''); return m ? m[1] : null; }

export class MohkamAccounts {
  constructor(state, env){
    this.env = env || {};
    this.sql = state.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, handle TEXT UNIQUE NOT NULL, created INTEGER NOT NULL, last_seen INTEGER NOT NULL, plan TEXT NOT NULL DEFAULT 'free', plan_at INTEGER)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS creds (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, pk BLOB NOT NULL, counter INTEGER NOT NULL, transports TEXT, created INTEGER NOT NULL)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS sessions (h TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires INTEGER NOT NULL)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS challenges (ch TEXT PRIMARY KEY, kind TEXT NOT NULL, user_id TEXT, handle TEXT, expires INTEGER NOT NULL)`);
    // «تصدير بلا حساب» (قرار المالك 11 ديسمبر): رقم يومي مجمّع بلا أي معرّف، لمن تعذّر عليه الحساب
    this.sql.exec(`CREATE TABLE IF NOT EXISTS guest (day TEXT PRIMARY KEY, n INTEGER NOT NULL)`);
    // فهارس (مراجعة إكسترا): بدونها تقرأ لوحة المالك جدول البصمات كله لكل مستخدم فتستنفد حد القراءة اليومي
    this.sql.exec('CREATE INDEX IF NOT EXISTS creds_user ON creds(user_id)');
    this.sql.exec('CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id)');
    this.sql.exec('CREATE INDEX IF NOT EXISTS users_created ON users(created)');
    this.sql.exec('CREATE INDEX IF NOT EXISTS users_seen ON users(last_seen)');
    this.sql.exec('CREATE INDEX IF NOT EXISTS users_plan ON users(plan)');
    this.sql.exec('CREATE INDEX IF NOT EXISTS ch_expires ON challenges(expires)');
    this.sql.exec('CREATE INDEX IF NOT EXISTS sessions_expires ON sessions(expires)');
    this.guestDay = null; this.guestN = 0;
    this.ipHits = new Map(); this.ipWindow = 0; this.netNew = new Map(); this.netWindow = 0;
  }
  rows(q, ...a){ return [...this.sql.exec(q, ...a)]; }
  row(q, ...a){ return this.rows(q, ...a)[0] || null; }
  owners(){ return String(this.env.OWNER_HANDLES || '').split(',').map(s => s.trim()).filter(HANDLE_OK); }
  limited(ip, now){
    if (now - this.ipWindow > 600000){ this.ipHits.clear(); this.ipWindow = now; }
    const k = netKey(ip), n = (this.ipHits.get(k) || 0) + 1; this.ipHits.set(k, n);
    return n > START_PER_IP;
  }
  // حسابات جديدة لكل شبكة في الساعة (في الذاكرة فقط، لا يُحفظ العنوان)
  newLimited(ip, now, add){
    if (now - this.netWindow > 3600000){ this.netNew.clear(); this.netWindow = now; }
    const k = netKey(ip), n = this.netNew.get(k) || 0;
    if (add) this.netNew.set(k, n + 1);
    return n >= NEW_PER_NET_HOUR;
  }
