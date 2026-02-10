# PLAN.md - Pet Healthcare Platform

## 1. Product Vision

Mobile + Web platform quan ly suc khoe thu cung, ket noi Pet Owners va Clinic Staff tren mot he thong duy nhat. Backend multi-tenant (Motia + Prisma + Clerk), mobile app (React Native + Expo), ho tro iOS/Android/Web. Muc tieu: so hoa toan bo quy trinh tu dat lich kham, quan ly ho so benh an, den thanh toan va thong bao tu dong.

## 2. Target Users

| Role | Mo ta | Chuc nang chinh |
|------|-------|-----------------|
| **Pet Owner** | Chu thu cung (B2C) | Quan ly pet, dat lich kham, xem ho so benh an, thanh toan |
| **Receptionist** | Le tan phong kham | Check-in, dat lich, lap hoa don |
| **Vet** | Bac si thu y | Kham benh, ke don, ghi chep y te |
| **Clinic Owner** | Chu phong kham | Quan ly nhan su, dich vu, bao cao |
| **System Admin** | Quan tri he thong | Quan ly toan bo platform, all clinics |

## 3. Feature Roadmap

### Phase 1: Foundation & Authentication -- DANG TRIEN KHAI

**Muc tieu:** Setup project, design system, auth flow hoan chinh.

| Feature | Backend | Mobile | Ghi chu |
|---------|---------|--------|---------|
| Project setup, config | Done | Done | Expo 54, Motia, NativeWind |
| Design system (UI components) | -- | Done | Button, Input, Card, Avatar, Badge, Loading, EmptyState |
| API client + interceptors | -- | Done | Axios, JWT, auto refresh |
| Zustand + React Query | -- | Done | Auth store, App store |
| Clerk authentication | Done | In progress | Login, signup, email verify, Google/Facebook OAuth |
| Role-based middleware | Done | -- | 5-tier hierarchy, 25+ permissions |
| Token caching (5min TTL) | Done | -- | Giam 95% Clerk API calls |
| Auth screens (login/signup) | -- | TODO | React Hook Form + Zod |
| Onboarding flow | -- | TODO | Welcome, role selection, add first pet |

**Tien do Phase 1:** Backend ~95% | Mobile ~35%

---

### Phase 2: Core Pet Owner Features

**Muc tieu:** Pet management, appointment booking, medical records viewer.

| Feature | Backend | Mobile | Ghi chu |
|---------|---------|--------|---------|
| Pet CRUD (create/read/update/delete) | Done (6 APIs) | TODO | Species, breed, photo, QR code |
| Pet medical history timeline | Done | TODO | Filter by pet, record type |
| Appointment booking | Done (7 APIs) | TODO | Chon pet > clinic > service > date/time |
| Appointment cancel/reschedule | Done | TODO | Check-in, status tracking |
| Medical records viewer | Done (8 APIs) | TODO | Consultation, vaccine, prescription, lab results |
| Clinic search & directory | Done (6 APIs) | TODO | Search, filter, clinic detail |
| Owner home dashboard | -- | TODO | Quick actions, upcoming appointments, reminders |
| Owner profile & settings | -- | TODO | Edit profile, notifications, theme |

**Tien do Phase 2:** Backend ~90% | Mobile 0%

---

### Phase 3: Staff Features

**Muc tieu:** Dashboard cho staff, patient management, calendar view.

| Feature | Backend | Mobile | Ghi chu |
|---------|---------|--------|---------|
| Staff dashboard (today's schedule) | Done | TODO | Stats, next appointment, check-in |
| Patient management | Done | TODO | Search, filter, pet detail, owner contact |
| Consultation notes & prescriptions | Done | TODO | VET-only, medical record form |
| Vital signs & lab results | Done | TODO | Upload, update, view |
| Calendar view (week/month) | Done | TODO | Color-coded by type, filter by vet |
| Billing & invoices | Done (7 APIs) | TODO | Create, payment, PDF, stats |

**Tien do Phase 3:** Backend ~85% | Mobile 0%

---

### Phase 4: Advanced Features

**Muc tieu:** Notifications, payments, analytics, offline mode.

| Feature | Backend | Mobile | Ghi chu |
|---------|---------|--------|---------|
| Push notifications (Expo) | TODO (6 APIs) | TODO | Appointment reminders, vaccine due, lab ready |
| Notification preferences | TODO | TODO | Email, SMS, push, in-app |
| Payment integration | Partial | TODO | Stripe/Momo/VNPay |
| Analytics & reports | TODO (6 APIs) | TODO | Appointment metrics, revenue, demographics |
| Daily/weekly cron jobs | TODO (2 cron) | -- | Reminders, clinic reports |
| Event subscribers | TODO (4 handlers) | -- | Appointment, vaccine, invoice, clinic events |
| Offline mode | -- | TODO | Partial data cache |
| Biometric auth (Face ID/Touch ID) | -- | TODO | SecureStore integration |

**Tien do Phase 4:** Backend ~20% | Mobile 0%

## 4. Current Progress Summary

| Component | Tien do | Chi tiet |
|-----------|---------|----------|
| **Backend (health-system-saas)** | **78%** (56/72 APIs) | 8 service layers, ~8,500 LOC |
| **Mobile (pet-healthcare-app)** | **~35%** Phase 1 | Setup, API client, stores, base UI done |
| **Database** | Done | Prisma schema, PostgreSQL, migrations |
| **Auth system** | Done | Clerk JWT, role-based, multi-tenant |
| **Remaining backend** | 16 APIs + 2 cron + 4 event handlers | Notifications (6), Analytics (6), Events (4) |

### Tech Stack Summary

| Layer | Technology |
|-------|-----------|
| Mobile | Expo 54, React Native, TypeScript, NativeWind, Expo Router v6 |
| State | Zustand + React Query |
| Auth | Clerk (JWT, OAuth) |
| Backend | Motia v0.17.14-beta, Node.js, ESM |
| Database | Prisma + PostgreSQL |
| Validation | Zod (both frontend + backend) |

## 5. KPIs / Success Metrics

**User Engagement:**
- DAU / MAU ratio, session duration, retention (D1/D7/D30)

**Feature Adoption:**
- Appointments booked / week, pets added / user, medical records viewed

**Business:**
- Signup-to-first-appointment conversion rate, churn rate, ARPU

**Technical:**
- API response time < 200ms, app launch < 2s, crash rate < 0.5%

## 6. Risks & Blockers

| Risk | Impact | Mitigation |
|------|--------|-----------|
| Clerk mobile integration (OAuth deep links) | High | Test early, fallback to email-only |
| Image upload flow chua test | Medium | Test with backend truoc khi build UI |
| Push notifications config | Medium | Setup Expo Notifications som |
| Backend APIs con thieu (16 APIs) | Medium | Prioritize theo mobile needs |
| React version gap (legacy-peer-deps) | Low | Monitor, upgrade khi stable |

---

**Last Updated:** 2026-02-10
**Version:** 2.0
