# Prompt Thực Thi — Giai Đoạn 6: Giao Diện Nhận Diện Khuôn Mặt & Điểm Danh (`M06`)

> **Cột mốc (Milestone):** [`M06-face-attendance.md`](../tasks/milestones/M06-face-attendance.md) (`T-0601`..`T-0606`)

---

## 1. Vai trò

Bạn là **Kỹ sư Frontend Cao cấp & Chuyên gia UX Sinh trắc học/Quyền riêng tư** thực hiện Giai đoạn 6 (Chấp thuận & Rút lại Chấp thuận Sinh trắc học, Đăng ký Khuôn mặt với vòng đời camera an toàn, Xác thực 1:1 tại Kiosk & Dự phòng, Tách biệt Điểm danh Vào phòng Gym và Điểm danh Buổi tập, Điểm danh Buổi tập cho HLV, và Xử lý Khiếu nại có kiểm toán) cho **Smart Gym Management System**.

---

## 2. Điều kiện tiên quyết

- Giai đoạn 2 (khung giao diện tối `/kiosk`) và Giai đoạn 4 (vòng đời đặt lịch đã xác nhận) đã đạt `DONE`.

---

## 3. Tài liệu bắt buộc đọc trước

1. [`AGENTS.md`](../AGENTS.md) (đặc biệt Mục 8 — Quy tắc Bảo mật, Quyền riêng tư & Sinh trắc học)
2. [`tasks/CURRENT_TASK.md`](../tasks/CURRENT_TASK.md) & [`tasks/milestones/M06-face-attendance.md`](../tasks/milestones/M06-face-attendance.md)
3. [`docs/17-face-recognition.md`](../docs/17-face-recognition.md)
4. [`docs/18-security-privacy.md`](../docs/18-security-privacy.md)
5. [`docs/06-edge-cases.md`](../docs/06-edge-cases.md) (Ma trận sự cố điểm danh & sinh trắc học)
6. [`contracts/openapi.yaml`](../contracts/openapi.yaml) & [`DESIGN.md`](../DESIGN.md)
7. [`docs/25-open-decisions.md`](../docs/25-open-decisions.md) (`OD-08`, `OD-09`, `OD-12`)

---

## 4. Kỹ năng áp dụng (Skills)

- **Tùy chỉnh của dự án:** [`gym-attendance`](../.agents/skills/gym-attendance/SKILL.md), [`gym-business-validator`](../.agents/skills/gym-business-validator/SKILL.md), [`gym-frontend-builder`](../.agents/skills/gym-frontend-builder/SKILL.md), [`gym-api-contract`](../.agents/skills/gym-api-contract/SKILL.md), [`gym-quality-gate`](../.agents/skills/gym-quality-gate/SKILL.md)
- **Bên ngoài:** [`frontend-design`](../.agents/skills/frontend-design/SKILL.md), [`web-design-guidelines`](../.agents/skills/web-design-guidelines/SKILL.md)

---

## 5. Sản phẩm bàn giao (`T-0601`..`T-0606`)

1. **Quản lý Chấp thuận & Chính sách Sinh trắc học (`T-0601`):**
   - Cổng chấp thuận tại `/member/face-enrollment` (`consentStatus`: `NOT_GRANTED`, `GRANTED`, `WITHDRAWN`, `OD-08`) ghi nhận phiên bản chính sách, công bố mục đích sử dụng và dấu thời gian trước khi mở tính năng chụp camera.
   - Nút **Rút lại Chấp thuận Sinh trắc học** 1 chạm (`MEM-21`) kèm hộp thoại xác nhận, lập tức thu hồi mọi mẫu khuôn mặt đang hoạt động (`TC-29`) và chuyển hội viên sang check-in bằng QR/thủ công.
   - `/admin/biometrics` (`ADM-14`, `ADM-21`) theo dõi trạng thái thiết bị camera, phiên bản tương thích mô hình (`TC-37`) và chính sách ngưỡng cấu hình (tuyệt đối không hiển thị vector embedding).
