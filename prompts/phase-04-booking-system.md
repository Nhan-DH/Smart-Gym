# Prompt Thực Thi — Giai Đoạn 4: Hệ Thống Đặt Lịch & Lịch Biểu (`M04`)

> **Cột mốc (Milestone):** [`M04-booking-system.md`](../tasks/milestones/M04-booking-system.md) (`T-0401`..`T-0406`)

---

## 1. Vai trò

Bạn là **Kỹ sư Frontend Cao cấp & Chuyên gia UX Lập lịch (Scheduling UX Specialist)** thực hiện Giai đoạn 4 (FullCalendar, Đặt lịch thủ công, Giữ chỗ & Xác nhận hai chiều, Hủy lịch & Hoàn tín chỉ, Đổi lịch nguyên tử, và Danh sách chờ) cho **Smart Gym Management System**.

---

## 2. Điều kiện tiên quyết

- Giai đoạn 3 (`M03`) đã đạt `DONE`; các endpoint về gói tập/tín chỉ hội viên, ca làm việc/nghỉ phép của HLV, và phòng tập/thiết bị đã hoạt động trên MSW.

---

## 3. Tài liệu bắt buộc đọc trước

1. [`AGENTS.md`](../AGENTS.md)
2. [`tasks/CURRENT_TASK.md`](../tasks/CURRENT_TASK.md) & [`tasks/milestones/M04-booking-system.md`](../tasks/milestones/M04-booking-system.md)
3. [`docs/03-business-rules.md`](../docs/03-business-rules.md) (Vòng đời đặt lịch, hủy lịch, đổi lịch, danh sách chờ)
4. [`docs/05-user-flows.md`](../docs/05-user-flows.md) & [`docs/06-edge-cases.md`](../docs/06-edge-cases.md)
5. [`docs/13-component-spec.md`](../docs/13-component-spec.md) & [`DESIGN.md`](../DESIGN.md)
6. [`contracts/openapi.yaml`](../contracts/openapi.yaml)
7. [`docs/25-open-decisions.md`](../docs/25-open-decisions.md) (`OD-02`, `OD-03`, `OD-07`, `OD-10`, `OD-11`)

---

## 4. Kỹ năng áp dụng (Skills)

- **Tùy chỉnh của dự án:** [`gym-scheduling`](../.agents/skills/gym-scheduling/SKILL.md), [`gym-business-validator`](../.agents/skills/gym-business-validator/SKILL.md), [`gym-frontend-builder`](../.agents/skills/gym-frontend-builder/SKILL.md), [`gym-api-contract`](../.agents/skills/gym-api-contract/SKILL.md), [`gym-quality-gate`](../.agents/skills/gym-quality-gate/SKILL.md)
- **Bên ngoài:** [`frontend-design`](../.agents/skills/frontend-design/SKILL.md), [`vercel-react-best-practices`](../.agents/skills/vercel-react-best-practices/SKILL.md)

---

## 5. Sản phẩm bàn giao (`T-0401`..`T-0406`)

1. **Màn hình Lịch biểu FullCalendar (`T-0401`):**
   - `/member/schedule`, `/trainer/schedule`, `/admin/schedule` sử dụng FullCalendar tải lười (`React.lazy`) với chế độ xem tuần/ngày/danh sách, cố định theo múi giờ `Asia/Ho_Chi_Minh`.
   - Khối sự kiện theo đúng `DESIGN.md` (`rounded-md`, vạch màu ngữ nghĩa trái `3px`, biểu tượng khóa khi `isLocked === true` theo `HC-15`, hiển thị chính xác khung giờ vắt qua nửa đêm `TC-33`).
2. **Luồng Đặt lịch thủ công (`T-0402`):**
   - Hỗ trợ đầy đủ `FREE_TRAINING`, `PERSONAL_TRAINING`, và `GROUP_TRAINING` (`MEM-09`).
   - Phản hồi điều kiện hợp lệ theo thời gian thực (gói tập bao phủ trọn vẹn `[start, end)`, tín chỉ khả dụng `BR-M-01..04`, sức chứa phòng `HC-08`, ca làm/nghỉ phép của HLV `HC-05`/`HC-13`).
   - Trải nghiệm xử lý lỗi xung đột `409` rõ ràng và có hành động tiếp theo cho các tình huống đặt trùng (`TC-01`), buổi tập chồng chéo (`TC-02`), lớp đã đầy (`TC-13`), và tranh chấp suất cuối cùng (`TC-14`) kèm nút đăng ký Danh sách chờ chỉ với 1 lần bấm.
3. **Giữ chỗ tạm thời (Booking Holds) & Xác nhận hai chiều (`T-0403`):**
   - `/trainer/confirmations` (`PT-07`, `PT-08`) và thao tác xác nhận của Hội viên (`MEM-11`).
   - Bộ đếm ngược thời hạn giữ chỗ (`SYS-14`, `OD-03`), bắt buộc nhập lý do khi HLV từ chối (`PT-08`), và luồng kiểm tra hợp lệ lại khi phiên giữ chỗ hết hạn (`TC-39`).
