# 15 — Đặc tả Dữ liệu Giả lập MSW & Kịch bản Tất định

**Trạng thái tài liệu:** Đặc tả Mô phỏng Chính thức Giai đoạn 0 (Phase 0)  
**ADR liên quan:** [ADR-002](decisions/ADR-002-frontend-first.md) · [ADR-003](decisions/ADR-003-mock-api.md)  
**Hợp đồng Chính thức:** [contracts/openapi.yaml](../contracts/openapi.yaml) · **Hướng dẫn API:** [09-api-contract.md](09-api-contract.md)

> **TUYÊN BỐ MIỄN TRỪ MÔ PHỎNG NGHIÊM NGẶT:** Toàn bộ kết quả tối ưu xếp lịch giả lập, số liệu so sánh Greedy vs. CP-SAT và điểm xác thực khuôn mặt/liveness mô phỏng trong Giai đoạn 1–8 đều là **dữ liệu tổng hợp chỉ phục vụ trình diễn** để kiểm chứng UI/UX và hợp đồng API. Chúng **không phải** benchmark thực nghiệm của OR-Tools CP-SAT hay bằng chứng độ chính xác thật của ArcFace/liveness. Khi `VITE_ENABLE_MSW=false` (tích hợp NestJS từ Giai đoạn 9 trở đi và bản dựng production), MSW và mọi trình sinh dữ liệu AI giả lập sẽ **bị vô hiệu hóa và loại bỏ hoàn toàn**.

---

## 1. Bộ Dữ liệu Tổng hợp Tiếng Việt (`src/mocks/fixtures/`)

Toàn bộ bản ghi fixture là **100% tổng hợp** (không có dữ liệu cá nhân thật, không có ảnh sinh trắc học hay vector embedding thật):

### 1.1 Tài khoản Demo (Chỉ khả dụng nút điền nhanh trên `/login` khi `VITE_ENABLE_MSW=true`)

| Vai trò | Email | Mật khẩu (Chỉ dùng Dev) | Tên Hồ sơ | Trạng thái Fixture Chính |
| --- | --- | --- | --- | --- |
| `MEMBER` | `an.nguyen@smartgym.local` | `Demo@12345` | Nguyễn Minh An (`SG-M-0001`) | Gói Premium PT `ACTIVE` (còn `8` lượt), đồng ý sinh trắc học `GRANTED`, mẫu tổng hợp đang hoạt động (`arcface-r100-onnx-v1`), 2 buổi đã xác nhận + 1 buổi đề xuất đang giữ chỗ |
| `MEMBER` | `linh.tran@smartgym.local` | `Demo@12345` | Trần Thùy Linh (`SG-M-0002`) | Gói `EXPIRED` (phục vụ kiểm thử từ chối đặt lịch & từ chối vào cửa khi hết hạn `TC-04`, `TC-21`) |
| `MEMBER` | `huy.le@smartgym.local` | `Demo@12345` | Lê Quốc Huy (`SG-M-0003`) | Gói `ACTIVE` nhưng còn `0` lượt PT (`TC-03`), đồng ý sinh trắc học `NOT_GRANTED` (người dùng dự phòng QR) |
| `TRAINER` | `khoi.pt@smartgym.local` | `Demo@12345` | Trần Minh Khôi (`SG-PT-001`) | HLV cao cấp (`MUSCLE_GAIN`, `STRENGTH`), đánh giá `4.9`, ca tách `07:00–12:00` & `16:00–21:00`, 1 đơn nghỉ phép chờ duyệt ảnh hưởng 3 buổi tập |
| `TRAINER` | `mai.pt@smartgym.local` | `Demo@12345` | Phạm Ngọc Mai (`SG-PT-002`) | HLV PT & Lớp nhóm (`FAT_LOSS`, `CARDIO`), đánh giá `4.8`, đã xác minh chứng chỉ `REHAB` |
| `ADMIN` | `admin@smartgym.local` | `Demo@12345` | Võ Hoàng Nam (`SG-ADM-001`) | Toàn quyền vận hành, Trung tâm Kiểm soát Tối ưu Lịch & truy cập Kiosk |

### 1.2 Các Thực thể Tổng hợp Cốt lõi

