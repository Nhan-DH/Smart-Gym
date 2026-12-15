# M06 — Phase 6: Giao diện Nhận diện Khuôn mặt & Điểm danh

- **Milestone ID:** `M06`
- **Giai đoạn (Phase):** `Phase 6 — Face Recognition & Attendance`
- **Trạng thái (Status):** `NOT_STARTED`
- **Phụ thuộc vào (Depends On):** [`M04-booking-system.md`](M04-booking-system.md) (`NOT_STARTED`)
- **Prompt thực thi (Execution Prompt):** [`prompts/phase-06-face-attendance.md`](../../prompts/phase-06-face-attendance.md)

---

## 1. Mục tiêu

Bàn giao trải nghiệm frontend **Nhận diện Khuôn mặt & Điểm danh Chống giả mạo (Liveness)** lấy sự chấp thuận (consent-first) làm trung tâm trên các giao diện Hội viên, PT, Quản trị và Kiosk—cưỡng chế chặt chẽ các quy tắc bảo vệ quyền riêng tư sinh trắc học, quản lý vòng đời camera trình duyệt an toàn, tách biệt rõ ràng giữa **Xác thực Danh tính (Identity Verification)** với **Cấp phép vào Phòng tập (Gym Entry Authorization)**, tách biệt rõ ràng giữa **Điểm danh Phòng tập (Gym Attendance)** với **Điểm danh Buổi tập (Session Attendance)**, cung cấp phương án dự phòng QR/thủ công và luồng giải quyết khiếu nại điểm danh có kiểm toán.

---

## 2. Tiêu chí đầu vào & đầu ra

- **Tiêu chí đầu vào (Entry Criteria):**
  - `M02` (khung tối `/kiosk`) và `M04` (các buổi tập đã xác nhận) đã hoàn thành.
- **Tiêu chí đầu ra (Exit Criteria):**
  - [ ] Tất cả tác vụ `T-0601`..`T-0606` được đánh dấu `DONE`.
  - [ ] Quá trình đăng ký khuôn mặt bị chặn trừ khi `consentStatus === 'GRANTED'`, và thao tác rút lại chấp thuận (`MEM-21`) vô hiệu hóa ngay lập tức mẫu khuôn mặt (`TC-29`).
  - [ ] Mọi luồng camera `getUserMedia` đều dừng toàn bộ `MediaStreamTrack` khi đóng, unmount và chuyển route; tuyệt đối không ghi ảnh thô hay embedding vào bộ nhớ trình duyệt, nhật ký hoặc dữ liệu mẫu MSW.
  - [ ] Xác thực 1:1 tại Kiosk phân tách rạch ròi Xác thực danh tính (`recognitionStatus` + `livenessStatus`) khỏi Cấp phép vào phòng tập (`accountStatus`, `membershipStatus`, chi nhánh, sức chứa) (`TC-18`..`TC-21`, `TC-28`).
  - [ ] Check-in vào phòng tập (`gymAttendanceStatus`) không bao giờ tự động đánh dấu buổi tập PT trong tương lai là `PRESENT` (`sessionAttendanceStatus`) (`TC-25`, `TC-27`).
  - [ ] Phương án check-in dự phòng bằng mã QR và thủ công có phân quyền luôn truy cập được khi camera/sinh trắc học gặp lỗi hoặc hội viên rút lại chấp thuận (`TC-24`).

---

## 3. Danh sách tác vụ

| Task ID | Tiêu đề | Phụ thuộc | Trạng thái |
| --- | --- | --- | --- |
| `T-0601` | Xây dựng Luồng Chấp thuận Sinh trắc học, Công bố chính sách & Rút lại chấp thuận (`/member/face-enrollment`, `/admin/biometrics`) | `T-0205` | `NOT_STARTED` |
| `T-0602` | Xây dựng Trình hướng dẫn Camera đăng ký khuôn mặt với vòng đời `getUserMedia` an toàn | `T-0601` | `NOT_STARTED` |
| `T-0603` | Xây dựng Giao diện Kiosk Xác thực khuôn mặt 1:1, Cấp phép vào phòng tập & Phương án dự phòng (`/kiosk`) | `T-0204`, `T-0601` | `NOT_STARTED` |
| `T-0604` | Xây dựng Lịch sử Điểm danh phòng tập vs. Điểm danh buổi tập & Khiếu nại cho Hội viên (`/member/attendance`, `/member/disputes`) | `T-0603` | `NOT_STARTED` |
| `T-0605` | Xây dựng Điểm danh buổi tập, Hoàn thành buổi & Báo vắng mặt cho PT (`/trainer/attendance`) | `T-0401`, `T-0604` | `NOT_STARTED` |
| `T-0606` | Xây dựng Xử lý ngoại lệ điểm danh, Điều chỉnh thủ công & Giải quyết khiếu nại cho Admin (`/admin/attendance`, `/admin/disputes`) | `T-0604`, `T-0605` | `NOT_STARTED` |

---

## 4. Các mã yêu cầu được bao phủ

- **Mục tiêu & Tác nhân:** `OBJ-06`, `OBJ-07`, `MEM-04`, `MEM-15`, `MEM-16`, `MEM-17`, `MEM-20`, `MEM-21`, `PT-12`, `PT-13`, `ADM-14`, `ADM-15`, `ADM-16`, `ADM-21`, `SYS-08`, `SYS-09`, `SYS-10`, `SYS-11`, `SYS-12`, `SYS-18`, `SYS-19`.
- **Ca kiểm thử & Quyết định mở:** `TC-18`..`TC-29`, `TC-37`, `OD-08`, `OD-09`, `OD-12`.

---

## 5. Rủi ro & Biện pháp giảm thiểu

| Rủi ro | Biện pháp giảm thiểu |
| --- | --- |
| Đèn LED camera vẫn sáng sau khi người dùng rời khỏi `/member/face-enrollment` hoặc `/kiosk` | Tập trung quản lý camera trong duy nhất một hook `useCameraStream` có hàm dọn dẹp unmount trong `useEffect` và các lệnh gọi `stopStream()` tường minh được xác minh bằng unit tests. |
| Trình bày xác thực khuôn mặt mô phỏng bằng MSW như suy luận ArcFace/liveness thật | Bắt buộc hiển thị huy hiệu `Chế độ mô phỏng sinh trắc học (MSW)` rõ ràng trên màn hình Kiosk và Đăng ký khuôn mặt mỗi khi `VITE_ENABLE_MSW=true`. |

---

## 6. Cổng kiểm chứng (Verification Gate)

- Cả 6 lệnh chất lượng chạy đạt; các bài kiểm thử Vitest + RTL + MSW bao phủ `TC-18`..`TC-29`, giải phóng track `getUserMedia`, và xác nhận 0 dữ liệu sinh trắc học tồn tại trong `localStorage`/`sessionStorage`.
