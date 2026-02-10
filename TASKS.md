# TASKS.md - Pet Healthcare System

> **Last Updated:** 2026-02-10
> **Backend:** 56/72 APIs (78%) | **Mobile:** ~35% Phase 1
> Priority: P0 (Critical) > P1 (High) > P2 (Medium) > P3 (Low)
> Effort: S (1-2h) | M (3-5h) | L (6h+)

---

## 1. Backend Tasks (health-system-saas)

### Notifications System (6 APIs)

- [ ] **[P0][M]** Tao notification service (`src/services/notifications/index.ts`)
- [ ] **[P0][S]** `POST /notifications/send` - Gui notification cho user
- [ ] **[P0][S]** `GET /notifications` - Danh sach notification cua user
- [ ] **[P1][S]** `PATCH /notifications/:id/read` - Danh dau da doc
- [ ] **[P1][S]** `GET /notifications/preferences` - Lay notification preferences
- [ ] **[P1][S]** `PATCH /notifications/preferences` - Cap nhat preferences
- [ ] **[P2][S]** `POST /notifications/:id/unsubscribe` - Huy dang ky notification

### Analytics & Reports System (6 APIs)

- [ ] **[P1][M]** Tao analytics service (`src/services/analytics/index.ts`)
- [ ] **[P1][S]** `GET /analytics/appointments` - Thong ke lich hen
- [ ] **[P1][S]** `GET /analytics/revenue` - Bao cao doanh thu
- [ ] **[P2][S]** `GET /analytics/pets` - Thong ke thu cung (demographics)
- [ ] **[P2][S]** `GET /analytics/services` - Dich vu pho bien
- [ ] **[P2][S]** `GET /analytics/diagnoses` - Chan doan thuong gap
- [ ] **[P2][M]** `GET /reports/export` - Xuat bao cao (CSV/JSON)

### Event Subscribers (4 handlers)

- [ ] **[P1][M]** `appointment-reminder.step.ts` - Nhac lich hen (24h & 1h truoc)
- [ ] **[P1][M]** `vaccination-reminder.step.ts` - Nhac lich tiem phong
- [ ] **[P2][S]** `invoice-notifications.step.ts` - Thong bao hoa don/thanh toan
- [ ] **[P2][S]** `clinic-notifications.step.ts` - Thong bao lien quan phong kham

### Cron Jobs (2 jobs)

- [ ] **[P1][M]** `daily-reminders.cron.step.ts` - Nhac lich hen hang ngay (8 AM)
- [ ] **[P2][M]** `weekly-reports.cron.step.ts` - Bao cao tuan (Monday 9 AM)

### Infrastructure & Security

- [ ] **[P1][M]** Rate limiting cho tat ca API endpoints
- [ ] **[P1][M]** Audit logging cho compliance (ghi log moi thao tac)
- [ ] **[P2][S]** Request validation middleware cho tat ca inputs
- [ ] **[P3][S]** Chay `npm run generate-types` va verify endpoints

---

## 2. Mobile Tasks (pet-healthcare-app)

### Phase 1 - Authentication (con lai)

- [ ] **[P0][M]** Tao auth screens: Login, Signup, Forgot Password
- [ ] **[P0][M]** Tich hop Clerk authentication (OAuth, deep links)
- [ ] **[P0][S]** Onboarding flow: Welcome, Role selection, Add first pet
- [ ] **[P0][S]** Route protection (auth check, role-based redirect)
- [ ] **[P0][S]** Auth persistence voi SecureStore + auto-login

### Phase 2 - Pet Owner Features

#### Home Dashboard
- [ ] **[P0][M]** Owner home screen: Quick actions, upcoming appointments
- [ ] **[P1][S]** Health reminders (vaccination due, checkups)
- [ ] **[P2][S]** Recent activity feed

#### Pet Management
- [ ] **[P0][M]** Pet list screen voi photos va filter
- [ ] **[P0][M]** Add/Edit pet form (species, breed, DOB, weight, allergies)
- [ ] **[P1][S]** Pet detail page voi medical alert badges
- [ ] **[P2][S]** Pet photo upload (camera/gallery)
- [ ] **[P3][S]** Pet QR code va share profile

