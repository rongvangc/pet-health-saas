# Pet Healthcare SaaS - Architecture

## 1. System Overview

Multi-tenant SaaS platform quan ly suc khoe thu cung voi 2 platforms:

- **Backend API** (`health-system-saas`) -- Event-driven backend, platform-agnostic
- **Mobile App** (`pet-healthcare-app`) -- React Native app, Vietnamese-first UI

Tat ca roles deu co the dang nhap ca web lan mobile. Backend chi check role + permissions, khong phan biet platform.

## 2. Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                             │
│                                                                 │
│   ┌──────────────────┐          ┌──────────────────┐            │
│   │   Mobile App     │          │   Web Portal     │            │
│   │  (Expo + RN)     │          │  (React/Next)    │            │
│   │  @clerk/expo     │          │  @clerk/react    │            │
│   └────────┬─────────┘          └────────┬─────────┘            │
└────────────┼─────────────────────────────┼──────────────────────┘
             │                             │
             │      ┌──────────────┐       │
             └─────►│    Clerk     │◄──────┘
                    │  Auth Server │
                    │  (JWT + OAuth)│
                    └──────┬───────┘
                           │ JWT Token
                           ▼
┌──────────────────────────────────────────────────────────────────┐
│                      BACKEND LAYER (Motia)                       │
│                                                                  │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────────┐      │
│  │ Auth        │  │ API Steps    │  │ Event Steps        │      │
│  │ Middleware   │  │ (HTTP)       │  │ (Background)       │      │
│  │ ┌─────────┐ │  │              │  │                    │      │
│  │ │Verify   │ │  │ /auth/*      │  │ Webhooks (Clerk)   │      │
│  │ │JWT +    │ │  │ /appointments│  │ Notifications      │      │
│  │ │Cache    │ │  │ /pets        │  │ Order Processing   │      │
│  │ └─────────┘ │  │ /clinics     │  │                    │      │
│  └─────────────┘  └──────────────┘  └────────────────────┘      │
│                          │                                       │
│                    ┌─────▼──────┐                                │
│                    │  Prisma    │                                │
│                    │  ORM       │                                │
│                    └─────┬──────┘                                │
└──────────────────────────┼───────────────────────────────────────┘
                           │
                    ┌──────▼──────┐
                    │ PostgreSQL  │
                    │  Database   │
                    └─────────────┘
```

## 3. Tech Stack

| Layer | Technology | Details |
|-------|-----------|---------|
| **Mobile App** | Expo 54 + React Native 0.81 | File-based routing (Expo Router v6) |
| **Styling** | NativeWind (Tailwind CSS) | Warm theme, orange accent (#FF6B35) |
| **State** | Zustand + React Query | Client state + server cache |
| **Auth Provider** | Clerk | JWT tokens, OAuth (Google/Facebook) |
| **Backend** | Motia v0.17.14-beta | Event-driven workflow framework |
| **Runtime** | Node.js (ESM) | TypeScript |
| **Database** | PostgreSQL + Prisma | Multi-tenant schema |
| **Webhook** | Svix (via Clerk) | User/org event sync |

## 4. Role & Permission System

### 4.1 Role Hierarchy (cao den thap)

1. **SYSTEM_ADMIN** -- Quan ly toan bo platform, truy cap tat ca clinics
2. **CLINIC_OWNER** -- Quan ly clinic cua minh, staff, settings, analytics
3. **VET** -- Bac si thu y: kham benh, chan doan, ke don
4. **RECEPTIONIST** -- Le tan: appointments, billing, check-in
5. **PET_OWNER** -- Chu pet: dat lich, xem ho so, thanh toan

### 4.2 Permission Matrix

| Permission | SYS_ADMIN | CLINIC_OWNER | VET | RECEPTIONIST | PET_OWNER |
|-----------|:---------:|:------------:|:---:|:------------:|:---------:|
| MANAGE_SYSTEM | x | | | | |
| VIEW_ALL_CLINICS | x | | | | |
| CREATE/DELETE_CLINIC | x | | | | |
| MANAGE_CLINIC | x | x | | | |
| MANAGE_STAFF | x | x | | | |
| VIEW_CLINIC_ANALYTICS | x | x | | | |
| PRESCRIBE_MEDICATION | | | x | | |
| DIAGNOSE | | | x | | |
| WRITE_MEDICAL_RECORDS | | | x | | |
| MANAGE_APPOINTMENTS | | | x | x | |
| BOOK_APPOINTMENT | | | | x | x |
| VIEW_APPOINTMENTS | | | x | x | x |
| MANAGE_ALL_PETS | | | x | x | |
| MANAGE_OWN_PETS | | | | | x |
| MANAGE_BILLING | | x | | x | |
| VIEW_OWN_BILLING | | | | | x |

## 5. Authentication Flow

1. Client dang nhap qua **Clerk SDK** (mobile: `@clerk/clerk-expo`, web: `@clerk/clerk-react`)
2. Clerk tra ve **JWT token** chua user info + metadata
3. Client gui request voi header `Authorization: Bearer <token>`
4. Backend **Auth Middleware** xu ly:
   - Check in-memory cache (TTL: 5 phut) -- neu hit, tra ve user ngay
   - Neu miss, verify token voi Clerk API
   - Parse role tu `publicMetadata`, map permissions tu role
   - Check banned status
   - Cache token, attach user object vao request
5. Request duoc xu ly boi API step tuong ung

**Clerk Webhooks** dong bo user events (`user.created`, `user.updated`, `user.deleted`, `organization.*`) vao PostgreSQL qua Svix signature verification.

## 6. Multi-Tenancy Model

```
Platform (SYSTEM_ADMIN)
  └── Clinic A (CLINIC_OWNER)
      ├── VET 1, VET 2
      ├── RECEPTIONIST 1
      └── Patients (PET_OWNERs)
  └── Clinic B (CLINIC_OWNER)
      └── ...
```

**Clinic Isolation Rules:**
- Moi clinic co du lieu rieng biet (isolated data)
- Staff chi truy cap clinic cua minh (theo `clinicId`/`clinicIds`)
- SYSTEM_ADMIN truy cap tat ca clinics
- PET_OWNER chi thay clinic ho dang ky
- Clerk Organizations map 1:1 voi Clinics

## 7. API Structure

**Base URL:** `localhost:3001` (dev) | `api.yourdomain.com` (prod)

| Category | Method | Endpoint | Access |
|----------|--------|----------|--------|
| **Auth** | POST | `/auth/signup` | Public |
| | GET | `/auth/me` | All authenticated |
| | POST | `/auth/check-permissions` | All authenticated |
| | PATCH | `/auth/users/:userId` | CLINIC_OWNER, SYS_ADMIN |
| **Appointments** | GET | `/appointments` | All authenticated (filtered by role) |
| | POST | `/appointments` | PET_OWNER, RECEPTIONIST |
| **Pets** | GET | `/pets` | All authenticated (filtered by role) |
| **Clinics** | GET | `/clinics` | All authenticated |
| **Webhooks** | POST | `/api/webhooks/clerk` | Clerk (Svix signed) |

**Response Codes:** 200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 500 Server Error

## 8. Key Design Principles

- **Platform-agnostic API** -- Backend khong phan biet web vs mobile, cung endpoints cho ca hai
- **RBAC + Permission-based** -- Access control chi dua tren role va permissions, khong co `userType` field
- **UI renders by role** -- Frontend chiu trach nhiem hien thi features theo role cua user
- **Event-driven architecture** -- Motia framework voi API Steps (HTTP), Event Steps (background), Cron Steps (scheduled)
- **Clinic isolation** -- Multi-tenant data separation theo clinicId
- **Token caching** -- In-memory cache JWT 5 phut, giam Clerk API calls tu ~200ms xuong ~1ms
- **Webhook sync** -- Clerk events tu dong dong bo vao database
- **Type-safe** -- TypeScript end-to-end, Zod schema validation, Prisma type-safe queries
- **Infrastructure-level concerns** -- Rate limiting, CORS xu ly o infrastructure (Nginx/CloudFlare), khong trong code