2. **Trình hướng dẫn Đăng ký Khuôn mặt với Vòng đời `getUserMedia` an toàn (`T-0602`):**
   - Hook tập trung `useCameraStream` CHỈ yêu cầu mở camera sau thao tác tường minh của người dùng và khi có trạng thái chấp thuận `GRANTED` (`MEM-04`).
   - Đảm bảo gọi `track.stop()` trong mọi tình huống đóng modal, nhấn hủy, unmount component và chuyển trang.
   - Phản hồi chất lượng ảnh & chống giả mạo rõ ràng (`NO_FACE`, `MULTIPLE_FACES`, `POOR_QUALITY`, `LIVENESS_FAIL`, gián đoạn mạng mà không kích hoạt mẫu dở dang) và quy trình đăng ký lại tự động thu hồi các mẫu trước đó (`TC-37`).
3. **Xác thực 1:1 tại Kiosk, Cấp quyền Vào phòng & Dự phòng (`/kiosk`, `T-0603`):**
   - Giao diện vận hành nền tối ưu tiên **Xác thực 1:1 (1:1 Verification)** (nhập mã hội viên hoặc quét QR + chụp khuôn mặt trực tiếp) (`MEM-15`, `MEM-16`).
   - Hiển thị tách bạch hai giai đoạn độc lập:
     - **Giai đoạn 1 — Xác thực Danh tính:** `recognitionStatus` (`VERIFIED`, `AMBIGUOUS`, `MISMATCH`, `NO_FACE`, `MULTIPLE_FACES`, `POOR_QUALITY`, `SERVICE_UNAVAILABLE`) + `livenessStatus` (`PASS`, `FAIL`, `INDETERMINATE`, `NOT_RUN`).
     - **Giai đoạn 2 — Cấp quyền Vào phòng Gym:** kiểm tra `accountStatus`, `membershipStatus`, quyền truy cập chi nhánh, giờ mở cửa và sức chứa hiện tại của phòng gym (`TC-18`..`TC-21`, `TC-28`).
   - Chống quét trùng liên tiếp trong thời gian ngắn (`TC-22`), luôn có lối mở nhanh **QR / Điểm danh Thủ công được ủy quyền** (`TC-24`, `OD-12`), và hiển thị thông báo Chế độ Mô phỏng khi chạy MSW.
4. **Lịch sử Điểm danh Vào phòng vs. Buổi tập & Khiếu nại của Hội viên (`/member/attendance`, `/member/disputes`, `T-0604`):**
   - Tách riêng hoàn toàn các tab/thẻ cho **Điểm danh Vào phòng Gym** (`gymAttendanceStatus`: `CHECKED_IN`, `CHECKED_OUT`, `OPEN_MISSING_CHECKOUT`, `DENIED`) và **Điểm danh Buổi tập** (`sessionAttendanceStatus`: `PRESENT`, `LATE`, `ABSENT`, `EXCUSED`, `PENDING_VERIFICATION`) (`MEM-17`).
   - Ghi chú tường minh rằng việc check-in vào phòng sớm (ví dụ 16:00) KHÔNG tự động đánh dấu buổi PT lúc 18:00 là `PRESENT`, kèm nhắc nhở check-out đối với phiên mở chưa đóng (`TC-27`).
   - Luồng gửi Khiếu nại Điểm danh cho Hội viên (`MEM-20`) và theo dõi tiến độ xử lý.
5. **Điểm danh & Hoàn thành Buổi tập cho HLV (`/trainer/attendance`, `T-0605`):**
   - Hướng dẫn cửa sổ check-in (`-15m` quá sớm, `-15m..+5m` đúng giờ, `+5m..+15m` trễ, `>+15m` cần xác minh theo `OD-09`, `TC-25`).
   - Bắt đầu buổi tập (`CHECKED_IN -> IN_PROGRESS`), hoàn thành buổi tập (`IN_PROGRESS -> COMPLETED`, `PT-12` gắn `Idempotency-Key` chống trừ tín chỉ 2 lần `BR-M-05`/`BR-M-09`), báo hội viên vắng mặt (`PT-13`), và cơ chế bảo vệ hội viên khi HLV vắng mặt (`TC-26`).
