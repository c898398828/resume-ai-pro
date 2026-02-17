export type Locale = "en" | "nl" | "de";
export type Template = "tech" | "finance" | "creative";

export type GenerateRequestBody = {
  fullName: string;
  email: string;
  education: string;
  workExperience: string;
  skills: string;
  jobTitle: string;
  company: string;
  jobDescription: string;
  template: Template;
  language: Locale;
};

export type GenerateResponseBody = {
  resume: string;
  coverLetter: string;
  atsChecklist: string[];
};

export type UsageInfo = {
  plan: "free" | "pro";
  used: number;
  limit: number | null;
  allowed: boolean;
};

export type GenerationLog = {
  id: string;
  created_at: string;
  language: string;
  template: string;
  job_title: string;
  company: string;
  usage_key: string;
};

