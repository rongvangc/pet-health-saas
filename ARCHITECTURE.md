# Pet Healthcare SaaS - Kiến Trúc Hệ Thống

## 1. Tổng Quan

Nền tảng SaaS multi-tenant quản lý sức khỏe thú cưng, gồm 2 thành phần chính:

- **Backend API** (`health-system-saas`) -- Event-driven backend, platform-agnostic
- **Mobile App** (`pet-healthcare-app`) -- React Native app, giao diện tiếng Việt

Backend không phân biệt platform (web/mobile) -- chỉ kiểm tra role + permissions.

## 2. Sơ Đồ Kiến Trúc

```
  Mobile App (Expo/RN)          Web Portal (React/Next)
        │                              │
        └──────────┐    ┌─────────────┘
                   ▼    ▼
              ┌──────────────┐
              │  Clerk Auth  │  ← JWT + OAuth (Google/Facebook)
              └──────┬───────┘
                     │ Bearer Token
                     ▼
  ┌──────────────────────────────────────────────┐
  │           MOTIA BACKEND (Event-driven)       │
  │                                              │
  │  Auth Middleware ──► API Steps (HTTP)         │
  │  (JWT verify +      ├─ /auth/*               │
  │   cache 5min)       ├─ /appointments         │
  │                     ├─ /pets, /clinics        │
  │                     └─ /api/webhooks/clerk    │
  │                                              │
  │  Event Steps ────── Webhook sync, Notif,     │
  │  (Background)       Order processing         │
  │                                              │
  │  Cron Steps ─────── Scheduled tasks          │
  │                                              │
  │           Prisma ORM                         │
  └──────────────┬───────────────────────────────┘
                 │
          ┌──────▼──────┐
          │ PostgreSQL  │
          └─────────────┘
```

## 3. Tech Stack

| Tầng | Công nghệ | Chi tiết |
|------|-----------|----------|
| Mobile | Expo 54 + RN 0.81 | File-based routing (Expo Router v6) |
| Styling | NativeWind | Warm theme, accent #FF6B35 |
| State | Zustand + React Query | Client state + server cache |
| Auth | Clerk | JWT, OAuth, Svix webhooks |
| Backend | Motia v0.17.14-beta | Event-driven workflow framework |
| Runtime | Node.js (ESM) | TypeScript end-to-end |
| Database | PostgreSQL + Prisma | Multi-tenant schema |

## 4. Auth & RBAC

### Luồng xác thực

1. Client đăng nhập qua **Clerk SDK** (`@clerk/clerk-expo` / `@clerk/clerk-react`)
2. Clerk trả về **JWT token** chứa user info + metadata
3. Client gửi request với header `Authorization: Bearer <token>`
4. Auth Middleware: kiểm tra cache (TTL 5 phút) → nếu miss, verify với Clerk API → parse role từ `publicMetadata` → map permissions → attach user vào request
5. **Clerk Webhooks** (Svix) tự động đồng bộ `user.*` và `organization.*` events vào PostgreSQL

### Phân quyền theo Role (cao → thấp)

| Role | Mô tả | Quyền chính |
|------|--------|-------------|
| **SYSTEM_ADMIN** | Quản trị toàn hệ thống | Truy cập mọi clinic, quản lý platform |
| **CLINIC_OWNER** | Chủ phòng khám | Quản lý staff, settings, analytics, billing |
| **VET** | Bác sĩ thú y | Khám bệnh, chẩn đoán, kê đơn, medical records |
| **RECEPTIONIST** | Lễ tân | Quản lý lịch hẹn, check-in, billing |
| **PET_OWNER** | Chủ thú cưng | Đặt lịch, xem hồ sơ, thanh toán |

Hệ thống sử dụng **permission-based access control** -- mỗi role được map với tập permissions cụ thể, không dùng `userType`.

## 5. Multi-Tenancy

```
Platform (SYSTEM_ADMIN)
  ├── Clinic A (CLINIC_OWNER)
  │   ├── VET 1, VET 2, RECEPTIONIST 1
  │   └── Patients (PET_OWNERs)
  └── Clinic B (CLINIC_OWNER)
      └── ...
```

**Nguyên tắc cách ly dữ liệu:**
- Mỗi clinic có dữ liệu riêng biệt, truy vấn luôn filter theo `clinicId`
- Staff chỉ truy cập clinic mình thuộc về
- SYSTEM_ADMIN truy cập toàn bộ, PET_OWNER chỉ thấy clinic đã đăng ký
- **Clerk Organizations** map 1:1 với Clinics

## 6. Nhóm API

| Nhóm | Mô tả | Truy cập |
|------|--------|----------|
| **Auth** | Đăng ký, profile, phân quyền | Public / Authenticated |
| **Appointments** | Quản lý lịch hẹn | Filtered theo role |
| **Pets** | Quản lý thú cưng | Filtered theo role |
| **Clinics** | Thông tin phòng khám | Authenticated |
| **Webhooks** | Clerk event sync | Clerk (Svix signed) |

**Response codes:** 200, 201, 400, 401, 403, 404, 500

## 7. Nguyên Tắc Thiết Kế

- **Platform-agnostic API** -- Cùng endpoints cho web và mobile
- **Event-driven** -- 3 loại steps: API (HTTP), Event (background), Cron (scheduled)
- **RBAC thuần permission** -- UI render theo role, backend check permission
- **Clinic isolation** -- Multi-tenant tách biệt theo `clinicId`
- **Token caching** -- Cache JWT 5 phút, giảm latency từ ~200ms xuống ~1ms
- **Type-safe** -- TypeScript + Zod validation + Prisma type-safe queries
- **Infra-level concerns** -- Rate limiting, CORS xử lý ở tầng Nginx/CloudFlare
