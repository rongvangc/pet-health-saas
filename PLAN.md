# PLAN.md - Pet Healthcare Platform

## 1. Tầm nhìn sản phẩm

Nền tảng SaaS đa phòng khám (multi-tenant) quản lý sức khỏe thú cưng, kết nối chủ thú cưng với phòng khám thú y trên một hệ thống duy nhất. Hỗ trợ iOS, Android và Web. Số hóa toàn bộ quy trình từ đặt lịch khám, hồ sơ bệnh án, đến thanh toán và thông báo tự động.

## 2. Đối tượng người dùng

| Vai trò | Mô tả | Chức năng chính |
|---------|--------|-----------------|
| **Pet Owner** | Chủ thú cưng (B2C) | Quản lý pet, đặt lịch, xem bệnh án, thanh toán |
| **Receptionist** | Lễ tân phòng khám | Check-in, đặt lịch, lập hóa đơn |
| **Vet** | Bác sĩ thú y | Khám bệnh, kê đơn, ghi chép y tế |
| **Clinic Owner** | Chủ phòng khám | Quản lý nhân sự, dịch vụ, báo cáo |
| **System Admin** | Quản trị hệ thống | Quản lý toàn bộ platform |

## 3. Lộ trình phát triển

### Phase 1: Nền tảng & Xác thực — _Đang triển khai_
- Setup project (Expo 54, Motia, NativeWind), design system, API client
- Clerk authentication (JWT, OAuth, role-based middleware, token caching)
- Auth screens, onboarding flow cho mobile
- **Tiến độ: Backend ~95% | Mobile ~35%**

### Phase 2: Tính năng Pet Owner
- CRUD thú cưng (hồ sơ, QR code), lịch sử y tế
- Đặt lịch khám (chọn pet → clinic → dịch vụ → thời gian), hủy/đổi lịch
- Xem hồ sơ bệnh án (khám, vaccine, đơn thuốc, xét nghiệm)
- Tìm kiếm phòng khám, dashboard & cài đặt cá nhân
- **Tiến độ: Backend ~90% | Mobile 0%**

### Phase 3: Tính năng Staff
- Dashboard nhân viên (lịch hôm nay, thống kê)
- Quản lý bệnh nhân, ghi chép khám bệnh & kê đơn (Vet)
- Sinh hiệu, kết quả xét nghiệm, lịch tuần/tháng
- Hóa đơn & thanh toán (tạo, thu, xuất PDF)
- **Tiến độ: Backend ~85% | Mobile 0%**

### Phase 4: Tính năng nâng cao
- Push notifications (nhắc lịch, vaccine, kết quả xét nghiệm)
- Tích hợp thanh toán (Stripe/Momo/VNPay)
- Analytics & báo cáo, cron jobs, event subscribers
- Offline mode, xác thực sinh trắc học (Face ID/Touch ID)
- **Tiến độ: Backend ~20% | Mobile 0%**

## 4. Tiến độ tổng quan

| Thành phần | Tiến độ | Ghi chú |
|------------|---------|---------|
| Backend (health-system-saas) | **78%** (56/72 APIs) | 8 service layers, ~8.500 LOC |
| Mobile (pet-healthcare-app) | **~35%** Phase 1 | Setup, API client, stores, base UI |
| Database & Auth | **Done** | Prisma + PostgreSQL, Clerk JWT multi-tenant |
| Còn lại (backend) | 16 APIs + 2 cron + 4 event handlers | Notifications, Analytics, Events |

## 5. Tech Stack

| Layer | Công nghệ |
|-------|-----------|
| Mobile | Expo 54, React Native, TypeScript, NativeWind, Expo Router v6 |
| State management | Zustand + React Query |
| Auth | Clerk (JWT, OAuth, role-based) |
| Backend | Motia v0.17.14-beta, Node.js, ESM |
| Database | Prisma + PostgreSQL |
| Validation | Zod (frontend + backend) |

## 6. KPIs

- **Engagement:** DAU/MAU ratio, session duration, retention D1/D7/D30
- **Adoption:** Lịch hẹn/tuần, số pet/user, lượt xem bệnh án
- **Business:** Tỷ lệ chuyển đổi signup → đặt lịch, churn rate, ARPU
- **Technical:** API < 200ms, app launch < 2s, crash rate < 0.5%

## 7. Rủi ro

| Rủi ro | Mức độ | Giải pháp |
|--------|--------|-----------|
| Clerk OAuth deep links trên mobile | Cao | Test sớm, fallback email-only |
| Image upload chưa được test | Trung bình | Test backend trước khi build UI |
| Push notifications config | Trung bình | Setup Expo Notifications sớm |
| Backend còn thiếu 16 APIs | Trung bình | Ưu tiên theo nhu cầu mobile |

---

**Cập nhật lần cuối:** 2026-02-10 | **Phiên bản:** 3.0
