# M07 — Phase 7: Phân tích & Báo cáo Vận hành

- **Milestone ID:** `M07`
- **Giai đoạn (Phase):** `Phase 7 — Analytics`
- **Trạng thái (Status):** `NOT_STARTED`
- **Phụ thuộc vào (Depends On):** [`M05-intelligent-scheduling.md`](M05-intelligent-scheduling.md), [`M06-face-attendance.md`](M06-face-attendance.md) (`NOT_STARTED`)
- **Prompt thực thi (Execution Prompt):** [`prompts/phase-07-analytics.md`](../../prompts/phase-07-analytics.md)

---

## 1. Mục tiêu

Cung cấp các góc nhìn phân tích vận hành thiết thực (không mang tính trang trí) và khả năng tra cứu kiểm toán sử dụng Recharts kèm bảng tóm tắt hỗ trợ tiếp cận: Bảng điều khiển Vận hành tổng quan & Giám sát Mật độ phòng tập so với Sức chứa cho Admin, Phân tích Khối lượng công việc & Độ công bằng của PT, Biểu đồ so sánh thuật toán Greedy vs. CP-SAT (được đánh dấu rõ là dữ liệu mô phỏng trong chế độ MSW), và Trình duyệt Nhật ký Kiểm toán bất biến cho Admin.

---

## 2. Tiêu chí đầu vào & đầu ra

- **Tiêu chí đầu vào (Entry Criteria):**
  - `M05` và `M06` đã hoàn thành; các endpoint MSW cho tối ưu hóa, điểm danh và kiểm toán đã được đấu nối.
- **Tiêu chí đầu ra (Exit Criteria):**
  - [ ] Tất cả tác vụ `T-0701`..`T-0704` được đánh dấu `DONE`.
  - [ ] Các chỉ số KPI vận hành tính toán chuẩn xác Tỷ lệ xếp lịch thành công (Scheduling Success Rate), Hiệu suất sử dụng PT (Trainer Utilization), Mật độ phòng tập so với Sức chứa (`ADM-17`), và Độ công bằng đáp ứng nhu cầu hội viên (`NFR-11`).
  - [ ] Các biểu đồ so sánh thuật toán (`ADM-18`) công bố rõ ràng khi đang hiển thị dữ liệu MSW mô phỏng thay vì kết quả đối chuẩn thực nghiệm của Phase 10.
  - [ ] Trình duyệt nhật ký kiểm toán (`ADM-19`, `NFR-06`) hỗ trợ lọc theo tác nhân/thực thể/hành động/ngày và không bao giờ để lộ embedding sinh trắc học hay ảnh khuôn mặt thô.
  - [ ] Mọi biểu đồ đều có bảng dữ liệu thay thế hỗ trợ tiếp cận hoặc nhãn ARIA và tuân thủ bảng màu ngữ nghĩa trong `DESIGN.md`.

---

## 3. Danh sách tác vụ

| Task ID | Tiêu đề | Phụ thuộc | Trạng thái |
| --- | --- | --- | --- |
| `T-0701` | Xây dựng Bảng điều khiển Vận hành tổng quan & Sức chứa cho Admin (`/admin`, `/admin/analytics`) | `T-0401`, `T-0606` | `NOT_STARTED` |
| `T-0702` | Xây dựng Phân tích Khối lượng công việc PT & Độ công bằng (`/trainer/workload`, `/admin/analytics`) | `T-0304`, `T-0701` | `NOT_STARTED` |
| `T-0703` | Xây dựng Biểu đồ so sánh đối chuẩn thuật toán & Chế độ xem telemetry (`/admin/algorithms`) | `T-0505`, `T-0701` | `NOT_STARTED` |
| `T-0704` | Xây dựng Trình duyệt Nhật ký Kiểm toán Admin (`/admin/audit-logs`) | `T-0606`, `T-0701` | `NOT_STARTED` |

---

## 4. Các mã yêu cầu được bao phủ

- **Chức năng & Mục tiêu:** `OBJ-02`, `OBJ-04`, `OBJ-08`, `OBJ-09`, `PT-16`, `ADM-17`, `ADM-18`, `ADM-19`, `SYS-15`, `SYS-16`, `SYS-17`, `SYS-19`.
- **NFR & Ca kiểm thử:** `NFR-06`, `NFR-11`, `NFR-12`, `TC-35`.

---

## 5. Rủi ro & Biện pháp giảm thiểu

| Rủi ro | Biện pháp giảm thiểu |
| --- | --- |
| Biểu đồ mang tính trang trí với số liệu bịa đặt | Ràng buộc chặt chẽ mọi biểu đồ vào dữ liệu phản hồi phân tích chuẩn của OpenAPI và chú giải rõ từng công thức (`Scheduling Success Rate`, `Trainer Utilization`). |
| Kích thước gói Recharts lớn ảnh hưởng tốc độ tải trang ban đầu | Tách mã (code-split) cho `/admin/analytics`, `/admin/algorithms`, và `/trainer/workload` bằng `React.lazy`. |

---

## 6. Cổng kiểm chứng (Verification Gate)

- Cả 6 lệnh chất lượng chạy đạt; các bài kiểm thử component xác minh trạng thái rỗng/lỗi của biểu đồ, sự hiện diện của biểu ngữ mô phỏng, và 0 trường sinh trắc học trong nhật ký kiểm toán.