- **Chi nhánh (MVP Đơn chi nhánh):** `Chi nhánh Quận 1 — Smart Gym Central` (`brn_001`, múi giờ `Asia/Ho_Chi_Minh`, giờ mở cửa `05:30–22:30`, `maxGymOccupancy = 80`, mật độ trực tiếp khởi tạo `42/80`).
- **Gói tập (4 gói):**
  1. `FREE_BASIC` (*Tự tập Cơ bản* — 30 ngày, 0 lượt PT, `FREE_TRAINING`, 590.000₫)
  2. `GROUP_FLEX` (*Lớp nhóm Linh hoạt* — 30 ngày, 0 lượt PT, `FREE_TRAINING` + `GROUP_TRAINING`, 990.000₫)
  3. `PT_12` (*PT Cá nhân 12 buổi* — 60 ngày, 12 lượt PT, `FREE_TRAINING` + `PERSONAL_TRAINING`, 4.800.000₫)
  4. `VIP_ALL` (*VIP Toàn diện 20 buổi PT* — 90 ngày, 20 lượt PT, tất cả loại hình, `priorityTier = 3`, 7.900.000₫)
- **Huấn luyện viên (5 HLV):** Bao phủ `MUSCLE_GAIN`, `FAT_LOSS`, `REHAB`, `STRENGTH`, `CARDIO`, bao gồm 1 HLV có chứng chỉ chuyên môn sắp hết hạn/đã hết hạn (`BR-T-06`) và 1 HLV tiệm cận trần 40 giờ/tuần (`HC-12`).
- **Phòng tập (5 phòng) & Thiết bị (8 thiết bị):**
  - `PT-01` (Khu PT Sức mạnh, sức chứa `4`), `PT-02` (Khu PT Phục hồi, sức chứa `2`), `ST-01` (Studio Lớp nhóm A, sức chứa `20`), `ST-02` (Studio Yoga/HIIT B, sức chứa `15`, có 1 khung giờ bảo trì định kỳ `HC-14`), `FW-01` (Khu Tự tập Free Weight, sức chứa `40`).
  - Thiết bị cần đặt chỗ (`Power Rack #1`, `Squat Rack #2`, `Rehab Reformer #1`) so với thiết bị dùng chung (`Treadmill Fleet`, `Dumbbell Sets`).
