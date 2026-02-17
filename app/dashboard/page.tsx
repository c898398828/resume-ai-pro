import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { getSupabaseAdmin } from "@/lib/supabase";
import type { GenerationLog } from "@/lib/types";

export default async function DashboardPage() {
  const { userId } = auth();

  if (!userId) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-4 px-4 py-8 md:px-8">
        <div className="card p-8">
          <h1 className="text-2xl font-bold">生成历史</h1>
          <p className="mt-2 text-slate-600">请先登录后查看历史记录。</p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
          >
            返回首页
          </Link>
        </div>
      </main>
    );
  }

  const supabase = getSupabaseAdmin();
  let rows: GenerationLog[] = [];

  if (supabase) {
    const { data } = await supabase
      .from("generation_logs")
      .select("id, created_at, language, template, job_title, company, usage_key")
      .eq("usage_key", `user:${userId}`)
      .order("created_at", { ascending: false })
      .limit(100);

    rows = (data ?? []) as GenerationLog[];
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-6 px-4 py-8 md:px-8">
      <header className="card p-6">
        <h1 className="text-2xl font-bold">你的生成历史</h1>
        <p className="mt-2 text-sm text-slate-600">
          已显示最近 {rows.length} 条记录。需要编辑时可复制内容回到首页重新生成。
        </p>
      </header>

      <section className="card overflow-x-auto p-4">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-slate-500">
            <tr>
              <th className="px-3 py-2">时间</th>
              <th className="px-3 py-2">职位</th>
              <th className="px-3 py-2">公司</th>
              <th className="px-3 py-2">语言</th>
              <th className="px-3 py-2">模板</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td className="px-3 py-8 text-slate-500" colSpan={5}>
                  暂无数据。先去首页生成一份简历。
                </td>
              </tr>
            ) : null}
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-slate-100 last:border-0">
                <td className="px-3 py-2">{new Date(row.created_at).toLocaleString()}</td>
                <td className="px-3 py-2">{row.job_title || "-"}</td>
                <td className="px-3 py-2">{row.company || "-"}</td>
                <td className="px-3 py-2 uppercase">{row.language || "-"}</td>
                <td className="px-3 py-2">{row.template || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}

