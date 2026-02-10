# Pet Healthcare SaaS - Backend API

Multi-tenant backend cho hệ thống quản lý sức khỏe thú cưng.

## Tech Stack

| Component | Technology |
|-----------|-----------|
| Framework | Motia v0.17.14-beta (event-driven workflows) |
| Runtime | Node.js, TypeScript, ESM |
| Auth | Clerk (JWT + OAuth) |
| Database | PostgreSQL + Prisma |
| Validation | Zod |

## Quick Start

```bash
npm install
cp .env.example .env    # Add CLERK_SECRET_KEY, DATABASE_URL
npm run dev              # http://localhost:3001
```

## Commands

```bash
npm run dev              # Dev server (hot reload)
npm run start            # Production server
npm run build            # Build for production
npx motia generate-types # Regenerate TypeScript types
npx prisma migrate dev   # Run database migrations
npx prisma studio        # Database GUI
```

## Project Structure

```
src/
├── api/           # API endpoints (*.step.ts)
├── auth/          # Authentication endpoints
├── constants/     # Roles, permissions
├── lib/           # Prisma client, utilities
├── services/      # Business logic (8 service layers)
├── webhooks/      # Clerk webhook handler
├── events/        # Event subscribers (TODO)
└── cron/          # Scheduled jobs (TODO)
```

## Status

56/72 APIs complete (78%). Xem [../PLAN.md](../PLAN.md), [../ARCHITECTURE.md](../ARCHITECTURE.md), [../TASKS.md](../TASKS.md) để biết chi tiết.

## Environment Variables

```bash
CLERK_SECRET_KEY=sk_test_...     # Required
CLERK_WEBHOOK_SECRET=whsec_...   # Required for webhooks
DATABASE_URL=postgresql://...     # Required
PORT=3001                         # Optional
```

## License

MIT
