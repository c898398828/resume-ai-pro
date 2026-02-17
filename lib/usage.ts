import { getSupabaseAdmin } from "@/lib/supabase";
import type { GenerateRequestBody, GenerateResponseBody, UsageInfo } from "@/lib/types";

const inMemoryDailyUsage = new Map<string, { date: string; count: number }>();

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function getPlanLimit(plan: "free" | "pro", hasAccount: boolean): number | null {
  if (plan === "pro") {
    return null;
  }
  return hasAccount ? 3 : 1;
}

type GetPlanAndUsageParams = {
  userId: string | null;
  usageKey: string;
};

export async function getPlanAndUsage(params: GetPlanAndUsageParams): Promise<UsageInfo> {
  const supabase = getSupabaseAdmin();
  let plan: "free" | "pro" = "free";
  const today = getTodayKey();
  const hasAccount = Boolean(params.userId);

  if (supabase && params.userId) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("plan")
      .eq("clerk_user_id", params.userId)
      .maybeSingle();
    if (profile?.plan === "pro") {
      plan = "pro";
    }
  }

  const limit = getPlanLimit(plan, hasAccount);
  if (limit === null) {
    return { plan, used: 0, limit, allowed: true };
  }

  let used = 0;
  if (supabase) {
    const start = `${today}T00:00:00.000Z`;
    const end = `${today}T23:59:59.999Z`;
    const { count } = await supabase
      .from("generation_logs")
      .select("*", { count: "exact", head: true })
      .eq("usage_key", params.usageKey)
      .gte("created_at", start)
      .lte("created_at", end);
    used = count ?? 0;
  } else {
    const existing = inMemoryDailyUsage.get(params.usageKey);
    if (existing?.date === today) {
      used = existing.count;
    }
  }

  return {
    plan,
    used,
    limit,
    allowed: used < limit
  };
}

type IncrementUsageAndLogParams = {
  userId: string | null;
  usageKey: string;
  input: GenerateRequestBody;
  output: GenerateResponseBody;
};

export async function incrementUsageAndLog(params: IncrementUsageAndLogParams): Promise<UsageInfo> {
  const statusBefore = await getPlanAndUsage({ userId: params.userId, usageKey: params.usageKey });
  const supabase = getSupabaseAdmin();

  if (supabase) {
    await supabase.from("generation_logs").insert({
      usage_key: params.usageKey,
      clerk_user_id: params.userId,
      language: params.input.language,
      template: params.input.template,
      job_title: params.input.jobTitle,
      company: params.input.company,
      input_payload: params.input,
      output_payload: params.output
    });
  } else {
    const today = getTodayKey();
    const current = inMemoryDailyUsage.get(params.usageKey);
    if (!current || current.date !== today) {
      inMemoryDailyUsage.set(params.usageKey, { date: today, count: 1 });
    } else {
      inMemoryDailyUsage.set(params.usageKey, { date: today, count: current.count + 1 });
    }
  }

  if (statusBefore.limit === null) {
    return statusBefore;
  }

  return {
    ...statusBefore,
    used: statusBefore.used + 1,
    allowed: true
  };
}

