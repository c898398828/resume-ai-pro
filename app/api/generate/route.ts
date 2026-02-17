import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import OpenAI from "openai";
import { buildPrompt } from "@/lib/prompts";
import { getPlanAndUsage, incrementUsageAndLog } from "@/lib/usage";
import type { GenerateRequestBody, GenerateResponseBody } from "@/lib/types";
import { env } from "@/lib/env";

const openai = env.OPENAI_API_KEY ? new OpenAI({ apiKey: env.OPENAI_API_KEY }) : null;

export async function POST(request: Request) {
  if (!openai) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY 未配置，请先设置环境变量。" },
      { status: 500 }
    );
  }

  const body = (await request.json().catch(() => null)) as GenerateRequestBody | null;
  if (!body) {
    return NextResponse.json({ error: "请求体无效。" }, { status: 400 });
  }

  const { userId } = auth();
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const usageKey = userId ? `user:${userId}` : `anon:${ip}`;

  const usage = await getPlanAndUsage({ userId, usageKey });
  if (!usage.allowed) {
    return NextResponse.json(
      {
        error: `已达到今日免费生成上限（${usage.limit} 次）。请升级 Pro 获取无限次数。`,
        usage
      },
      { status: 402 }
    );
  }

  const prompt = buildPrompt(body);
  const model = env.OPENAI_MODEL || "gpt-4o";

  const aiResponse = await openai.responses.create({
    model,
    temperature: 0.3,
    input: [
      {
        role: "system",
        content:
          "You are a senior resume strategist. Output strict JSON with keys resume, coverLetter, atsChecklist."
      },
      {
        role: "user",
        content: prompt
      }
    ]
  });

  const text = aiResponse.output_text?.trim();
  if (!text) {
    return NextResponse.json({ error: "AI 未返回内容，请重试。" }, { status: 502 });
  }

  let parsed: { resume: string; coverLetter: string; atsChecklist: string[] };
  try {
    parsed = JSON.parse(text);
  } catch {
    return NextResponse.json(
      { error: "AI 返回格式异常，请重试。", rawOutput: text.slice(0, 500) },
      { status: 502 }
    );
  }

  const responsePayload: GenerateResponseBody = {
    resume: parsed.resume || "",
    coverLetter: parsed.coverLetter || "",
    atsChecklist: Array.isArray(parsed.atsChecklist) ? parsed.atsChecklist : []
  };

  const updatedUsage = await incrementUsageAndLog({
    userId,
    usageKey,
    input: body,
    output: responsePayload
  });

  return NextResponse.json({
    ...responsePayload,
    usage: updatedUsage
  });
}