- **Lịch đặt trải đủ cả 11 Trạng thái Vòng đời:** Khởi tạo các lịch đặt bao phủ `REQUESTED`, `PROPOSED` (kèm `holdExpiresAt` đang chạy), `WAITLISTED`, `CONFIRMED` (bao gồm buổi đã khóa `isLocked = true` theo `HC-15`), `CHECKED_IN`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`, `EXPIRED`, `NO_SHOW` và `RESCHEDULE_PENDING` — cộng thêm 1 lớp Group Training đang ở mức `19/20` chỗ (`TC-13`, `TC-14`) và 1 buổi tập nằm trong khung giờ điểm danh `-15m..+15m` (`TC-25`).
- **Bản ghi Danh sách chờ (4 mục):** Gồm `ACTIVE`, `OFFERED` (kèm đồng hồ đếm ngược giữ chỗ) và `PAUSED_EXPIRED_PLAN`, đi kèm phân tách điểm `W`/`E`/`F`/`P` minh bạch.
- **Phiên chạy Tối ưu & Bộ Dữ liệu Demo Greedy vs. CP-SAT:**
  - Khởi tạo 1 phiên chạy `CP_SAT` đã hoàn tất (`150` yêu cầu, `144` đã xếp, `6` chưa xếp kèm giải thích tiếng Việt & mã lý do HC, `0` vi phạm cứng, `FEASIBLE`, `2340ms`, `simulationMode: true` khớp `[Original Spec: Ch. XXIII]`).
  - Khởi tạo fixture so sánh Greedy vs. CP-SAT (`Greedy: 72% đã xếp / 65% hài lòng` so với `CP-SAT: 96% đã xếp / 92% hài lòng`, gắn cờ rõ ràng `simulationMode: true` và tuyên bố miễn trừ theo `[Original Spec: Ch. XX]`).
- **Siêu dữ liệu Sinh trắc học Tổng hợp:** Bản ghi đồng ý (`GRANTED`, `NOT_GRANTED`, `WITHDRAWN`), siêu dữ liệu mẫu khuôn mặt (`modelVersion`, `qualityScore`, `templateStatus` — **không** trả về vector embedding giả trong response), lịch sử điểm danh gym & buổi tập (gồm 1 bản ghi `OPEN_MISSING_CHECKOUT` cho `TC-27`) và 2 khiếu nại điểm danh (`OPEN`, `RESOLVED_APPROVED`).

---

## 2. Tính Nhất quán Mutation Có Trạng thái & API Đặt lại Phục vụ Kiểm thử

Backend giả lập MSW (`src/mocks/db.ts`) duy trì một **kho dữ liệu quan hệ trong bộ nhớ (in-memory relational store)** với các chuyển đổi trạng thái thực sự — tuyệt đối không phải các file JSON tĩnh gán cứng:

1. **Toàn vẹn Quan hệ:** Tạo lịch đặt thủ công sẽ tăng `sessions.bookedCount`, tăng `subscriptions.heldCredits`, thêm bản ghi `credit_transactions`, tăng `version` và ghi thêm dòng vào `audit_logs`.
2. **Các Ràng buộc được Thực thi trong MSW:**
   - Kiểm tra giao nhau khoảng nửa mở `[startTime, endTime)` cho hội viên & HLV (`TC-01`, `TC-02`).
   - Kiểm tra gói tập còn hiệu lực phủ trọn `[startTime, endTime)` (`TC-04`) và số dư lượt PT khả dụng (`TC-03`).
   - Kiểm tra sức chứa phòng (`TC-13`), khung giờ bảo trì (`TC-12`), lịch nghỉ phép HLV (`TC-05`), buổi đã khóa (`TC-11`), `version` lạc quan (`TC-38`), `inputVersion` của snapshot (`TC-17`) và thời hạn giữ chỗ TTL (`TC-39`).
   - Lưu bảng `Idempotency-Key` trong bộ nhớ để các lần gửi lặp lại trả về đúng phản hồi đã cache và báo `409` nếu payload sai khác (`TC-15`, `TC-22`, `TC-32`).
   - Thực thi RBAC & quyền sở hữu tài nguyên (`401` so với `403`, `TC-30`) trên mọi handler.
3. **API Đặt lại Tất định cho Kiểm thử (`resetMockDb()`):**
   - `afterEach()` trong Vitest/RTL gọi `resetMockDb()` + `resetMockScenario()` để khôi phục chính xác trạng thái gốc giữa mọi bài test.
   - Playwright E2E mở một hook/endpoint chỉ dành cho dev (`POST /api/v1/__test__/reset`, chỉ hoạt động trong chế độ MSW) để mọi spec E2E đều bắt đầu từ cùng một nền dữ liệu sạch.

---

## 3. Bộ Chuyển Kịch bản Chỉ dành cho Phát triển (Dev Scenario Switcher)

Khi `VITE_ENABLE_MSW=true`, nhấp vào `SimulationBanner` sẽ mở **Ngăn kéo Kịch bản Dev (Dev Scenario Drawer)** nổi cho phép kỹ sư và QA chuyển đổi nhanh:
- Kịch bản lỗi/biên đang kích hoạt (bất kỳ kịch bản nào trong 23 kịch bản dưới đây)
- Độ trễ mạng nhân tạo (`0ms`, `300ms`, `2500ms`)
- Nút "Đặt lại Cơ sở dữ liệu Giả lập" tức thì
- Chuyển vai trò nhanh (`MEMBER` / `TRAINER` / `ADMIN` / `KIOSK`)

Ngăn kéo này bị loại bỏ hoàn toàn khi đóng gói (tree-shaken) nếu `VITE_ENABLE_MSW=false`.

---

## 4. Đầy đủ 23 Kịch bản Giả lập Tất định (Deterministic Mock Scenarios)

Mỗi kịch bản dưới đây có một `MockScenarioId` cố định có thể chọn trong test (`setMockScenario('...')`) và trong Dev Scenario Drawer, trả về đúng mã trạng thái OpenAPI và cấu trúc `ErrorResponse`:

| # | Mã Kịch bản (`Scenario ID`) | Endpoint(s) Bị tác động | Mã HTTP | Mã `code` Chuẩn / Hành vi Payload | Đặc tả / Test Case Kiểm chứng |
| --- | --- | --- | --- | --- | --- |
| 1 | `NORMAL_OPERATION` | Tất cả endpoint | `200`/`201`/`202` | Vận hành có trạng thái bình thường, độ trễ thực tế `150ms`, `CP-SAT` chuyển `QUEUED` → `RUNNING` → `COMPLETED` (`FEASIBLE`) | Nền tảng mọi luồng |
| 2 | `EMPTY_STATE` | Các endpoint `GET` danh sách | `200` | Trả về `{ items: [], pagination: { total: 0, ... } }` để kiểm chứng các CTA `EmptyState` trên mọi cổng | `DESIGN.md §6.3` |
| 3 | `SLOW_NETWORK` | Tất cả endpoint | `200` (sau `3000ms`) | Kiểm chứng `SkeletonLoader`, spinner nút bấm không chặn thao tác khác và trạng thái polling của solver | `DESIGN.md §6.3` |
| 4 | `NETWORK_FAILURE` | Các endpoint mục tiêu | Lỗi mạng / `500` | `INTERNAL_SERVER_ERROR` kèm `traceId`; kiểm chứng `ErrorBanner` + khôi phục bằng nút `Thử lại` | Khả năng chống chịu lỗi |
| 5 | `UNAUTHORIZED` | Các endpoint cần xác thực | `401` | `TOKEN_EXPIRED` → kiểm chứng thất bại single-flight refresh & chuyển hướng về `/login?returnUrl=...` | `TC-30` |
| 6 | `FORBIDDEN` | Endpoint hạn chế / truy cập chéo chủ sở hữu | `403` | `FORBIDDEN_ROLE` hoặc `FORBIDDEN_RESOURCE_OWNERSHIP` → hiển thị `/unauthorized` hoặc từ chối nội tuyến + ghi audit log | `TC-30`, `ADM-20` |
| 7 | `EXPIRED_MEMBERSHIP` | `POST /bookings`, `POST /scheduling/requests`, `POST /attendance/gym/check-in` | `422` / `403` | `MEMBERSHIP_EXPIRED_FOR_SESSION_DATE` (đặt lịch) hoặc `entryAuthorized: false, denialReasonCode: 'MEMBERSHIP_EXPIRED'` (kiosk) | `BR-M-01`, `TC-04`, `TC-21` |
| 8 | `INSUFFICIENT_CREDITS` | `POST /bookings`, `POST /bookings/{id}/confirm` | `422` | `INSUFFICIENT_PT_CREDITS` kèm `{ availableCredits: 0, requiredCredits: 1 }` | `BR-M-03`, `TC-03` |
| 9 | `TRAINER_UNAVAILABLE` | `POST /bookings`, `POST /bookings/{id}/reschedule` | `422` | `TRAINER_ON_LEAVE` hoặc `OUTSIDE_TRAINER_SHIFT` (`HC-05`, `HC-13`) | `BR-T-02`, `BR-T-05`, `TC-05` |
| 10 | `SCHEDULE_CONFLICT` | `POST /bookings`, `PATCH /bookings/{id}` | `409` | `BOOKING_SLOT_CONFLICT` kèm `{ constraint: 'HC-02', conflictingSessionId }` | `TC-01`, `TC-02`, `TC-38` |
| 11 | `FULL_CLASS` | `POST /bookings` (Group Training) | `409` | `CLASS_CAPACITY_FULL` (`20/20`) + UI hiển thị nút `Tham gia danh sách chờ` | `HC-08`, `TC-13`, `TC-14` |
| 12 | `HOLD_EXPIRED` | `POST /bookings/{id}/confirm`, `POST /waitlist/{id}/accept` | `409` | `BOOKING_HOLD_EXPIRED` (`SYS-14`) → nhắc kiểm tra lại / quay về lịch tập | `SYS-14`, `TC-39` |
| 13 | `DUPLICATE_REQUEST` | `POST /scheduling/requests`, `POST /bookings/{id}/cancel`, `POST /subscriptions` | `200`/`201` (cùng payload) hoặc `409` (khác payload) | Kiểm chứng gửi lại `Idempotency-Key` trả về kết quả ban đầu mà không hoàn lượt/đặt trùng, và báo lỗi sai lệch payload (`IDEMPOTENCY_KEY_PAYLOAD_MISMATCH`) | `BR-M-09`, `TC-15`, `TC-32` |
| 14 | `PARTIAL_OPTIMIZATION` | `GET /optimization/runs/{id}/proposals` | `200` | `solverResultStatus: 'FEASIBLE'` với `2/3` buổi xếp được và `1` mục chưa xếp giải thích rõ mã lý do `HC` + nút vào danh sách chờ | `Ch. VII`, `NFR-10`, `TC-08` |
| 15 | `INFEASIBLE_OPTIMIZATION` | `GET /optimization/runs/{id}` | `200` | `jobStatus: 'COMPLETED'`, `solverResultStatus: 'INFEASIBLE'`, `scheduledRequests: 0`, chẩn đoán xung đột ràng buộc rõ ràng, giữ nguyên lịch cũ | `Ch. VII`, `TC-08` |
| 16 | `SOLVER_TIMEOUT_UNKNOWN` | `GET /optimization/runs/{id}` | `200` | `jobStatus: 'COMPLETED'`, `solverResultStatus: 'UNKNOWN'`, hiển thị *"Hết thời gian giải — chưa chứng minh vô nghiệm; lịch hiện tại được giữ nguyên"* (không bao giờ hiển thị "Vô nghiệm") | `TC-09` |
| 17 | `STALE_OPTIMIZATION_VERSION` | `POST /optimization/runs/{id}/publish` | `409` | `STALE_SCHEDULE_VERSION` (`expectedScheduleVersion` < `currentScheduleVersion`) → nhắc Admin chạy lại tối ưu trên snapshot mới | `TC-17` |
| 18 | `FACE_MISMATCH` | `POST /biometrics/verify` | `200` | `recognitionStatus: 'MISMATCH'`, `livenessStatus: 'PASS'`, `similarityScore: 0.34`, chặn check-in và làm nổi bật phương án QR/thủ công | `TC-19` |
| 19 | `LIVENESS_FAILURE` | `POST /biometrics/verify`, `POST /biometrics/enrollments` | `200` / `422` | `recognitionStatus: 'MISMATCH'`, `livenessStatus: 'FAIL'`, `livenessScore: 0.18`, kích hoạt cảnh báo chống giả mạo `aria-live="assertive"` & từ chối vào cửa | `SYS-09`, `TC-20` |
| 20 | `CAMERA_UNAVAILABLE` | Khởi tạo camera Kiosk / `POST /biometrics/verify` | `503` (hoặc trình duyệt từ chối quyền) | `BIOMETRIC_SERVICE_UNAVAILABLE` / camera dự phòng chuyển ngay giao diện Kiosk sang luồng check-in QR/mã hội viên | `TC-24` |
| 21 | `DUPLICATE_CHECK_IN` | `POST /attendance/gym/check-in` | `409` | `DUPLICATE_GYM_CHECK_IN` trong cửa sổ chống trùng lặp (ví dụ `<5 phút`) → hiển thị phiên vào phòng hiện tại mà không tạo bản ghi điểm danh trùng | `TC-22`, `TC-27` |
| 22 | `GYM_CAPACITY_EXCEEDED` | `POST /attendance/gym/check-in` | `200` (`entryAuthorized: false`) / `409` | `denialReasonCode: 'GYM_CAPACITY_FULL'`, `currentOccupancy: 80`, `maxOccupancy: 80` → hiển thị thông báo hàng chờ đầy công suất (`OccupancyMeter` đạt 100%) | `Ch. XII`, `Ch. XIV`, `TC-40` |
| 23 | `CONSENT_WITHDRAWN` | `POST /biometrics/verify`, `POST /biometrics/enrollments` | `422` | `BIOMETRIC_CONSENT_REQUIRED` (`consentStatus: 'WITHDRAWN'`) → chặn chụp/xác thực khuôn mặt và hướng dẫn hội viên dùng QR/thủ công | `MEM-21`, `TC-29` |