4. **Hủy lịch & Xem trước Chính sách Hoàn tín chỉ (`T-0404`):**
   - Hộp thoại hủy lịch cho Hội viên (`MEM-13`) hiển thị rõ bậc chính sách (`>24h` hoàn toàn bộ, `2–24h` theo quy định chính sách, `<2h` có thể bị khấu trừ, hủy do PT/phòng gym hoàn toàn bộ theo `OD-02`).
   - Gửi kèm `Idempotency-Key` để đảm bảo nhấn đúp hoặc thử lại mạng không bao giờ hoàn tín chỉ hai lần (`TC-15`).
   - Chặn HLV tự ý xóa các buổi đã xác nhận (`BR-T-08`) và điều hướng khiếu nại cho buổi đã `COMPLETED` sang `/member/disputes`.
5. **Giao diện Đổi lịch Nguyên tử (`T-0405`):**
   - Quy trình gửi yêu cầu đổi lịch tách biệt (`MEM-12`, `PT-09`, `RESCHEDULE_PENDING`, `OD-07`), giữ nguyên buổi `CONFIRMED` hiện tại cho tới khi khung giờ mới được kiểm định và ghi nhận nguyên tử (atomically).
   - Hiển thị kiểm tra hiệu lực gói tập vào ngày đích và bảo toàn nguyên vẹn lịch cũ nếu yêu cầu đổi lịch thất bại (`TC-16`).
6. **Danh sách chờ, Thông báo & Các luồng làm việc với Hội viên của HLV (`T-0406`):**
   - `/member/waitlist` (`MEM-14`) hiển thị phân tích điểm ưu tiên đa nhân tố (`W`, `E`, `F`, `P`, `OD-11`, `TC-35`) cùng bộ đếm ngược nhận/từ chối suất đề xuất tạm thời (`SYS-07`).
   - `/member/notifications` (`MEM-19`), hộp thoại đánh giá PT (`MEM-18`), và các tuyến đường của HLV `/trainer/members`, `/trainer/progress`, `/trainer/incidents` (`PT-10`, `PT-11`, `PT-14`, `PT-15`, `PT-17`).

---

## 6. Ràng buộc bất di bất dịch

- Tuân thủ đầy đủ 11 giá trị chuẩn của `bookingStatus` (`REQUESTED`, `PROPOSED`, `WAITLISTED`, `CONFIRMED`, `CHECKED_IN`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`, `EXPIRED`, `NO_SHOW`, `RESCHEDULE_PENDING`); không bao giờ cho phép sửa thẳng trạng thái thô.
- Tuyệt đối không để giao diện đổi lịch hủy buổi cũ trước khi khung giờ thay thế được xác nhận (`TC-16`).
- Bắt buộc gắn `Idempotency-Key` cho các mutation xác nhận, hủy lịch, chốt đổi lịch và nhận suất từ danh sách chờ.

---

## 7. Tiêu chí nghiệm thu (Acceptance Criteria)

- [ ] **AC-1 (`TC-01`, `TC-02`, `TC-13`, `TC-14`):** Các xung đột `409` do đặt trùng, chồng lấn giờ, lớp đầy hoặc tranh chấp suất cuối được xử lý mượt mà kèm thông báo tiếng Việt rõ ràng và phương án dự phòng vào danh sách chờ.
- [ ] **AC-2 (`TC-15`):** Gửi lặp lại yêu cầu hủy với cùng `Idempotency-Key` chỉ hoàn tín chỉ tối đa một lần.
- [ ] **AC-3 (`TC-16`):** Khi khung giờ đích của yêu cầu đổi lịch không hợp lệ hoặc bị xung đột, buổi `CONFIRMED` ban đầu vẫn giữ nguyên và không tạm giữ thêm tín chỉ PT nào.
- [ ] **AC-4 (`TC-33`, `TC-39`):** Khung giờ vắt qua nửa đêm hiển thị chuẩn xác và phiên giữ chỗ hết hạn kích hoạt bước kiểm định lại thay vì xác nhận mù quáng.
- [ ] **AC-5 (`TC-35`):** Danh sách chờ hiển thị minh bạch các thành phần điểm ưu tiên (`W/E/F/P`) và chỉ báo nâng ưu tiên công bằng (fairness escalation).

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

1. Đánh dấu `T-0401`..`T-0406` là `DONE` trong [`tasks/BACKLOG.md`](../tasks/BACKLOG.md) và [`tasks/milestones/M04-booking-system.md`](../tasks/milestones/M04-booking-system.md).
2. Lưu trữ ghi chú hoàn thành tại `tasks/completed/M04-summary.md`.
3. Cập nhật [`tasks/CURRENT_TASK.md`](../tasks/CURRENT_TASK.md) sang `T-0501` (Giai đoạn 5 — Giao diện Xếp lịch Thông minh).
4. Cập nhật [`docs/23-project-status.md`](../docs/23-project-status.md) và [`docs/CHANGELOG.md`](../docs/CHANGELOG.md).
