# 09 — Hướng dẫn Hợp đồng API (API Contract Guide)

**Đặc tả chuẩn máy đọc:** [contracts/openapi.yaml](../contracts/openapi.yaml) (`OpenAPI 3.0.3`)  
**Các ADR liên quan:** [ADR-003](decisions/ADR-003-mock-api.md) · [ADR-004](decisions/ADR-004-nestjs-backend.md) · [ADR-005](decisions/ADR-005-python-ai-services.md)  
**Quy tắc phân quyền:** [11-permission-matrix.md](11-permission-matrix.md) · **Kịch bản Mock:** [15-mock-data-spec.md](15-mock-data-spec.md)

---

## 1. Quản trị Hợp đồng & Đường dẫn Cơ sở (Base Path)

- **Base Path:** `/api/v1` `[Quyết định kỹ thuật đề xuất]`
- **Content Type:** `application/json; charset=utf-8` cho mọi thân yêu cầu/phản hồi.
- **Nguồn chân lý duy nhất (Single Source of Truth):** Trong Phases 1–8, MSW chặn `/api/v1/*` và phản hồi chính xác theo `contracts/openapi.yaml`. Ở Phase 9, các controller và decorator Swagger của NestJS triển khai cùng đường dẫn, DTO, mã trạng thái và hợp đồng lỗi.
- **Định dạng Ngày & Giờ:** Mọi dấu thời gian dùng **ISO-8601 UTC** (`YYYY-MM-DDTHH:mm:ssZ`). Mọi khung lịch biểu diễn **khoảng nửa mở `[startTime, endTime)`**. Frontend chuyển đổi dấu thời gian UTC sang `Asia/Ho_Chi_Minh` (`UTC+07:00`) để hiển thị.

---

## 2. Xác thực & Phân quyền Thiết bị

1. **Các Cổng Người dùng (`MEMBER`, `TRAINER`, `ADMIN`):**
   - `Authorization: Bearer <accessToken>` (cơ chế bảo mật `bearerAuth`).
   - Access token là JWT sống ngắn chứa `sub`, `role`, `accountStatus` và `branchId`.
   - Luồng làm mới dùng `POST /api/v1/auth/refresh` (luân chuyển refresh token) và `POST /api/v1/auth/logout` để thu hồi phiên đang hoạt động.
2. **Kiosk Điểm danh Camera (`/kiosk`):**
   - Dùng `X-Kiosk-Device-Key` (`kioskDeviceAuth`) kết hợp phiên nhân viên/thiết bị kiosk đã xác thực nhằm ngăn dò quét sinh trắc học trái phép (`[Đặc tả gốc: Ch. XVIII]`, `ADM-14`).
3. **Tác nhân `SYSTEM`:** **Không có** thông tin đăng nhập API công khai; các worker tự động chạy nội bộ trong NestJS BullMQ.

---

## 3. Phong bì Lỗi Chuẩn & Ngữ nghĩa Mã Trạng thái HTTP

Mọi phản hồi khác 2xx trên cả MSW (Phases 1–8) và NestJS (Phase 9+) **bắt buộc** tuân thủ `ErrorResponse`:

```json
{
  "code": "BOOKING_SLOT_CONFLICT",
  "message": "Khung giờ 18:00–19:00 với HLV Trần Minh Khôi đã có lịch khác.",
  "details": {
    "constraint": "HC-02",
    "conflictingSessionId": "sess_0192a4b0",
    "trainerId": "trn_001"
  },
  "fieldErrors": [
    {
      "field": "startTime",
      "code": "OVERLAPPING_INTERVAL",
      "message": "Thời gian chọn bị trùng với lịch tập đã xác nhận."
    }
  ],
  "traceId": "trc_20261213_9f8a7c6b"
}
```

### Hợp đồng Mã Trạng thái HTTP

