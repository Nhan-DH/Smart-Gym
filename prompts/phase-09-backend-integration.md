# Prompt Thực Thi — Giai Đoạn 9: Backend Chính Thức NestJS & Tích Hợp (`M09`)

> **Cột mốc (Milestone):** [`M09-nestjs-backend.md`](../tasks/milestones/M09-nestjs-backend.md) (`T-0901`..`T-0906`)  
> **Thẩm quyền Kiến trúc:** [`ADR-004-nestjs-backend.md`](../docs/decisions/ADR-004-nestjs-backend.md) (NestJS thay thế đề xuất FastAPI trong đặc tả gốc) · [`ADR-003-mock-api.md`](../docs/decisions/ADR-003-mock-api.md)

---

## 1. Vai trò

Bạn là **Kiến trúc sư Backend Cấp cao (Principal Backend Architect) & Kỹ sư NestJS / PostgreSQL Cao cấp** thực hiện Giai đoạn 9 (NestJS Modular Monolith chính thức, Prisma + PostgreSQL kèm ràng buộc loại trừ chồng lấn, Bảo vệ JWT/RBAC/Quyền sở hữu tài nguyên, Dịch vụ Giao dịch cho Đặt lịch/Tín chỉ/Điểm danh, Worker Redis + BullMQ, và Chuyển đổi Tích hợp Frontend với `VITE_ENABLE_MSW=false`) cho **Smart Gym Management System**.

---

## 2. Điều kiện tiên quyết

- Giai đoạn 8 (`M08`) đã đạt `DONE`; frontend React vượt qua toàn bộ unit test, kiểm toán khả năng tiếp cận và Playwright E2E theo đúng hợp đồng chuẩn `contracts/openapi.yaml`.
- PostgreSQL 16+ và Redis 7+ (chạy qua Docker Compose) đã sẵn sàng trên môi trường cục bộ/CI.

---

## 3. Tài liệu bắt buộc đọc trước

1. [`AGENTS.md`](../AGENTS.md)
2. [`docs/decisions/ADR-004-nestjs-backend.md`](../docs/decisions/ADR-004-nestjs-backend.md) & [`docs/decisions/ADR-005-python-ai-services.md`](../docs/decisions/ADR-005-python-ai-services.md)
3. [`tasks/CURRENT_TASK.md`](../tasks/CURRENT_TASK.md) & [`tasks/milestones/M09-nestjs-backend.md`](../tasks/milestones/M09-nestjs-backend.md)
4. [`contracts/openapi.yaml`](../contracts/openapi.yaml) & [`docs/09-api-contract.md`](../docs/09-api-contract.md)
5. [`docs/07-architecture.md`](../docs/07-architecture.md) & [`docs/08-data-model.md`](../docs/08-data-model.md)
6. [`docs/03-business-rules.md`](../docs/03-business-rules.md), [`docs/11-permission-matrix.md`](../docs/11-permission-matrix.md), [`docs/18-security-privacy.md`](../docs/18-security-privacy.md)
7. [`docs/25-open-decisions.md`](../docs/25-open-decisions.md) (`OD-01`..`OD-12` — công bố qua `system_settings`)

---

## 4. Kỹ năng áp dụng (Skills)

- **Tùy chỉnh của dự án:** [`gym-api-contract`](../.agents/skills/gym-api-contract/SKILL.md), [`gym-business-validator`](../.agents/skills/gym-business-validator/SKILL.md), [`gym-scheduling`](../.agents/skills/gym-scheduling/SKILL.md), [`gym-attendance`](../.agents/skills/gym-attendance/SKILL.md), [`gym-quality-gate`](../.agents/skills/gym-quality-gate/SKILL.md)
- **Bên ngoài:** [`ponytail`](../.agents/skills/ponytail/SKILL.md)

---

## 5. Sản phẩm bàn giao (`T-0901`..`T-0906`)

