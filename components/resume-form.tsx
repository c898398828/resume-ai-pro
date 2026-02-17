"use client";

import { useMemo, useState } from "react";
import { ResultPreview } from "@/components/result-preview";
import { localeLabelMap } from "@/lib/i18n";
import type { GenerateRequestBody, GenerateResponseBody } from "@/lib/types";

const defaultForm: GenerateRequestBody = {
  fullName: "",
  email: "",
  education: "",
  workExperience: "",
  skills: "",
  jobTitle: "",
  company: "",
  jobDescription: "",
  template: "tech",
  language: "en"
};

export function ResumeForm() {
  const [form, setForm] = useState<GenerateRequestBody>(defaultForm);
  const [result, setResult] = useState<GenerateResponseBody | null>(null);
  const [usageHint, setUsageHint] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const skillsCount = useMemo(() => {
    return form.skills
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean).length;
  }, [form.skills]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "生成失败，请重试。");
      }

      setResult({
        resume: data.resume,
        coverLetter: data.coverLetter,
        atsChecklist: data.atsChecklist || []
      });

      if (data.usage) {
        const { used, limit, plan } = data.usage;
        const limitText = limit === null ? "无限" : `${limit}`;
        setUsageHint(`当前套餐：${plan}，今日使用 ${used}/${limitText}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "生成失败，请重试。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_1.2fr]">
      <section className="card p-5 md:p-6">
        <h2 className="text-xl font-semibold">输入求职信息</h2>
        <p className="mt-2 text-sm text-slate-600">字段尽量完整，AI 输出会更接近真实投递场景。</p>

        <form onSubmit={onSubmit} className="mt-5 grid gap-4">
          <div className="grid gap-2">
            <label className="text-sm font-medium">姓名</label>
            <input
              className="rounded-lg border border-slate-300 px-3 py-2 outline-none ring-blue-500 focus:ring"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
          </div>

          <div className="grid gap-2">
            <label className="text-sm font-medium">邮箱</label>
            <input
              className="rounded-lg border border-slate-300 px-3 py-2 outline-none ring-blue-500 focus:ring"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <div className="grid gap-2">
            <label className="text-sm font-medium">教育经历</label>
            <textarea
              className="min-h-20 rounded-lg border border-slate-300 px-3 py-2 outline-none ring-blue-500 focus:ring"
              required
              value={form.education}
              onChange={(e) => setForm({ ...form, education: e.target.value })}
            />
          </div>

          <div className="grid gap-2">
            <label className="text-sm font-medium">工作经历</label>
            <textarea
              className="min-h-24 rounded-lg border border-slate-300 px-3 py-2 outline-none ring-blue-500 focus:ring"
              required
              value={form.workExperience}
              onChange={(e) => setForm({ ...form, workExperience: e.target.value })}
            />
          </div>

          <div className="grid gap-2">
            <label className="text-sm font-medium">技能（英文逗号分隔）</label>
            <textarea
              className="min-h-16 rounded-lg border border-slate-300 px-3 py-2 outline-none ring-blue-500 focus:ring"
              required
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
            />
            <p className="text-xs text-slate-500">识别到 {skillsCount} 个技能</p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="grid gap-2">
              <label className="text-sm font-medium">职位</label>
              <input
                className="rounded-lg border border-slate-300 px-3 py-2 outline-none ring-blue-500 focus:ring"
                required
                value={form.jobTitle}
                onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium">公司</label>
              <input
                className="rounded-lg border border-slate-300 px-3 py-2 outline-none ring-blue-500 focus:ring"
                required
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="grid gap-2">
              <label className="text-sm font-medium">模板</label>
              <select
                className="rounded-lg border border-slate-300 px-3 py-2 outline-none ring-blue-500 focus:ring"
                value={form.template}
                onChange={(e) => setForm({ ...form, template: e.target.value as GenerateRequestBody["template"] })}
              >
                <option value="tech">科技</option>
                <option value="finance">金融</option>
                <option value="creative">创意</option>
              </select>
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium">语言</label>
              <select
                className="rounded-lg border border-slate-300 px-3 py-2 outline-none ring-blue-500 focus:ring"
                value={form.language}
                onChange={(e) => setForm({ ...form, language: e.target.value as GenerateRequestBody["language"] })}
              >
                {Object.entries(localeLabelMap).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-2">
            <label className="text-sm font-medium">职位描述（JD）</label>
            <textarea
              className="min-h-28 rounded-lg border border-slate-300 px-3 py-2 outline-none ring-blue-500 focus:ring"
              required
              value={form.jobDescription}
              onChange={(e) => setForm({ ...form, jobDescription: e.target.value })}
            />
          </div>

          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={loading}
          >
            {loading ? "生成中..." : "生成简历与求职信"}
          </button>
        </form>

        {usageHint ? <p className="mt-4 text-sm text-slate-600">{usageHint}</p> : null}
        {error ? <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
      </section>

      <section>{result ? <ResultPreview result={result} /> : <EmptyState />}</section>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="card p-8">
      <h3 className="text-xl font-semibold">等待生成结果</h3>
      <p className="mt-3 text-sm text-slate-600">
        提交表单后，这里会展示 Markdown 预览、ATS 检查清单，以及下载按钮。
      </p>
    </div>
  );
}