| Mã HTTP | Ý nghĩa | Ví dụ trong Smart Gym |
| --- | --- | --- |
| `200 OK` | Đọc thành công hoặc cập nhật trạng thái đồng bộ | `GET /bookings`, `POST /bookings/{id}/confirm`, `POST /biometrics/verify` |
| `201 Created` | Tạo tài nguyên đồng bộ thành công | `POST /auth/register`, `POST /bookings`, `POST /scheduling/requests`, `POST /biometrics/enrollments` |
| `202 Accepted` | Tiếp nhận tác vụ bất đồng bộ chạy nền | `POST /optimization/runs` (trả `runId` và `jobStatus: QUEUED` để polling) |
| `400 Bad Request` | JSON sai cú pháp, UUID không hợp lệ hoặc thiếu header bắt buộc (`Idempotency-Key`) | Thiếu `Idempotency-Key` khi thanh toán/check-in/hủy |
| `401 Unauthorized` | Thiếu, hết hạn hoặc sai JWT / khóa thiết bị kiosk | Access token hết hạn (`TC-30`) |
| `403 Forbidden` | Người gọi đã xác thực nhưng thiếu vai trò hoặc quyền sở hữu tài nguyên, hoặc tài khoản/gói bị đình chỉ | Hội viên truy cập `/admin/*` hoặc booking của hội viên khác (`TC-30`); tài khoản đình chỉ |
| `404 Not Found` | Mã tài nguyên không tồn tại (hoặc chủ đích ẩn qua ranh giới quyền sở hữu) | `bookingId` hoặc `runId` không tồn tại |
| `409 Conflict` | Xung đột đồng thời, chồng lấn, chuyển trạng thái hoặc phiên bản | Đặt trùng (`TC-01`), lớp đầy (`TC-13`/`TC-14`), lệch `version` (`TC-38`), snapshot bộ giải cũ `inputVersion` (`TC-17`), giữ chỗ hết hạn (`TC-39`), check-in lặp (`TC-22`), sai payload của khóa idempotency |
| `422 Unprocessable Entity` | Vi phạm quy tắc nghiệp vụ hoặc kiểm tra schema | Gói hết hạn (`TC-04`), không đủ lượt (`TC-03`), PT nghỉ phép (`TC-05`), `endTime <= startTime`, thiếu đồng ý sinh trắc học (`TC-29`), trượt liveness (`TC-20`) |
| `429 Too Many Requests` | Vượt quá giới hạn tần suất gọi | Thử lại xác thực sinh trắc học quá nhanh (`[Đặc tả gốc: Ch. XVIII]`) |
| `500 Internal Server Error` | Lỗi máy chủ ngoài dự kiến | Lỗi backend chưa xử lý (ghi log kèm `traceId`, trả thông điệp an toàn) |
| `503 Service Unavailable` | Dịch vụ tính toán hạ nguồn hoặc camera không khả dụng | Dịch vụ solver Python hoặc sinh trắc học ngừng hoạt động (`TC-24`), kích hoạt dự phòng QR/thủ công |

---

## 4. Phân trang, Sắp xếp & Lọc

Mọi endpoint danh sách (`GET /members`, `GET /trainers`, `GET /bookings`, `GET /waitlist`, `GET /attendance/gym`, `GET /audit-logs`, v.v.) sử dụng tham số truy vấn và phong bì phản hồi chuẩn hóa:

- **Tham số truy vấn:** `page` (số nguyên bắt đầu từ 1, mặc định `1`), `pageSize` (số nguyên `1..100`, mặc định `20`), `sortBy` (tên trường trong danh sách cho phép), `sortOrder` (`asc` | `desc`), cùng các bộ lọc miền (`branchId`, `status`, `from`, `to`, `search`).
- **Phong bì phản hồi:**
  ```json
  {
    "items": [],
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "total": 144,
      "totalPages": 8
    }
  }
  ```

---

## 5. Quy tắc Idempotency & Đồng thời Lạc quan

### 5.1 Các Endpoint Bắt buộc `Idempotency-Key` (`[Đặc tả gốc: Ch. XVII]`)

Client **bắt buộc** gửi `Idempotency-Key: <uuid-v4>` trên mọi endpoint có tác động phụ mà việc thử lại có thể gây trùng trạng thái hoặc trùng lượt PT:
- `POST /subscriptions`, `POST /subscriptions/{subscriptionId}/renew` (`TC-32`)
- `POST /scheduling/requests`
- `POST /bookings`, `POST /bookings/{bookingId}/confirm`, `POST /bookings/{bookingId}/cancel`, `POST /bookings/{bookingId}/reschedule`, `POST /bookings/{bookingId}/complete`, `POST /bookings/{bookingId}/no-show` (`TC-15`, `BR-M-09`)
- `POST /waitlist/{entryId}/accept`
- `POST /attendance/gym/check-in`, `POST /attendance/gym/check-out`, `POST /attendance/sessions/{bookingId}/check-in` (`TC-22`)

**Ngữ nghĩa phát lại (Replay Semantics):** Cùng `Idempotency-Key` + cùng payload trả về đúng mã HTTP và nội dung gốc mà không chạy lại đột biến dữ liệu. Cùng khóa nhưng khác payload trả về `409 IDEMPOTENCY_KEY_PAYLOAD_MISMATCH`.

### 5.2 Đồng thời Lạc quan (`version`)