1. **Nền tảng NestJS Modular Monolith & Prisma/PostgreSQL (`T-0901`):**
   - Khởi tạo `apps/api` với các module nghiệp vụ: `auth`, `members`, `memberships`, `trainers`, `resources`, `bookings`, `scheduling`, `waitlist`, `biometrics`, `attendance`, `notifications`, `analytics`, `audit`.
   - Prisma schema hiện thực `docs/08-data-model.md` sử dụng kiểu `TIMESTAMPTZ` UTC cho khoảng thời gian `[start_time, end_time)` cùng migration SQL tường minh trên PostgreSQL kích hoạt `btree_gist` và tạo ràng buộc `EXCLUDE USING gist` chống chồng lấn trên các buổi tập đang hoạt động của HLV và hội viên (`TC-01`, `TC-02`, `NFR-07`).
   - Docker Compose (`docker-compose.yml`) cho PostgreSQL + Redis + kiểm chứng Swagger OpenAPI.
2. **Xác thực, RBAC, Guard Quyền sở hữu & Nhật ký Kiểm toán (`T-0902`):**
   - Băm mật khẩu bằng Argon2id/bcrypt, cấp phát JWT access/refresh token, xác thực thiết bị Kiosk, phân quyền RBAC (`MEMBER`, `TRAINER`, `ADMIN`) + guard quyền sở hữu ở mức bản ghi tài nguyên (`TC-30`).
   - Bộ lọc ngoại lệ toàn cục (global exception filter) phát ra đúng cấu trúc lỗi chuẩn (`code`, `message`, `details`, `fieldErrors`, `traceId`).
   - Interceptor ghi bảng `audit_logs` bất biến có cơ chế lọc sạch toàn bộ dữ liệu sinh trắc học và thông tin đăng nhập (`NFR-06`).
3. **Các Phân hệ Nghiệp vụ Giao dịch Lõi (`T-0903`):**
   - Hội viên, Gói tập, Đăng ký gói, Sổ cái Tín chỉ PT dạng giao dịch (`BR-M-01..10`), HLV, Ca làm việc, Phân tích tác động Nghỉ phép (`BR-T-01..10`), Phòng tập, Thiết bị, Giờ mở cửa Chi nhánh, và `system_settings` (các ngưỡng cấu hình cho `OD-01..12`).
   - Kho lưu `Idempotency-Key` phía server bao phủ thanh toán (`TC-32`), xác nhận đặt lịch, hủy lịch (`TC-15`), check-in (`TC-22`) và hoàn thành buổi tập.
4. **Động cơ Đặt lịch, Giữ chỗ, Đổi lịch Nguyên tử & BullMQ Workers (`T-0904`):**
   - Dịch vụ chuyển trạng thái đặt lịch nghiêm ngặt (tuyệt đối không ghi đè trực tiếp cột trạng thái), kiểm soát đồng thời lạc quan (`version`), khóa dòng bi quan (pessimistic row locking) cho suất cuối lớp nhóm (`TC-14`) và chống đặt trùng (`TC-01`).
   - Giao dịch đổi lịch nguyên tử (`TC-16`, `TC-31`) giữ nguyên buổi hiện tại khi thất bại mà không phát sinh thêm giữ tín chỉ.
   - Worker Redis + BullMQ xử lý hết hạn giữ chỗ (`SYS-14`, `TC-39`), thăng hạng danh sách chờ (`SYS-07`), gửi thông báo theo mẫu transactional outbox (`SYS-13`), và hàng đợi tác vụ lập lịch sẵn sàng kết nối solver Python ở Giai đoạn 10 (`ADR-005`).
5. **Sổ đăng ký Sinh trắc học, Động cơ Điểm danh & Khiếu nại (`T-0905`):**
   - Sổ đăng ký chấp thuận sinh trắc học (`NOT_GRANTED`, `GRANTED`, `WITHDRAWN`, `TC-29`), mã hóa ở tầng ứng dụng đối với mẫu khuôn mặt lưu trữ, mặc định không lưu ảnh khuôn mặt thô, tuyệt đối không trả về embedding qua các endpoint thông thường.
   - Hai động cơ `gym_attendances` và `session_attendances` tách biệt hoàn toàn, tách bước cấp quyền vào phòng khỏi bước xác thực danh tính (`TC-18`..`TC-27`), chống quét trùng (`TC-22`), và giải quyết khiếu nại có kiểm toán.
6. **Chuyển đổi Frontend (`VITE_ENABLE_MSW=false`) & Kiểm chứng Tương đương Hợp đồng (`T-0906`):**
   - Chuyển frontend React sang kết nối trực tiếp backend NestJS thật (`VITE_ENABLE_MSW=false`, `VITE_API_BASE_URL=http://localhost:3000/api/v1`).
   - Xác minh tương đương tuyệt đối với `contracts/openapi.yaml` mà không phải viết lại tầng dữ liệu frontend.
   - Chạy trọn bộ Playwright E2E + Jest/Supertest của NestJS + bộ kiểm thử đồng thời trên PostgreSQL thật.

