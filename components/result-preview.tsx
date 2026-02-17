"use client";

import ReactMarkdown from "react-markdown";
import type { GenerateResponseBody } from "@/lib/types";

type ResultPreviewProps = {
  result: GenerateResponseBody;
};

function downloadText(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function ResultPreview({ result }: ResultPreviewProps) {
  return (
    <section className="grid gap-6">
      <article className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold">简历预览</h2>
          <button
            type="button"
            onClick={() => downloadText("resume.md", result.resume)}
            className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
          >
            下载 Markdown
          </button>
        </div>
        <div className="markdown-body mt-4 prose max-w-none">
          <ReactMarkdown>{result.resume}</ReactMarkdown>
        </div>
      </article>

      <article className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold">求职信预览</h2>
          <button
            type="button"
            onClick={() => downloadText("cover-letter.md", result.coverLetter)}
            className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
          >
            下载 Markdown
          </button>
        </div>
        <div className="markdown-body mt-4 prose max-w-none">
          <ReactMarkdown>{result.coverLetter}</ReactMarkdown>
        </div>
      </article>

      <article className="card p-5">
        <h2 className="text-xl font-semibold">ATS 检查清单</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700">
          {result.atsChecklist.length === 0 ? <li>未返回检查项。</li> : null}
          {result.atsChecklist.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </article>
    </section>
  );
}