#### Appointment Booking
- [ ] **[P0][L]** Book appointment flow: Select pet > Clinic > Service > Date/Time
- [ ] **[P0][M]** Appointment list (Upcoming, Past, Cancelled)
- [ ] **[P1][M]** Cancel & Reschedule appointment
- [ ] **[P2][S]** Add to device calendar
- [ ] **[P2][S]** Navigation to clinic (Maps integration)

#### Medical Records
- [ ] **[P1][M]** Timeline view medical history (per pet)
- [ ] **[P1][S]** Filter theo loai record (Consultation, Vaccination, Lab)
- [ ] **[P2][S]** Xem prescriptions va vaccination history
- [ ] **[P2][M]** Download/share medical records (PDF)

#### Profile & Settings
- [ ] **[P1][S]** User profile (edit, change password)
- [ ] **[P2][S]** Notification preferences, language, theme
- [ ] **[P3][S]** About, Privacy policy, Terms of service

### Phase 3 - Staff Features

- [ ] **[P1][L]** Staff dashboard: Today's schedule, quick stats, next appointment
- [ ] **[P1][M]** Patient management: Search, filter, xem patient detail
- [ ] **[P1][M]** Medical record form: Consultation notes, prescriptions, vital signs
- [ ] **[P2][M]** Staff calendar view (Week/Month, filter by vet)
- [ ] **[P2][S]** Check-in workflow cho receptionist
- [ ] **[P2][M]** Billing: Tao invoice, lab result upload

### Phase 4 - Advanced Features

- [ ] **[P1][M]** Push notifications setup (Expo Notifications)
- [ ] **[P1][S]** In-app notification center
- [ ] **[P2][L]** Payment integration (Stripe/Momo/VNPay)
- [ ] **[P2][M]** Clinic directory: Search, map view, filter by services
- [ ] **[P3][M]** Emergency features: Hotline, nearest vet, first aid guides

---

## 3. Integration Tasks

### API Alignment

- [ ] **[P0][M]** Dong bo types giua frontend va backend (tham khao API_INTEGRATION_NOTES.md)
- [ ] **[P0][S]** Verify request/response schemas truoc khi integrate
- [ ] **[P1][S]** Khong add UI-only properties vao API types (rating, distance, etc.)

### Real-time & File Upload

- [ ] **[P1][M]** WebSocket setup cho real-time updates (appointment status, notifications)
- [ ] **[P1][M]** File upload flow: test photo upload, lab results, medical files
- [ ] **[P2][S]** Offline mode: partial data cache voi React Query

### End-to-End Testing

- [ ] **[P1][L]** Test full flow: Signup > Add pet > Book appointment > Check-in > Medical record
- [ ] **[P2][M]** Test permission boundaries (role-based access)
- [ ] **[P2][M]** Test clinic isolation (multi-tenancy)

---

## 4. DevOps & Quality

### Testing

- [ ] **[P1][M]** Backend: Unit tests cho services va API endpoints
- [ ] **[P1][M]** Mobile: Component tests (React Testing Library)
- [ ] **[P2][M]** Mobile: E2E tests (auth flow, booking flow)
- [ ] **[P2][S]** Zod schema validation tests

### CI/CD & Deployment

- [ ] **[P1][M]** GitHub Actions workflow (lint, test, build)
- [ ] **[P1][M]** EAS Build config (iOS + Android)
- [ ] **[P2][M]** Automated deployment pipeline
- [ ] **[P2][S]** Environment config (staging, production)

### Monitoring & Analytics

- [ ] **[P2][M]** Setup Sentry (error tracking + crash reporting)
- [ ] **[P2][M]** Firebase Analytics (user behavior, retention)
- [ ] **[P3][S]** Performance monitoring (app launch, API response time)

### App Store

- [ ] **[P2][M]** App icons, splash screens, screenshots
- [ ] **[P2][M]** App Store & Google Play listing
- [ ] **[P3][M]** Beta testing (TestFlight, Play Console)

---

## Summary

| Category | Total | P0 | P1 | P2 | P3 |
|----------|-------|----|----|----|----|
| Backend | 20 | 3 | 9 | 6 | 2 |
| Mobile | 30 | 9 | 12 | 7 | 2 |
| Integration | 8 | 2 | 4 | 2 | 0 |
| DevOps | 11 | 0 | 4 | 6 | 1 |
| **Total** | **69** | **14** | **29** | **21** | **5** |

**Estimated Effort:** Backend ~16h | Mobile ~80h | Integration ~15h | DevOps ~20h