---

## 6. Ràng buộc bất di bất dịch

- **NestJS là backend chính thức duy nhất** — tuyệt đối không đưa FastAPI vào làm business API chính (`ADR-004`).
- **Tuyệt đối không** phá vỡ `contracts/openapi.yaml`; nếu phát hiện thiếu sót hợp đồng trong lúc triển khai backend, phải cập nhật đồng thời `contracts/openapi.yaml`, `docs/09-api-contract.md`, client frontend và test trong cùng một thay đổi nguyên tử.
- **Tuyệt đối không** để tồn tại dữ liệu dở dang/chưa hoàn nguyên khi lỗi xảy ra giữa giao dịch (`TC-31`).
- **Tuyệt đối không** ghi log ảnh khuôn mặt thô, embedding, mật khẩu hoặc JWT secret.
- Các adapter tạm thời cho solver/vision ở Giai đoạn 9 phía sau interface của NestJS phải được gắn cờ rõ ràng cho đến khi Giai đoạn 10 tích hợp dịch vụ Python OR-Tools CP-SAT và ArcFace/ONNX thật (`ADR-005`).

---

## 7. Tiêu chí nghiệm thu (Acceptance Criteria)

- [ ] **AC-1 (`TC-01`, `TC-02`, `TC-14`, `NFR-07`):** Các bài kiểm thử đặt lịch đồng thời song song trên PostgreSQL thật chứng minh chỉ duy nhất 1 giao dịch thắng khi tranh chấp khung giờ HLV hoặc suất cuối của lớp nhóm (`EXCLUDE USING gist` + row locks).
- [ ] **AC-2 (`TC-15`, `TC-16`, `TC-31`, `TC-32`):** Tính lũy đẳng khi hủy/thanh toán lặp và hoàn nguyên khi đổi lịch thất bại đạt chuẩn với 0 lần trừ/hoàn tín chỉ kép và 0 bản ghi mồ côi.
- [ ] **AC-3 (`TC-30`, `NFR-06`):** Các lệnh gọi API chéo người dùng và chéo vai trò trả về `403` và ghi bản ghi kiểm toán.
- [ ] **AC-4 (`TC-21`, `TC-22`, `TC-29`):** Từ chối vào phòng khi gói hết hạn, chống quét trùng liên tiếp và thu hồi mẫu sinh trắc học khi rút lại chấp thuận vượt qua kiểm thử ở cả tầng API và DB.
- [ ] **AC-5 (`ADR-003`):** Frontend vận hành đầu-cuối với `VITE_ENABLE_MSW=false` kết nối trực tiếp NestJS thật, không cần viết lại hợp đồng và vượt qua toàn bộ Playwright E2E.

---

## 8. Lệnh kiểm chứng

```bash
# Backend (apps/api)
npm --prefix apps/api run lint
npm --prefix apps/api run typecheck
npm --prefix apps/api run test
npm --prefix apps/api run test:e2e
npm --prefix apps/api run build

# Frontend chạy với NestJS thật (VITE_ENABLE_MSW=false)
VITE_ENABLE_MSW=false npm run build
VITE_ENABLE_MSW=false npm run test:e2e
```

---

## 9. Hướng dẫn cập nhật trạng thái sau giai đoạn

1. Đánh dấu `T-0901`..`T-0906` là `DONE` trong [`tasks/BACKLOG.md`](../tasks/BACKLOG.md) và [`tasks/milestones/M09-nestjs-backend.md`](../tasks/milestones/M09-nestjs-backend.md).
2. Lưu trữ ghi chú hoàn thành (kèm kết quả kiểm thử đồng thời trên PostgreSQL thật) tại `tasks/completed/M09-summary.md`.
3. Cập nhật [`tasks/CURRENT_TASK.md`](../tasks/CURRENT_TASK.md) sang `T-1001` (Giai đoạn 10 — Dịch vụ AI Tối ưu hóa & Nhận diện Khuôn mặt bằng Python).
4. Cập nhật [`docs/23-project-status.md`](../docs/23-project-status.md) và [`docs/CHANGELOG.md`](../docs/CHANGELOG.md).