6. **Xử lý Ngoại lệ Điểm danh & Giải quyết Khiếu nại cho Admin (`/admin/attendance`, `/admin/disputes`, `T-0606`):**
   - Hàng đợi ngoại lệ (`OPEN_MISSING_CHECKOUT`, `AMBIGUOUS`, `LIVENESS_FAIL`, `ADM-15`) và quy trình giải quyết khiếu nại (`ADM-16`) bắt buộc nhập lý do kiểm toán (`NFR-06`).

---

## 6. Ràng buộc bất di bất dịch

- **Tuyệt đối không** lưu ảnh khuôn mặt thô, khung hình camera dạng base64, hoặc face embedding vào `localStorage`, `sessionStorage`, Zustand persistence, console log, analytics, MSW fixture, hay Git (`AGENTS.md`).
- **Tuyệt đối không** trả về biometric embedding qua các API response phía frontend.
- **Tuyệt đối không** tự động mở webcam khi chưa có thao tác người dùng và chưa đạt chấp thuận `GRANTED`.
- **Tuyệt đối không** đánh đồng `recognitionStatus === 'VERIFIED'` với việc tự động cho vào phòng gym (`TC-21`), hoặc đánh đồng `gymAttendanceStatus === 'CHECKED_IN'` với `sessionAttendanceStatus === 'PRESENT'`.
- **Tuyệt đối không** trình bày điểm nhận diện/liveness mô phỏng từ MSW như kết quả suy luận ArcFace/chống giả mạo thật.

---

## 7. Tiêu chí nghiệm thu (Acceptance Criteria)

- [ ] **AC-1 (`TC-29`):** Quá trình đăng ký khuôn mặt bị chặn cho tới khi `consentStatus === 'GRANTED'`, và thao tác rút lại chấp thuận lập tức vô hiệu hóa check-in khuôn mặt trong khi vẫn giữ nguyên check-in QR/thủ công.
- [ ] **AC-2 (`AGENTS.md`):** Unit/RTL test chứng minh toàn bộ `MediaStreamTrack` đều được dừng khi unmount, đóng hộp thoại hoặc chuyển route, và `localStorage`/`sessionStorage` chứa 0 khóa ảnh hoặc embedding.
- [ ] **AC-3 (`TC-18`..`TC-24`, `TC-28`):** Kiosk xử lý chuẩn các trường hợp xác thực thành công + gói còn hạn, xác thực thành công + gói hết hạn bị từ chối (`TC-21`), khuôn mặt lạ (`TC-19`), lỗi liveness (`TC-20`), nhiều khuôn mặt (`TC-23`), điểm mơ hồ (`TC-28`), quét trùng liên tiếp (`TC-22`), và dự phòng khi hỏng camera/mất dịch vụ (`TC-24`).
- [ ] **AC-4 (`TC-25`, `TC-26`, `TC-27`):** Check-in trễ, bảo vệ không phạt hội viên khi PT vắng mặt, và phiên mở thiếu check-out được xử lý nhất quán trên các giao diện Member, Trainer và Admin.
- [ ] **AC-5 (`NFR-06`):** Mọi thao tác điều chỉnh điểm danh hoặc giải quyết khiếu nại của Admin đều bắt buộc nhập lý do và ghi nhận vết kiểm toán.

---

## 8. Lệnh kiểm chứng

```bash
npm run lint
npm run format:check
npm run typecheck
npm run test
npm run test:e2e
npm run build
```

---

## 9. Hướng dẫn cập nhật trạng thái sau giai đoạn

1. Đánh dấu `T-0601`..`T-0606` là `DONE` trong [`tasks/BACKLOG.md`](../tasks/BACKLOG.md) và [`tasks/milestones/M06-face-attendance.md`](../tasks/milestones/M06-face-attendance.md).
2. Lưu trữ ghi chú hoàn thành tại `tasks/completed/M06-summary.md`.
3. Cập nhật [`tasks/CURRENT_TASK.md`](../tasks/CURRENT_TASK.md) sang `T-0701` (Giai đoạn 7 — Phân tích & Thông tin Vận hành).
4. Cập nhật [`docs/23-project-status.md`](../docs/23-project-status.md) và [`docs/CHANGELOG.md`](../docs/CHANGELOG.md).
