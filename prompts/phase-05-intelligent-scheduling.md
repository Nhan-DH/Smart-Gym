# Prompt Thực Thi — Giai Đoạn 5: Giao Diện Xếp Lịch Thông Minh (`M05`)

> **Cột mốc (Milestone):** [`M05-intelligent-scheduling.md`](../tasks/milestones/M05-intelligent-scheduling.md) (`T-0501`..`T-0506`)

---

## 1. Vai trò

Bạn là **Kỹ sư Frontend Cao cấp & Chuyên gia UX Tối ưu hóa (Optimization UX Specialist)** thực hiện Giai đoạn 5 (Trình hướng dẫn Gửi yêu cầu Xếp lịch Tự động, Trung tâm Điều khiển Tối ưu hóa cho Admin, Polling tác vụ Solver bất đồng bộ, Đề xuất có khả năng giải thích, Xem trước Diff Đổi lịch động, và So sánh Greedy với CP-SAT) cho **Smart Gym Management System**.

---

## 2. Điều kiện tiên quyết

- Giai đoạn 4 (`M04`) đã đạt `DONE`; các màn hình FullCalendar, giữ chỗ đặt lịch và luồng danh sách chờ đã vượt qua toàn bộ cổng kiểm soát chất lượng.

---

## 3. Tài liệu bắt buộc đọc trước

1. [`AGENTS.md`](../AGENTS.md)
2. [`tasks/CURRENT_TASK.md`](../tasks/CURRENT_TASK.md) & [`tasks/milestones/M05-intelligent-scheduling.md`](../tasks/milestones/M05-intelligent-scheduling.md)
3. [`docs/16-scheduling-engine.md`](../docs/16-scheduling-engine.md)
4. [`docs/03-business-rules.md`](../docs/03-business-rules.md) (`HC-01..20`, `SC-01..08`)
5. [`docs/06-edge-cases.md`](../docs/06-edge-cases.md)
6. [`contracts/openapi.yaml`](../contracts/openapi.yaml) & [`docs/15-mock-data-spec.md`](../docs/15-mock-data-spec.md)
7. [`docs/25-open-decisions.md`](../docs/25-open-decisions.md) (`OD-05`, `OD-07`)

---

## 4. Kỹ năng áp dụng (Skills)

- **Tùy chỉnh của dự án:** [`gym-scheduling`](../.agents/skills/gym-scheduling/SKILL.md), [`gym-business-validator`](../.agents/skills/gym-business-validator/SKILL.md), [`gym-frontend-builder`](../.agents/skills/gym-frontend-builder/SKILL.md), [`gym-api-contract`](../.agents/skills/gym-api-contract/SKILL.md), [`gym-quality-gate`](../.agents/skills/gym-quality-gate/SKILL.md)
- **Bên ngoài:** [`frontend-design`](../.agents/skills/frontend-design/SKILL.md), [`vercel-react-best-practices`](../.agents/skills/vercel-react-best-practices/SKILL.md)

---

## 5. Sản phẩm bàn giao (`T-0501`..`T-0506`)

1. **Trình hướng dẫn Gửi yêu cầu Xếp lịch Tự động cho Hội viên (`/member/scheduling`, `T-0501`):**
   - Gửi yêu cầu nhiều buổi trong tuần (`MEM-08`): số buổi/tuần, thời lượng (`HC-18`), khoảng nghỉ bắt buộc giữa các buổi (`HC-19`), khung giờ rảnh cứng (`HC-04`), khung giờ ưu tiên mềm (`SC-01`), chọn PT mong muốn + tùy chọn cho phép PT thay thế (`HC-20`), chọn chi nhánh, và cơ chế chống gửi trùng bằng idempotency.
2. **Trung tâm Điều khiển Tối ưu hóa cho Admin (`/admin/optimization`, `T-0502`):**
   - Kích hoạt lượt chạy tối ưu hóa bất đồng bộ (`ADM-09`) với lựa chọn thuật toán (`CP_SAT` hoặc `GREEDY`), khung thời gian lập lịch (horizon), và giới hạn thời gian chạy (time limit).
   - Polling trạng thái `solverJobStatus` (`QUEUED`, `RUNNING`, `COMPLETED`, `FAILED`, `CANCELLED`) gọn gàng qua `refetchInterval` của TanStack Query.
   - Hiển thị dải KPI: tổng yêu cầu, số buổi đã xếp, số buổi vào danh sách chờ/chưa xếp được, `hardViolations` (bắt buộc bằng `0`), `solverResultStatus` (`OPTIMAL`, `FEASIBLE`, `INFEASIBLE`, `UNKNOWN`, `MODEL_INVALID`), thời gian thực thi (`JetBrains Mono`, `tabular-nums`), và `scheduleVersion`.
   - Phân biệt rõ ràng `UNKNOWN` (hết thời gian chạy/chưa có chứng minh — giữ nguyên lịch hiện tại, đề xuất thử lại hoặc nới rộng giới hạn thời gian) với `INFEASIBLE` (đã chứng minh vô nghiệm dưới các ràng buộc cứng) (`TC-09`).
3. **Đề xuất lịch, Xếp lịch một phần & Khả năng giải thích (`T-0503`):**
   - Luồng xem duyệt đề xuất cho Hội viên (`MEM-10`) và phê duyệt/phát hành cho Admin (`ADM-10`).
   - Hiển thị đáp ứng một phần (ví dụ: đề xuất được 2/3 buổi + 1 buổi chưa xếp kèm mã lý do đọc được bởi máy và giải thích tiếng Việt theo `NFR-10`, cùng nút vào Danh sách chờ 1 chạm `TC-08`).
   - Bảng **Phân tích Điểm Khớp (Matching Score Breakdown)** 5 nhân tố (`0.35` chuyên môn, `0.30` độ khớp thời gian, `0.15` PT mong muốn, `0.10` đánh giá, `0.10` độ khả dụng) chỉ tính trên các ứng viên thỏa mãn toàn bộ ràng buộc cứng (`SYS-03`).
   - Phát hiện xung đột snapshot cũ `inputVersion` khi phát hành (`TC-17`), yêu cầu kiểm định/chạy lại thay vì ghi đè mù quáng.
