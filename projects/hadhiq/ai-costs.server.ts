// Excerpt from a private repository (file: src/features/admin/server/ai-costs.server.ts, lines 1-118). Shown read-only for portfolio purposes.
/**
 * Read-only AI cost monitoring for the admin console.
 *
 * Everything is aggregated in memory from `ai_usage` rows of the last 30 days —
 * no new tables, no new columns, no writes. Top consumers are exposed by rank
 * only: never a name, never an email, never a raw user id.
 */
import { admin } from "@/lib/server/admin.server";
import { isAdminActor } from "@/features/admin/server/roles.server";

export type CostBucket = { label: string; cost: number; runs: number };

export type AiCostsReport = {
  today: { cost: number; runs: number };
  week: { cost: number; runs: number };
  month: { cost: number; runs: number };
  byAction: CostBucket[];
  byModel: CostBucket[];
  topUsers: { rank: number; cost: number; runs: number }[];
};

export type AiCostsResult = { ok: boolean; reason: string; report: AiCostsReport | null };

/** Student-facing Arabic label for each known `action` value. */
const ACTION_LABELS: Record<string, string> = {
  scan: "الماسح",
  scanner: "الماسح",
  quiz: "الكويزات",
  lesson_quiz: "الكويزات",
  skill_question: "الكويزات",
  competition_question: "الكويزات",
  summary: "الملخصات",
  lesson_summary: "الملخصات",
  explain: "الشرح",
  embedding: "التمثيل المتجهي",
  embeddings: "التمثيل المتجهي",
  tts: "الصوت",
  audio: "الصوت",
  project_analyze: "المشاريع",
  project_solve: "المشاريع",
};

function labelForAction(action: string): string {
  return ACTION_LABELS[action] ?? action;
}

function rank(map: Map<string, CostBucket>): CostBucket[] {
  return [...map.values()].sort((a, b) => b.cost - a.cost || b.runs - a.runs);
}

function bump(map: Map<string, CostBucket>, key: string, label: string, cost: number) {
  const current = map.get(key) ?? { label, cost: 0, runs: 0 };
  current.cost += cost;
  current.runs += 1;
  map.set(key, current);
}

export async function aiCostsTrusted(actorId: string): Promise<AiCostsResult> {
  if (!(await isAdminActor(actorId))) return { ok: false, reason: "forbidden", report: null };

  const since = new Date(Date.now() - 30 * 24 * 60 * 60_000).toISOString();
  const db = await admin();
  const { data, error } = await db
    .from("ai_usage")
    .select("action, provider, model, estimated_cost, created_at, user_id")
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(20000);

  if (error) return { ok: false, reason: error.message, report: null };

  const rows = data ?? [];
  const now = Date.now();
  const dayAgo = now - 24 * 60 * 60_000;
  const weekAgo = now - 7 * 24 * 60 * 60_000;

  const report: AiCostsReport = {
    today: { cost: 0, runs: 0 },
    week: { cost: 0, runs: 0 },
    month: { cost: 0, runs: 0 },
    byAction: [],
    byModel: [],
    topUsers: [],
  };

  const actions = new Map<string, CostBucket>();
  const models = new Map<string, CostBucket>();
  const users = new Map<string, CostBucket>();

  for (const row of rows) {
    const cost = Number(row.estimated_cost ?? 0) || 0;
    const at = new Date(row.created_at).getTime();

    report.month.cost += cost;
    report.month.runs += 1;
    if (at >= weekAgo) {
      report.week.cost += cost;
      report.week.runs += 1;
    }
    if (at >= dayAgo) {
      report.today.cost += cost;
      report.today.runs += 1;
    }

    bump(actions, row.action, labelForAction(row.action), cost);
    const modelKey = `${row.provider ?? "—"}/${row.model ?? "—"}`;
    bump(models, modelKey, modelKey, cost);
    bump(users, row.user_id, row.user_id, cost);
  }

  report.byAction = rank(actions);
  report.byModel = rank(models);
  report.topUsers = rank(users)
    .slice(0, 10)
    .map((bucket, index) => ({ rank: index + 1, cost: bucket.cost, runs: bucket.runs }));

  return { ok: true, reason: "ok", report };
}
