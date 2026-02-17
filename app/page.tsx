import Link from "next/link";
import { ResumeForm } from "@/components/resume-form";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-8 px-4 py-8 md:px-8">
      <header className="card p-6 md:p-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
              ResumeAI Pro
            </p>
            <h1 className="mt-2 text-3xl font-bold md:text-4xl">AI 简历与求职信生成器</h1>
            <p className="mt-3 max-w-3xl text-slate-600">
              输入个人经历和岗位描述，自动生成 ATS 友好的简历与求职信。支持 EN/NL/DE，内置行业模板与关键词优化。
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/dashboard"
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            >
              查看历史
            </Link>
          </div>
        </div>
      </header>
      <ResumeForm />
    </main>
  );
}