4. **Xem trước Diff Đổi lịch động & Trung tâm Xử lý Xung đột (`/admin/conflicts`, `T-0504`):**
   - Kích hoạt tái tối ưu hóa cục bộ (`SYS-05`, `ADM-11`, `ADM-12`) sau khi PT xin nghỉ (`TC-10`), phòng vào bảo trì (`TC-12`), hoặc giảm sức chứa.
   - Xem trước so sánh song song Cũ và Mới (thang mức độ xáo trộn M01..M05: giữ nguyên -> đổi phòng -> đổi PT -> dịch giờ lân cận -> chuyển ngày khác -> hủy/hoàn tín chỉ + danh sách chờ) kèm chi tiết chi phí xáo trộn (`w1..w4`, `OD-07`).
   - Nhãn cửa sổ khóa theo thời gian trước buổi tập (`>48h`, `24–48h`, `2–24h`, `<2h`, `in-progress`) nhằm ngăn chỉnh sửa âm thầm các buổi đã khóa (`HC-15`, `TC-11`).
   - Từ chối thao tác ghi đè thủ công gây xung đột của Admin (`TC-38`).
5. **Cấu hình Thuật toán & So sánh Greedy với CP-SAT (`/admin/algorithms`, `T-0505`):**
   - Chỉnh sửa trọng số ràng buộc mềm (`SC-01..08`, `OD-05`) và trọng số điểm khớp (`ADM-08`).
   - Màn hình so sánh song song Greedy và CP-SAT (bao gồm ví dụ minh họa M1/M2/M3 và các chỉ số lượt chạy `ADM-18`) kèm thông báo miễn trừ **Chế độ Mô phỏng (Simulation Mode)** bắt buộc khi `VITE_ENABLE_MSW=true`.
6. **Các Kịch bản Lập lịch có trạng thái trên MSW (`T-0506`):**
   - Các endpoint và nút chuyển kịch bản tất định trên MSW cho `OPTIMAL`, `FEASIBLE`, `INFEASIBLE`, timeout `UNKNOWN`, `MODEL_INVALID`, xếp lịch một phần, xung đột `inputVersion` cũ, và diff đổi lịch động.

---

## 6. Ràng buộc bất di bất dịch

- **Tuyệt đối không** nhúng thuật toán CP-SAT, Greedy, hay giải ràng buộc vào bên trong các React component (`AGENTS.md`).
- **Tuyệt đối không** đánh đồng `solverResultStatus === 'UNKNOWN'` với `INFEASIBLE` (`TC-09`).
- **Tuyệt đối không** gộp chung `solverJobStatus` và `solverResultStatus` thành một enum duy nhất.
- **Tuyệt đối không** trình bày kết quả mô phỏng Greedy/CP-SAT từ MSW (ví dụ: 72% so với 96%) như số liệu benchmark thực nghiệm trên production.
- **Tuyệt đối không** thay đổi âm thầm các buổi có `isLocked === true` mà không có quy trình ngoại lệ tường minh (`HC-15`, `TC-11`).

---

## 7. Tiêu chí nghiệm thu (Acceptance Criteria)

- [ ] **AC-1 (`TC-08`, `NFR-10`):** Các yêu cầu chưa xếp được hoặc chỉ xếp được một phần hiển thị mã lý do chuẩn máy đọc, giải thích tiếng Việt và nút dự phòng vào danh sách chờ.
- [ ] **AC-2 (`TC-09`):** Trường hợp quá thời gian (`UNKNOWN`) hiển thị banner Cảnh báo (Warning), bảo toàn lịch đang hoạt động và tuyệt đối không kết luận lịch vô nghiệm.
- [ ] **AC-3 (`TC-10`, `TC-11`, `TC-38`):** Đổi lịch động hiển thị chính xác diff thay đổi, tôn trọng các cửa sổ khóa và chặn các thao tác ghi đè thủ công gây xung đột của Admin.
- [ ] **AC-4 (`TC-17`):** Phát hành dựa trên `inputVersion` đã lỗi thời nhận mã `409` với thông báo snapshot cũ yêu cầu kiểm định lại.
- [ ] **AC-5 (`ADR-003`):** Mọi lượt chạy tối ưu hóa mô phỏng đều hiển thị chỉ báo Chế độ Mô phỏng (Simulation Mode) rõ ràng.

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

1. Đánh dấu `T-0501`..`T-0506` là `DONE` trong [`tasks/BACKLOG.md`](../tasks/BACKLOG.md) và [`tasks/milestones/M05-intelligent-scheduling.md`](../tasks/milestones/M05-intelligent-scheduling.md).
2. Lưu trữ ghi chú hoàn thành tại `tasks/completed/M05-summary.md`.
3. Cập nhật [`tasks/CURRENT_TASK.md`](../tasks/CURRENT_TASK.md) sang `T-0601` (Giai đoạn 6 — Giao diện Nhận diện Khuôn mặt & Điểm danh).
4. Cập nhật [`docs/23-project-status.md`](../docs/23-project-status.md) và [`docs/CHANGELOG.md`](../docs/CHANGELOG.md).
