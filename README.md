# ResumeAI Pro

基于 `design.md` 需求实现的 MVP + 部分 V1 功能，技术栈为 Next.js + OpenAI + Clerk + Supabase。

## 已实现功能

- 首页表单：个人信息 + JD 输入。
- AI 生成：简历 Markdown、求职信 Markdown、ATS 清单。
- 模板与语言：`tech/finance/creative`，`en/nl/de`。
- 限次逻辑：匿名 1 次/天，登录 3 次/天，Pro 无限。
- 数据存储：Supabase 记录生成日志。
- Dashboard：登录用户查看最近生成历史。
- SEO：默认标题与描述已配置。

## 本地运行

1. 安装依赖

```bash
npm install
```

2. 配置环境变量

```bash
cp .env.example .env.local
```

填写以下必要值：

- `OPENAI_API_KEY`
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

3. 初始化数据库

在 Supabase SQL Editor 执行：`supabase/schema.sql`

4. 启动

```bash
npm run dev
```

访问 `http://localhost:3000`

## 后续建议（按 design.md）

- 接入 Stripe Checkout 和 webhook，同步 `profiles.plan`。
- 增加 PDF/Word 导出。
- 增加分享链接、邮件发送、PostHog 事件追踪。
- 增加 LinkedIn OAuth 导入。

