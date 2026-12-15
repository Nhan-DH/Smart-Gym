# M05 — Phase 5: Giao diện Xếp lịch Thông minh

- **Milestone ID:** `M05`
- **Giai đoạn (Phase):** `Phase 5 — Intelligent Scheduling`
- **Trạng thái (Status):** `NOT_STARTED`
- **Phụ thuộc vào (Depends On):** [`M04-booking-system.md`](M04-booking-system.md) (`NOT_STARTED`)
- **Prompt thực thi (Execution Prompt):** [`prompts/phase-05-intelligent-scheduling.md`](../../prompts/phase-05-intelligent-scheduling.md)

---

## 1. Mục tiêu

Bàn giao trải nghiệm người dùng cốt lõi về **Xếp lịch Thông minh Đa ràng buộc**: Trình hướng dẫn yêu cầu xếp lịch tự động cho Hội viên, Trung tâm điều khiển Xếp lịch cho Admin với cơ chế thăm dò tác vụ solver bất đồng bộ, giao diện duyệt đề xuất xếp lịch bán phần kèm mã lý do chưa xếp được có thể đọc bằng máy và ngăn kéo giải thích 5 yếu tố Matching Score, xem trước đối chiếu dời lịch động có bảo vệ khung giờ khóa, cùng màn hình cấu hình/so sánh thuật toán Greedy vs. CP-SAT.

---

## 2. Tiêu chí đầu vào & đầu ra

- **Tiêu chí đầu vào (Entry Criteria):**
  - `M04` đã hoàn thành; lịch FullCalendar, cơ chế giữ chỗ đặt lịch và luồng danh sách chờ đang vận hành ổn định.
- **Tiêu chí đầu ra (Exit Criteria):**
  - [ ] Tất cả tác vụ `T-0501`..`T-0506` được đánh dấu `DONE`.
  - [ ] `solverJobStatus` (`QUEUED`, `RUNNING`, `COMPLETED`, `FAILED`, `CANCELLED`) được tách biệt chặt chẽ với `solverResultStatus` (`OPTIMAL`, `FEASIBLE`, `INFEASIBLE`, `UNKNOWN`, `MODEL_INVALID`).
  - [ ] Trạng thái quá thời gian (`UNKNOWN`) TUYỆT ĐỐI KHÔNG bị gắn nhãn hay xử lý như `INFEASIBLE` (`TC-09`).
  - [ ] Thao tác xuất bản đề xuất kiểm chứng `inputVersion` chống dữ liệu snapshot cũ (`TC-17`) và cưỡng chế `hardViolations = 0` (`NFR-05`).
  - [ ] Dời lịch động tôn trọng tuyệt đối các khung giờ khóa (`>48h`, `24–48h`, `2–24h`, `<2h`, `in-progress`, `HC-15`, `TC-11`) và hiển thị đối chiếu song song Lịch cũ vs. Lịch mới (`TC-10`).
  - [ ] Toàn bộ đầu ra solver mô phỏng bằng MSW đều mang nhãn công bố **Chế độ Mô phỏng / Mock** rõ ràng (`ADR-003`).

---

## 3. Danh sách tác vụ

| Task ID | Tiêu đề | Phụ thuộc | Trạng thái |
| --- | --- | --- | --- |
| `T-0501` | Xây dựng Trình hướng dẫn Yêu cầu xếp lịch thông minh cho Hội viên (`/member/scheduling`) | `T-0301`, `T-0401` | `NOT_STARTED` |
| `T-0502` | Xây dựng Trung tâm điều khiển Tối ưu hóa Admin & Thăm dò tác vụ Solver bất đồng bộ (`/admin/optimization`) | `T-0401`, `T-0501` | `NOT_STARTED` |
| `T-0503` | Xây dựng Giao diện duyệt Đề xuất lịch, Xếp lịch bán phần & Ngăn kéo giải thích | `T-0502` | `NOT_STARTED` |
| `T-0504` | Xây dựng Xem trước chênh lệch Dời lịch động & Trung tâm xử lý xung đột (`/admin/conflicts`) | `T-0502`, `T-0305` | `NOT_STARTED` |
| `T-0505` | Xây dựng Giao diện cấu hình thuật toán & So sánh Greedy vs. CP-SAT (`/admin/algorithms`) | `T-0502` | `NOT_STARTED` |
| `T-0506` | Bổ sung các kịch bản mô phỏng bộ xếp lịch có trạng thái trên MSW | `T-0502`..`T-0505` | `NOT_STARTED` |

---

## 4. Các mã yêu cầu được bao phủ

- **Mục tiêu & Tác nhân:** `OBJ-01..05`, `OBJ-09`, `OBJ-10`, `MEM-08`, `MEM-10`, `ADM-08`, `ADM-09`, `ADM-10`, `ADM-11`, `ADM-12`, `ADM-18`, `SYS-03`, `SYS-04`, `SYS-05`, `SYS-06`.
- **Ràng buộc & NFR:** `HC-01..20`, `SC-01..08`, `NFR-03`, `NFR-04`, `NFR-05`, `NFR-10`, `NFR-11`.
- **Ca kiểm thử & Quyết định mở:** `TC-06`, `TC-07`, `TC-08`, `TC-09`, `TC-10`, `TC-11`, `TC-17`, `TC-34`, `TC-35`, `TC-38`, `OD-05`, `OD-07`.

---

## 5. Rủi ro & Biện pháp giảm thiểu

| Rủi ro | Biện pháp giảm thiểu |
| --- | --- |
| Nhúng thuật toán tham lam (greedy)/solver trực tiếp bên trong React components | Nghiêm cấm tuyệt đối (`AGENTS.md`); mọi lượt chạy solver đều thực thi sau endpoint OpenAPI chuẩn `/optimization/runs` (MSW ở Phase 5, Python CP-SAT qua NestJS ở Phase 10). |
| Diễn giải sai các con số mô phỏng Greedy/CP-SAT (72%/96%) thành kết quả đối chuẩn thực nghiệm | Hiển thị huy hiệu mô phỏng không thể tắt kèm chú thích giải thích mỗi khi `simulationMode === true`. |

---

## 6. Cổng kiểm chứng (Verification Gate)

- Cả 6 lệnh chất lượng chạy đạt; các bài kiểm thử Vitest + MSW xác minh `OPTIMAL`, `FEASIBLE`, `INFEASIBLE`, timeout `UNKNOWN`, `MODEL_INVALID`, đề xuất bán phần, `inputVersion` cũ (`TC-17`), từ chối di dời buổi đã khóa (`TC-11`), và chặn ghi đè xung đột của Admin (`TC-38`).
