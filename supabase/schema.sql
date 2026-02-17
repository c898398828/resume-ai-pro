create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text unique not null,
  email text,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.generation_logs (
  id uuid primary key default gen_random_uuid(),
  usage_key text not null,
  clerk_user_id text,
  language text,
  template text,
  job_title text,
  company text,
  input_payload jsonb not null,
  output_payload jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_generation_logs_usage_key_created_at
  on public.generation_logs (usage_key, created_at desc);

create index if not exists idx_generation_logs_clerk_user_id_created_at
  on public.generation_logs (clerk_user_id, created_at desc);

