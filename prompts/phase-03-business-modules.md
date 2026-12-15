# Prompt Thực Thi — Giai Đoạn 3: Các Phân Hệ Nghiệp Vụ Lõi (`M03`)

> **Cột mốc (Milestone):** [`M03-business-modules.md`](../tasks/milestones/M03-business-modules.md) (`T-0301`..`T-0306`)

---

## 1. Vai trò

Bạn là **Kỹ sư Frontend Cao cấp & Chuyên gia Mô hình hóa Nghiệp vụ (Domain Modeling Specialist)** thực hiện Giai đoạn 3 (Các Phân hệ Nghiệp vụ Lõi: Hội viên, Huấn luyện viên, Gói tập & Tín chỉ PT, Khung giờ rảnh & Mục tiêu tập luyện, Ca làm việc & Tác động nghỉ phép của HLV, Phòng tập & Thiết bị) cho **Smart Gym Management System**.

---

## 2. Điều kiện tiên quyết

- Giai đoạn 2 (`M02`) đã đạt `DONE`; khung ứng dụng cho Member, Trainer, Admin và các guard RBAC đã được kiểm thử và vượt qua toàn bộ bài test.

---

## 3. Tài liệu bắt buộc đọc trước

1. [`AGENTS.md`](../AGENTS.md)
2. [`tasks/CURRENT_TASK.md`](../tasks/CURRENT_TASK.md) & [`tasks/milestones/M03-business-modules.md`](../tasks/milestones/M03-business-modules.md)
3. [`docs/02-business-requirements.md`](../docs/02-business-requirements.md)
4. [`docs/03-business-rules.md`](../docs/03-business-rules.md) (`BR-M-01..10`, `BR-T-01..10`, `HC-03..14`, `HC-20`)
5. [`docs/06-edge-cases.md`](../docs/06-edge-cases.md)
6. [`docs/08-data-model.md`](../docs/08-data-model.md) & [`contracts/openapi.yaml`](../contracts/openapi.yaml)
7. [`docs/25-open-decisions.md`](../docs/25-open-decisions.md) (`OD-01`, `OD-04`, `OD-06`)

---

## 4. Kỹ năng áp dụng (Skills)

- **Tùy chỉnh của dự án:** [`gym-frontend-builder`](../.agents/skills/gym-frontend-builder/SKILL.md), [`gym-business-validator`](../.agents/skills/gym-business-validator/SKILL.md), [`gym-api-contract`](../.agents/skills/gym-api-contract/SKILL.md), [`gym-quality-gate`](../.agents/skills/gym-quality-gate/SKILL.md)
- **Bên ngoài:** [`ponytail`](../.agents/skills/ponytail/SKILL.md), [`vercel-composition-patterns`](../.agents/skills/vercel-composition-patterns/SKILL.md), [`web-design-guidelines`](../.agents/skills/web-design-guidelines/SKILL.md)

---

## 5. Sản phẩm bàn giao (`T-0301`..`T-0306`)

1. **Hồ sơ Hội viên, Mục tiêu & Khung giờ rảnh (`T-0301`):**
   - `/member/profile` (`MEM-02`) và `/member/availability` (`MEM-05`, `MEM-06`, `MEM-07`).
   - Phân biệt rõ ràng trên giao diện giữa **Khung giờ rảnh cứng (Hard Availability Windows)** (`HC-04`, ràng buộc bắt buộc) với **Khung giờ ưu tiên mềm (Soft Preferred Hours)** (`SC-01`, ưu tiên tối ưu hóa), bộ chọn PT mong muốn và công tắc tường minh "Cho phép PT thay thế" (`HC-20`).
2. **Gói tập, Đăng ký gói & Sổ cái Tín chỉ PT (`T-0302`):**
   - `/member/membership` (`MEM-03`) và `/admin/plans` (`ADM-03`, `ADM-04`).
   - Điều khiển vòng đời gói tập (`PENDING`, `ACTIVE`, `EXPIRED`, `FROZEN`, `SUSPENDED`, `TERMINATED`) kèm cảnh báo tác động bảo lưu (freeze) khi còn lịch đặt trong tương lai (`BR-M-07`).
   - Sổ cái tín chỉ PT minh bạch hiển thị giao dịch `available`, `held`, `deducted`, và `refunded` (`BR-M-03..10`, `OD-01`) có cơ chế bảo vệ thử lại thanh toán bằng `Idempotency-Key` (`TC-32`).
   - Việc chỉnh sửa giá gói tập phải bảo toàn nguyên vẹn số tiền của các giao dịch lịch sử (`BR-M-10`).
3. **Danh mục Hội viên & Huấn luyện viên cho Quản trị (`T-0303`):**
   - `/admin/members` (`ADM-01`, `ADM-20`) và `/admin/trainers` (`ADM-02`).
   - Tách riêng cột và badge cho `accountStatus` và `membershipStatus`.
   - Hiển thị trạng thái chứng chỉ HLV và cảnh báo chứng chỉ sắp/đã hết hạn (`BR-T-06`, `BR-T-10`).
