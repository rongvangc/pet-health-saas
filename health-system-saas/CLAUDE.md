# Pet Healthcare SaaS - Backend (Motia)

## Project Documentation

Tài liệu chính nằm ở thư mục gốc `../`:

- **[../PLAN.md](../PLAN.md)** - Product roadmap, feature phases, progress, KPIs
- **[../ARCHITECTURE.md](../ARCHITECTURE.md)** - System architecture, tech stack, role/permission matrix, auth flow, multi-tenancy
- **[../TASKS.md](../TASKS.md)** - Task breakdown theo priority (P0-P3), effort estimates

Đọc 3 file trên trước khi bắt đầu code để hiểu context toàn bộ hệ thống.

## Motia Framework

This project uses **Motia** - event-driven, type-safe backend framework.

### Motia Guides

Đọc guides trong `.cursor/rules/` trước khi viết code:

**Configuration** (`.cursor/rules/motia/`):
- `motia-config.mdc` - Project setup, package.json, plugin naming

**Step Types** (`.cursor/rules/motia/`):
- `api-steps.mdc`, `event-steps.mdc`, `cron-steps.mdc`

**Features** (`.cursor/rules/motia/`):
- `state-management.mdc`, `middlewares.mdc`, `realtime-streaming.mdc`
- `virtual-steps.mdc`, `ui-steps.mdc`

**Architecture** (`.cursor/architecture/`):
- `architecture.mdc`, `error-handling.mdc`

### Claude Code Subagent

`motia-developer` subagent trong `.claude/agents/` tự động reference tất cả cursor rules.

Sử dụng: `/agents` > select `motia-developer`

### Key Commands

```bash
npm run dev              # Dev server (hot reload)
npm run start            # Production server
npx motia generate-types # Regenerate TypeScript types
```

### Critical Rules

- Motia discovers steps from `/src` folder
- File naming: `*.step.ts` (kebab-case) hoặc `*_step.py` (snake_case)
- `package.json` phải có `"type": "module"`
- Chạy `npx motia generate-types` sau khi thay đổi config
- Không implement rate limiting/CORS trong code (infrastructure handles)
