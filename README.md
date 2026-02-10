<div align="center">

# Pet Health SaaS

### Multi-tenant platform for pet healthcare management

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React Native](https://img.shields.io/badge/React_Native-61DAFB?logo=react&logoColor=black)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo_54-000020?logo=expo&logoColor=white)](https://expo.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Clerk](https://img.shields.io/badge/Clerk-6C47FF?logo=clerk&logoColor=white)](https://clerk.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**iOS** | **Android** | **Web**

</div>

---

## About

Pet Health SaaS connects **pet owners** with **veterinary clinics** on a single platform. It digitizes the entire workflow — from booking appointments, managing medical records, to billing and automated notifications.

Built as a **multi-tenant SaaS** where each clinic operates independently with isolated data, role-based access control, and a shared platform managed by system admins.

## Key Features

| Feature | Description |
|---------|-------------|
| **Pet Management** | Profiles, medical history, QR codes, vaccination tracking |
| **Appointment Booking** | Select pet > clinic > service > time slot, cancel/reschedule |
| **Medical Records** | Consultation notes, prescriptions, lab results, file uploads |
| **Staff Dashboard** | Today's schedule, patient management, calendar view |
| **Billing & Invoices** | Create invoices, process payments, PDF export |
| **Multi-Tenant** | Each clinic has isolated data, staff can only access their clinic |
| **Role-Based Access** | 5-tier hierarchy with 25+ granular permissions |

## Architecture

```
  Mobile (Expo/RN)        Web (React/Next)
        |                       |
        +----------+------------+
                   |
            [ Clerk Auth ]  ← JWT + OAuth
                   |
  +------------------------------------+
  |        MOTIA BACKEND               |
  |                                    |
  |  API Steps ─── REST endpoints      |
  |  Event Steps ── Background jobs    |
  |  Cron Steps ─── Scheduled tasks    |
  |                                    |
  |         [ Prisma ORM ]             |
  +----------------+-------------------+
                   |
            [ PostgreSQL ]
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Mobile** | Expo 54, React Native 0.81, Expo Router v6 |
| **Styling** | NativeWind (Tailwind CSS), warm theme `#FF6B35` |
| **State** | Zustand + TanStack React Query |
| **Auth** | Clerk (JWT, Google/Facebook OAuth) |
| **Backend** | Motia (event-driven workflow framework) |
| **Database** | PostgreSQL + Prisma ORM |
| **Validation** | Zod (shared schemas, frontend + backend) |
| **Language** | TypeScript end-to-end |

## Project Structure

```
pet-health-saas/
├── health-system-saas/       # Backend API
│   ├── src/
│   │   ├── appointments/     # Appointment endpoints (7 APIs)
│   │   ├── auth/             # Authentication (6 APIs)
│   │   ├── clinics/          # Clinic management (8 APIs)
│   │   ├── invoices/         # Billing (7 APIs)
│   │   ├── medical-records/  # Medical records (8 APIs)
│   │   ├── pets/             # Pet management (6 APIs)
│   │   ├── vaccinations/     # Vaccination tracking (5 APIs)
│   │   ├── search/           # Search endpoints (4 APIs)
│   │   ├── services/         # Business logic layers
│   │   ├── middlewares/      # Auth middleware + JWT cache
│   │   └── webhooks/         # Clerk webhook sync
│   └── prisma/               # Schema + migrations
│
├── pet-healthcare-app/       # Mobile App
│   ├── app/                  # Screens (Expo Router file-based)
│   │   ├── (auth)/           # Login, signup, forgot password
│   │   ├── (tabs)/           # Main navigation (home, pets, appointments)
│   │   ├── clinics/          # Clinic directory
│   │   ├── records/          # Medical records viewer
│   │   └── profile/          # User settings
│   ├── components/           # UI components (Button, Card, Avatar...)
│   ├── lib/                  # API client, hooks, stores, types
│   └── constants/            # Colors, config, enums
│
├── PLAN.md                   # Product roadmap & KPIs
├── ARCHITECTURE.md           # System architecture & design decisions
└── TASKS.md                  # Task breakdown by milestone
```

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL
- [Clerk](https://clerk.com/) account (free tier works)
- iOS Simulator / Android Emulator / Expo Go

### 1. Clone & Install

```bash
git clone https://github.com/rongvangc/pet-health-saas.git
cd pet-health-saas
```

### 2. Backend Setup

```bash
cd health-system-saas
npm install
cp .env.example .env
# Edit .env: add CLERK_SECRET_KEY, DATABASE_URL, CLERK_WEBHOOK_SECRET
npx prisma migrate dev
npm run dev                  # http://localhost:3001
```

### 3. Mobile Setup

```bash
cd pet-healthcare-app
npm install --legacy-peer-deps
cp .env.example .env
# Edit .env: add EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY, EXPO_PUBLIC_API_URL
npm start
# Press: w (web) | i (iOS) | a (Android)
```

## User Roles

| Role | Access Level |
|------|-------------|
| **System Admin** | Full platform access, manage all clinics |
| **Clinic Owner** | Manage own clinic, staff, analytics, billing |
| **Vet** | Diagnose, prescribe, write medical records |
| **Receptionist** | Appointments, check-in, billing |
| **Pet Owner** | Book appointments, view records, payments |

## Progress

| Component | Status | Details |
|-----------|--------|---------|
| Backend APIs | **78%** (56/72) | 8 service layers, ~8,500 LOC |
| Mobile App | **~35%** Phase 1 | Setup, API client, stores, base UI |
| Database & Auth | **Done** | Prisma + PostgreSQL, Clerk JWT |
| Remaining | 16 APIs + 2 cron + 4 events | Notifications, Analytics |

> See [PLAN.md](PLAN.md) | [ARCHITECTURE.md](ARCHITECTURE.md) | [TASKS.md](TASKS.md) for full details.

## Documentation

| Document | Description |
|----------|------------|
| [PLAN.md](PLAN.md) | Product vision, 4-phase roadmap, KPIs, risks |
| [ARCHITECTURE.md](ARCHITECTURE.md) | System design, auth flow, RBAC, multi-tenancy |
| [TASKS.md](TASKS.md) | 6 milestones, 53 tasks, effort estimates |

## License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">

Built with coffee and love for pets

</div>