Các thực thể vận hành có thể thay đổi đều trả về số nguyên `version`. Các yêu cầu cập nhật/chuyển trạng thái (`PATCH /bookings/{bookingId}`, `POST /bookings/{bookingId}/reschedule`, `POST /trainers/{trainerId}/leaves/{leaveId}/decision`, `POST /optimization/runs/{runId}/publish`, `POST /attendance/disputes/{disputeId}/resolve`) gửi kèm `version` (hoặc `expectedScheduleVersion`). Sai lệch phiên bản trả `409 VERSION_CONFLICT` hoặc `409 STALE_SCHEDULE_VERSION` (`TC-17`, `TC-38`).

---

## 6. Giao thức Polling Tối ưu hóa Bất đồng bộ

Tối ưu hóa lịch tập (`POST /api/v1/optimization/runs`) chạy bất đồng bộ để HTTP worker không bao giờ bị chặn bởi phiên CP-SAT kéo dài nhiều giây (`NFR-03`):

1. **Khởi chạy:** `POST /api/v1/optimization/runs` → trả **`202 Accepted`** với `{ id, jobStatus: "QUEUED", solverResultStatus: null, inputVersion, algorithm }`.
2. **Polling:** Client thăm dò `GET /api/v1/optimization/runs/{runId}` (mỗi `1500ms` qua TanStack Query `refetchInterval`) cho tới khi `jobStatus` đạt `COMPLETED`, `FAILED` hoặc `CANCELLED`.
3. **Kiểm tra kết quả:** Khi `COMPLETED`, client đọc `solverResultStatus` (`OPTIMAL` | `FEASIBLE` | `INFEASIBLE` | `UNKNOWN` | `MODEL_INVALID`) và gọi `GET /api/v1/optimization/runs/{runId}/proposals` để lấy lịch đề xuất, Matching Score và giải thích chưa xếp được (`NFR-10`). Lưu ý: `UNKNOWN` biểu thị bộ giải hết thời gian mà chưa chứng minh vô nghiệm (`TC-09`).
4. **Công bố:** Admin gọi `POST /api/v1/optimization/runs/{runId}/publish` kèm `expectedScheduleVersion`. NestJS tái kiểm tra ràng buộc cứng, lịch khóa và lượt PT trong một transaction duy nhất (`TC-17`), tạo các giữ chỗ `PROPOSED` hoặc buổi `CONFIRMED`.

---

## 7. Hợp đồng Không Phơi bày Dữ liệu Sinh trắc học

- **Không trả Embedding gốc:** Cả `GET /biometrics/enrollments`, `POST /biometrics/enrollments`, `POST /biometrics/verify` lẫn `/audit-logs` tuyệt đối không được chứa `embedding`, `encryptedEmbedding` hay vector đặc trưng sinh trắc học gốc trong phản hồi HTTP.
- **Không lưu Ảnh gốc mặc định:** `POST /biometrics/enrollments` và `POST /biometrics/verify` chỉ nhận `captureFrames` tạm thời (base64 JPEG/WebP qua HTTPS) để suy luận tức thì và xóa ngay sau xử lý (`[Đặc tả gốc: Ch. XVIII]`).
- **Tách biệt Bốn lớp trong Phản hồi:** `POST /biometrics/verify` trả đối tượng riêng cho `identityVerification` (`recognitionStatus`, `livenessStatus`, `similarityScore`), trong khi `POST /attendance/gym/check-in` trả `entryAuthorization` (`allowed`, `denialReasonCode`, `occupancy`) và `gymAttendance`, còn `POST /attendance/sessions/{bookingId}/check-in` ghi `sessionAttendance` tách biệt (`TC-18`..`TC-21`, `TC-25`).

---

## 8. Tóm tắt Danh mục Endpoint

