import type { GenerateRequestBody } from "@/lib/types";

const templateToneMap: Record<GenerateRequestBody["template"], string> = {
  tech: "Use concise, impact-first bullet points with engineering metrics.",
  finance: "Use precise business language and quantify ownership, risk, and results.",
  creative: "Use distinctive but professional wording that still remains ATS-safe."
};

const languageMap: Record<GenerateRequestBody["language"], string> = {
  en: "English",
  nl: "Dutch",
  de: "German"
};

export function buildPrompt(body: GenerateRequestBody): string {
  return [
    "Create ATS-ready resume and cover letter in strict JSON.",
    `Output language: ${languageMap[body.language]}.`,
    `Template tone: ${templateToneMap[body.template]}`,
    "Return JSON shape:",
    '{ "resume": "markdown", "coverLetter": "markdown", "atsChecklist": ["item1"] }',
    "Resume must include: Summary, Skills, Experience, Education.",
    "Cover letter must be 180-250 words and reference company + role directly.",
    "ATS checklist should have 6-10 short actionable items.",
    "Candidate data:",
    `Full Name: ${body.fullName}`,
    `Email: ${body.email}`,
    `Education: ${body.education}`,
    `Work Experience: ${body.workExperience}`,
    `Skills: ${body.skills}`,
    "Target role:",
    `Job Title: ${body.jobTitle}`,
    `Company: ${body.company}`,
    `Job Description: ${body.jobDescription}`
  ].join("\n");
}