4. **Hồ sơ HLV, Chuyên môn & Ca làm việc (`T-0304`):**
   - `/trainer/profile` (`PT-02`) và `/trainer/shifts` (`PT-03`, `PT-04`).
   - Hỗ trợ khai báo ca gãy (split shifts) và giờ nghỉ giữa ca (`BR-T-02`), hiển thị giới hạn khối lượng công việc có thể cấu hình (`OD-04`, ví dụ: 8h/ngày, 40h/tuần, nghỉ 15 phút giữa buổi, tối đa 3 buổi liên tiếp), và kiểm tra tác động trước khi đổi ca (`BR-T-09`).
5. **Đơn nghỉ phép HLV & Phê duyệt kèm phân tích tác động (`T-0305`):**
   - `/trainer/leaves` (`PT-05`) và màn hình Admin duyệt nghỉ phép (`ADM-13`).
   - Trước khi phê duyệt đơn nghỉ phép, bắt buộc hiển thị danh sách chính xác và tổng số buổi tập đã xác nhận trong tương lai bị ảnh hưởng (`BR-T-05`, `HC-13`, `TC-05`) kèm nút chuyển tiếp trực tiếp sang tác vụ xếp lại lịch cục bộ (`TC-10`).
6. **Phòng tập, Thiết bị & Cấu hình Chi nhánh (`T-0306`):**
   - `/admin/resources` (`ADM-05`, `ADM-06`) và `/admin/settings` (`ADM-07`).
   - Sức chứa phòng tập (`HC-08`), khung giờ bảo trì (`HC-14`, `TC-12`), cảnh báo buổi tập tương lai khi giảm sức chứa, phân biệt thiết bị đặt trước (`reservable`) và thiết bị dùng chung (`shared`) (`HC-09`), cùng giờ mở cửa chi nhánh (`HC-03`, `OD-06`).

---

## 6. Ràng buộc bất di bất dịch

- Luôn tách biệt nghiêm ngặt `accountStatus` và `membershipStatus` ở mọi nơi.
- Tuyệt đối không hardcode `OD-01` (mô hình tín chỉ) hay `OD-04` (giới hạn khối lượng công việc) thành hằng số cố định; luôn đọc giá trị cấu hình từ `system_settings` / payload gói tập.
- Toàn bộ khoảng thời gian áp dụng kiểm định nửa mở `[start, end)` theo múi giờ `Asia/Ho_Chi_Minh`.
- Không cung cấp dropdown chỉnh sửa thẳng trường trạng thái nhằm đi vòng qua các endpoint chuyển trạng thái nghiệp vụ.

---

## 7. Tiêu chí nghiệm thu (Acceptance Criteria)

- [ ] **AC-1 (`BR-M-01..10`, `TC-03`, `TC-04`, `TC-32`):** Mua/gia hạn gói tập sử dụng `Idempotency-Key`, thao tác bảo lưu hiển thị cảnh báo lịch đặt tương lai, và sổ cái tín chỉ tách rõ số buổi đang tạm giữ (`held`) với số buổi đã trừ (`deducted`).
- [ ] **AC-2 (`BR-T-01..10`, `TC-05`):** Đổi ca làm việc của HLV có bước kiểm tra tác động (`BR-T-09`) và màn hình duyệt nghỉ phép của Admin liệt kê toàn bộ buổi tập tương lai bị ảnh hưởng trước khi xác nhận.
- [ ] **AC-3 (`HC-04`, `HC-20`):** Biểu mẫu khung giờ rảnh hội viên đảm bảo các khung giờ ưu tiên mềm nằm gọn trong các khung giờ rảnh cứng đã khai báo.
- [ ] **AC-4 (`HC-08`, `HC-09`, `HC-14`, `TC-12`):** Phòng đang ở trạng thái `MAINTENANCE` và số lượng thiết bị có thể đặt trước được phản ánh nhất quán trong MSW state và hiển thị rõ ràng.
- [ ] **AC-5 (`NFR-12`):** Tất cả bảng dữ liệu, drawer và biểu mẫu vượt qua kiểm tra WCAG 2.2 AA và responsive.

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

1. Đánh dấu `T-0301`..`T-0306` là `DONE` trong [`tasks/BACKLOG.md`](../tasks/BACKLOG.md) và [`tasks/milestones/M03-business-modules.md`](../tasks/milestones/M03-business-modules.md).
2. Lưu trữ ghi chú hoàn thành tại `tasks/completed/M03-summary.md`.
3. Cập nhật [`tasks/CURRENT_TASK.md`](../tasks/CURRENT_TASK.md) sang `T-0401` (Giai đoạn 4 — Hệ thống Đặt lịch & Lịch biểu).
4. Cập nhật [`docs/23-project-status.md`](../docs/23-project-status.md) và [`docs/CHANGELOG.md`](../docs/CHANGELOG.md).
