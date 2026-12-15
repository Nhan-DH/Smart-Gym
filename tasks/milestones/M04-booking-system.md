# M04 — Phase 4: Hệ thống Đặt lịch & Lịch biểu

- **Milestone ID:** `M04`
- **Giai đoạn (Phase):** `Phase 4 — Booking System`
- **Trạng thái (Status):** `NOT_STARTED`
- **Phụ thuộc vào (Depends On):** [`M03-business-modules.md`](M03-business-modules.md) (`NOT_STARTED`)
- **Prompt thực thi (Execution Prompt):** [`prompts/phase-04-booking-system.md`](../../prompts/phase-04-booking-system.md)

---

## 1. Mục tiêu

Triển khai hoàn chỉnh lịch biểu tương tác và vòng đời đặt lịch mang tính giao dịch trên các cổng Hội viên, PT và Quản trị: hiển thị lịch FullCalendar, đặt lịch thủ công cho buổi Tự tập/PT/Lớp nhóm, giữ chỗ đặt lịch & bộ đếm ngược xác nhận hai chiều, hủy lịch theo chính sách kèm hoàn tín chỉ bất biến (idempotent), dời lịch nguyên tử (`RESCHEDULE_PENDING`), danh sách chờ thông minh và thông báo hội viên.

---

## 2. Tiêu chí đầu vào & đầu ra

- **Tiêu chí đầu vào (Entry Criteria):**
  - `M03` đã hoàn thành; dữ liệu hội viên, đăng ký gói/tín chỉ, PT/ca làm việc, và phòng/thiết bị sẵn sàng qua MSW.
- **Tiêu chí đầu ra (Exit Criteria):**
  - [ ] Tất cả tác vụ `T-0401`..`T-0406` được đánh dấu `DONE`.
  - [ ] Mọi chuyển đổi trạng thái đặt lịch đều tuân thủ tuyệt đối máy trạng thái chuẩn (`REQUESTED`, `PROPOSED`, `WAITLISTED`, `CONFIRMED`, `CHECKED_IN`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`, `EXPIRED`, `NO_SHOW`, `RESCHEDULE_PENDING`).
  - [ ] Các xung đột 409 do đặt trùng/tranh chấp chỗ cuối (`TC-01`, `TC-13`, `TC-14`) và kiểm tra lại giữ chỗ hết hạn (`TC-39`) đều hiển thị luồng khắc phục hành động được.
  - [ ] Dời lịch thất bại vẫn bảo toàn nguyên vẹn lịch đã xác nhận ban đầu mà không phát sinh giữ tín chỉ phụ (`TC-16`).
  - [ ] Các yêu cầu hủy lịch lặp lại sử dụng `Idempotency-Key` và không bao giờ hoàn tín chỉ hai lần (`TC-15`).

---

## 3. Danh sách tác vụ

| Task ID | Tiêu đề | Phụ thuộc | Trạng thái |
| --- | --- | --- | --- |
| `T-0401` | Tích hợp giao diện lịch FullCalendar (`/member/schedule`, `/trainer/schedule`, `/admin/schedule`) | `T-0301`, `T-0304`, `T-0306` | `NOT_STARTED` |
| `T-0402` | Triển khai luồng Đặt lịch thủ công (Tự tập, PT, Lớp nhóm) với kiểm tra ràng buộc cứng theo thời gian thực | `T-0302`, `T-0401` | `NOT_STARTED` |
| `T-0403` | Triển khai giữ chỗ đặt lịch, Xác nhận hai chiều & Đếm ngược hết hạn (`/trainer/confirmations`) | `T-0402` | `NOT_STARTED` |
| `T-0404` | Triển khai Hủy lịch, Xem trước chính sách hoàn trả & Xử lý tín chỉ bất biến (Idempotent) | `T-0402` | `NOT_STARTED` |
| `T-0405` | Triển khai giao diện Yêu cầu dời lịch nguyên tử (đảm bảo an toàn `RESCHEDULE_PENDING`) | `T-0402`, `T-0403` | `NOT_STARTED` |
| `T-0406` | Triển khai giao diện Danh sách chờ thông minh (`/member/waitlist`), Thông báo & các luồng hội viên/tiến độ/sự cố của PT | `T-0403` | `NOT_STARTED` |

---

## 4. Các mã yêu cầu được bao phủ

- **Yêu cầu chức năng:** `OBJ-01`, `OBJ-05`, `OBJ-09`, `MEM-09`, `MEM-11`, `MEM-12`, `MEM-13`, `MEM-14`, `MEM-18`, `MEM-19`, `PT-06`, `PT-07`, `PT-08`, `PT-09`, `PT-10`, `PT-11`, `PT-14`, `PT-15`, `PT-17`, `SYS-01`, `SYS-02`, `SYS-07`, `SYS-13`, `SYS-14`.
- **Quy tắc & Kiểm thử:** `BR-M-01..09`, `BR-T-01..08`, `HC-01..19`, `TC-01`, `TC-02`, `TC-03`, `TC-04`, `TC-13`, `TC-14`, `TC-15`, `TC-16`, `TC-33`, `TC-35`, `TC-39`.
- **Quyết định mở:** `OD-02`, `OD-03`, `OD-07`, `OD-10`, `OD-11`.

---

## 5. Rủi ro & Biện pháp giảm thiểu

| Rủi ro | Biện pháp giảm thiểu |
| --- | --- |
| Phình dung lượng bundle FullCalendar hoặc lỗi lệch múi giờ qua nửa đêm (`TC-33`) | Nạp lười (lazy-load) các route FullCalendar và chuẩn hóa mọi phép tính khung giờ qua `date-fns` theo múi giờ `Asia/Ho_Chi_Minh` dùng khoảng nửa mở `[start, end)`. |
| Phá hủy lịch đặt ban đầu khi thao tác dời lịch thất bại (`TC-16`) | Mô hình hóa yêu cầu dời lịch thành thực thể tách biệt (`schedule_changes`), giữ nguyên buổi `CONFIRMED` hiện tại cho tới khi giao dịch xác nhận nguyên tử thành công. |

---

## 6. Cổng kiểm chứng (Verification Gate)

- Cả 6 lệnh chất lượng chạy đạt; bộ kiểm thử Vitest + MSW chứng minh đạt `TC-01`, `TC-02`, `TC-13`, `TC-14`, `TC-15`, `TC-16`, `TC-33`, và `TC-39`.