| Miền nghiệp vụ | Các Endpoint trong `contracts/openapi.yaml` | Yêu cầu chính |
| --- | --- | --- |
| **Auth** | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me` | `MEM-01`, `PT-01`, `ADM-20`, `TC-30` |
| **Members** | `GET /members`, `GET/PATCH /members/{memberId}`, `GET/PUT /members/{memberId}/preferences`, `GET/PUT /members/{memberId}/availabilities` | `MEM-02`, `MEM-05`..`07`, `ADM-01` |
| **Trainers** | `GET/POST /trainers`, `GET/PATCH /trainers/{trainerId}`, `GET/PUT /trainers/{trainerId}/shifts`, `GET/POST /trainers/{trainerId}/leaves`, `POST /trainers/{trainerId}/leaves/{leaveId}/decision`, `GET /trainers/{trainerId}/workload` | `PT-02`..`05`, `PT-16`, `ADM-02`, `ADM-13`, `TC-05`..`07`, `TC-10` |
| **Plans & Subscriptions** | `GET/POST /membership-plans`, `GET/PATCH /membership-plans/{planId}`, `GET/POST /subscriptions`, `POST /subscriptions/{subscriptionId}/freeze`, `POST /subscriptions/{subscriptionId}/renew` | `MEM-03`, `ADM-03`, `ADM-04`, `BR-M-01`..`10`, `TC-03`, `TC-04`, `TC-32` |
| **Resources** | `GET/POST /rooms`, `GET/PATCH /rooms/{roomId}`, `GET/POST /equipment`, `GET/PATCH /equipment/{equipmentId}`, `GET/POST /resources/unavailability` | `ADM-05`..`07`, `HC-08`, `HC-09`, `HC-14`, `TC-12` |
| **Scheduling & Optimization** | `GET/POST /scheduling/requests`, `GET/DELETE /scheduling/requests/{requestId}`, `GET/POST /optimization/runs`, `GET /optimization/runs/{runId}`, `GET /optimization/runs/{runId}/proposals`, `POST /optimization/runs/{runId}/publish`, `POST /optimization/compare` | `MEM-08`, `MEM-10`, `ADM-09`, `ADM-10`, `ADM-18`, `TC-08`, `TC-09`, `TC-17` |
| **Bookings & Waitlist** | `GET/POST /bookings`, `GET/PATCH /bookings/{bookingId}`, `POST /bookings/{bookingId}/confirm`, `POST /bookings/{bookingId}/cancel`, `POST /bookings/{bookingId}/reschedule`, `POST /bookings/{bookingId}/complete`, `POST /bookings/{bookingId}/no-show`, `GET/POST /waitlist`, `DELETE /waitlist/{entryId}`, `POST /waitlist/{entryId}/accept` | `MEM-09`, `MEM-11`..`14`, `PT-06`..`09`, `PT-12`..`13`, `ADM-11`, `ADM-12`, `TC-01`, `TC-02`, `TC-11`, `TC-13`..`16`, `TC-38`, `TC-39` |
| **Biometrics & Attendance** | `GET/POST /biometrics/consents`, `POST /biometrics/consents/withdraw`, `GET/POST /biometrics/enrollments`, `POST /biometrics/verify`, `POST /attendance/gym/check-in`, `POST /attendance/gym/check-out`, `GET /attendance/gym`, `GET /attendance/sessions`, `POST /attendance/sessions/{bookingId}/check-in`, `GET/POST /attendance/disputes`, `POST /attendance/disputes/{disputeId}/resolve` | `MEM-04`, `MEM-15`..`17`, `MEM-20`, `MEM-21`, `ADM-14`..`16`, `ADM-21`, `TC-18`..`29` |
| **System, Dashboard & Audit** | `GET /notifications`, `POST /notifications/{notificationId}/read`, `GET /dashboard/summary`, `GET /audit-logs`, `GET/PUT /settings/scheduling` | `MEM-19`, `ADM-08`, `ADM-17`, `ADM-19`, `NFR-06` |

---

## 9. Các Endpoint Chủ đích Hoãn sau MVP (`[Mở rộng tương lai]`)

Các năng lực sau được chủ động loại khỏi `contracts/openapi.yaml` của MVP và ghi nhận cho lộ trình mở rộng tương lai:
- **Webhook Cổng thanh toán thật** (đối soát webhook HMAC của VNPay / MoMo / Stripe — MVP mô phỏng xác nhận thanh toán qua `POST /subscriptions` kèm `Idempotency-Key`).
- **SDK Phần cứng Cổng kiểm soát Turnstile / Access Gate** (`[Đặc tả gốc: Ch. XXV]` — MVP kiểm soát trạng thái vào cửa trên phần mềm Kiosk UI).
- **Endpoint Nhận diện Khuôn mặt 1:N** (`POST /biometrics/identify-1ton` — hoãn rõ ràng sang hậu MVP cho đến khi hoàn tất rà soát quyền riêng tư `[Quyết định mở: OD-08]` và benchmark kiểm chứng).
- **Các Endpoint Kích hoạt Suy luận / Huấn luyện lại ML Phase 11** (Dự báo công suất, No-Show, Gợi ý PT lai).
- **Endpoint Đồng bộ Lô Kiosk Ngoại tuyến** (`POST /attendance/kiosk/offline-sync` — chờ `[Quyết định mở: OD-12]` về chính sách phân quyền vào cửa khi mất mạng).
