# TASKS.md - Pet Healthcare System

> **Cập nhật:** 2026-02-10
> **Backend:** 56/72 APIs (78%) | **Mobile:** ~35% Phase 1 | **Tổng tasks:** 69
> Ưu tiên: P0 (Quan trọng) > P1 (Cao) > P2 (Trung bình) > P3 (Thấp)

---

## Milestone 1: Hoàn thiện Auth & Onboarding (P0)

**Mục tiêu:** User có thể đăng ký, đăng nhập, chọn role và bắt đầu sử dụng app.

- [ ] Auth screens: Login, Signup, Forgot Password
- [ ] Tích hợp Clerk authentication (OAuth, deep links)
- [ ] Onboarding flow: Welcome, Role selection, Add first pet
- [ ] Route protection & auth persistence (SecureStore, auto-login)
- [ ] Đồng bộ types frontend-backend, verify request/response schemas

**Effort ước tính:** ~12h | **Priority:** P0

---

## Milestone 2: Core Pet Owner Features (P0-P1)

**Mục tiêu:** Pet owner quản lý thú cưng, đặt lịch khám, xem hồ sơ bệnh án.

### Home & Pet Management
- [ ] Owner home screen: Quick actions, upcoming appointments, health reminders
- [ ] Pet list + Add/Edit pet form (species, breed, DOB, weight, allergies)
- [ ] Pet detail page với medical alert badges
- [ ] Pet photo upload (camera/gallery)

### Đặt lịch khám
- [ ] Book appointment flow: Select pet > Clinic > Service > Date/Time
- [ ] Appointment list (Upcoming, Past, Cancelled)
- [ ] Cancel & Reschedule appointment
- [ ] Add to calendar, navigation to clinic (Maps)

### Hồ sơ bệnh án
- [ ] Timeline view medical history theo từng pet
- [ ] Filter theo loại record (Consultation, Vaccination, Lab)
- [ ] Xem prescriptions, vaccination history, download/share PDF

### Profile & Settings
- [ ] User profile, notification preferences, language/theme

**Effort ước tính:** ~45h | **Priority:** P0-P1

---

## Milestone 3: Staff Dashboard & Tools (P1-P2)

**Mục tiêu:** Nhân viên phòng khám quản lý lịch hẹn, bệnh nhân và hồ sơ y tế.

- [ ] Staff dashboard: Today's schedule, quick stats, next appointment
- [ ] Patient management: Search, filter, xem patient detail
- [ ] Medical record form: Consultation notes, prescriptions, vital signs
- [ ] Staff calendar view (Week/Month, filter by vet)
- [ ] Check-in workflow cho receptionist
- [ ] Billing: Tạo invoice, lab result upload

**Effort ước tính:** ~20h | **Priority:** P1-P2

---

## Milestone 4: Backend còn lại - Notifications & Analytics (P0-P2)

**Mục tiêu:** Hoàn thành 16 APIs + 2 cron jobs + 4 event handlers còn lại.

### Notification System (6 APIs + 4 event handlers)
- [ ] Notification service + gửi/đọc/preferences APIs
- [ ] Event subscribers: Nhắc lịch hẹn (24h & 1h), nhắc tiêm phòng
- [ ] Event subscribers: Thông báo hóa đơn, thông báo phòng khám

### Analytics & Reports (6 APIs)
- [ ] Analytics service + thống kê lịch hẹn, doanh thu
- [ ] Thống kê thú cưng, dịch vụ phổ biến, chẩn đoán thường gặp
- [ ] Xuất báo cáo (CSV/JSON)

### Cron Jobs (2 jobs)
- [ ] Nhắc lịch hẹn hàng ngày (8 AM)
- [ ] Báo cáo tuần (Monday 9 AM)

### Infrastructure & Security
- [ ] Rate limiting, audit logging, request validation middleware

**Effort ước tính:** ~16h | **Priority:** P0-P2

---

## Milestone 5: Advanced Features & Polish (P1-P3)

**Mục tiêu:** Push notifications, payment, clinic directory và các tính năng nâng cao.

- [ ] Push notifications (Expo) + in-app notification center
- [ ] Payment integration (Stripe/Momo/VNPay)
- [ ] Clinic directory: Search, map view, filter by services
- [ ] WebSocket real-time updates (appointment status, notifications)
- [ ] File upload flow: photos, lab results, medical files
- [ ] Offline mode: partial data cache với React Query
- [ ] Emergency features: Hotline, nearest vet, first aid guides
- [ ] Pet QR code và share profile

**Effort ước tính:** ~25h | **Priority:** P1-P3

---

## Milestone 6: DevOps, Testing & Launch (P1-P3)

**Mục tiêu:** Đảm bảo chất lượng, CI/CD pipeline và phát hành app.

### Testing
- [ ] Backend unit tests (services + API endpoints)
- [ ] Mobile component tests + E2E tests (auth, booking flow)
- [ ] E2E integration test: Signup > Add pet > Book > Check-in > Medical record
- [ ] Test permission boundaries (RBAC) + clinic isolation (multi-tenancy)

### CI/CD & Deployment
- [ ] GitHub Actions workflow (lint, test, build)
- [ ] EAS Build config (iOS + Android), environment config (staging, prod)
- [ ] Automated deployment pipeline

### Monitoring & App Store
- [ ] Sentry (error tracking) + Firebase Analytics (user behavior)
- [ ] App icons, splash screens, screenshots
- [ ] App Store & Google Play listing, beta testing

**Effort ước tính:** ~20h | **Priority:** P1-P3

---

## Tổng kết

| Milestone | Tasks | Effort | Priority |
|-----------|-------|--------|----------|
| 1. Auth & Onboarding | 5 | ~12h | P0 |
| 2. Core Pet Owner | 14 | ~45h | P0-P1 |
| 3. Staff Dashboard | 6 | ~20h | P1-P2 |
| 4. Backend còn lại | 10 | ~16h | P0-P2 |
| 5. Advanced & Polish | 8 | ~25h | P1-P3 |
| 6. DevOps & Launch | 10 | ~20h | P1-P3 |
| **Tổng cộng** | **53** | **~138h** | |

**Ghi chú:** Tasks đã được gộp nhóm từ 69 items gốc thành 53 nhóm tasks. Ưu tiên hoàn thành Milestone 1-2 trước để có MVP hoạt động.
