# Prompt Thực Thi — Giai Đoạn 7: Phân Tích & Thông Tin Vận Hành (`M07`)

> **Cột mốc (Milestone):** [`M07-analytics.md`](../tasks/milestones/M07-analytics.md) (`T-0701`..`T-0704`)

---

## 1. Vai trò

Bạn là **Kỹ sư Frontend Cao cấp & Chuyên gia Trực quan hóa Dữ liệu Vận hành** thực hiện Giai đoạn 7 (Bảng điều khiển Quản trị, Mật độ Phòng tập so với Sức chứa, Khối lượng công việc & Công bằng của HLV, Biểu đồ So sánh Thuật toán Mô phỏng, và Trình tra cứu Nhật ký Kiểm toán) cho **Smart Gym Management System**.

---

## 2. Điều kiện tiên quyết

- Giai đoạn 5 (`M05`) và Giai đoạn 6 (`M06`) đã đạt `DONE`; các endpoint MSW về lập lịch, điểm danh và kiểm toán đã hoạt động đầy đủ.

---

## 3. Tài liệu bắt buộc đọc trước

1. [`AGENTS.md`](../AGENTS.md)
2. [`tasks/CURRENT_TASK.md`](../tasks/CURRENT_TASK.md) & [`tasks/milestones/M07-analytics.md`](../tasks/milestones/M07-analytics.md)
3. [`DESIGN.md`](../DESIGN.md) & [`docs/13-component-spec.md`](../docs/13-component-spec.md)
4. [`docs/16-scheduling-engine.md`](../docs/16-scheduling-engine.md) (Công thức KPI & so sánh thuật toán mô phỏng)
5. [`docs/18-security-privacy.md`](../docs/18-security-privacy.md) (Quy tắc ẩn lọc dữ liệu nhạy cảm trong nhật ký kiểm toán)
6. [`contracts/openapi.yaml`](../contracts/openapi.yaml) & [`docs/15-mock-data-spec.md`](../docs/15-mock-data-spec.md)

---

## 4. Kỹ năng áp dụng (Skills)

- **Tùy chỉnh của dự án:** [`gym-frontend-builder`](../.agents/skills/gym-frontend-builder/SKILL.md), [`gym-scheduling`](../.agents/skills/gym-scheduling/SKILL.md), [`gym-business-validator`](../.agents/skills/gym-business-validator/SKILL.md), [`gym-quality-gate`](../.agents/skills/gym-quality-gate/SKILL.md)
- **Bên ngoài:** [`frontend-design`](../.agents/skills/frontend-design/SKILL.md), [`vercel-react-best-practices`](../.agents/skills/vercel-react-best-practices/SKILL.md), [`web-design-guidelines`](../.agents/skills/web-design-guidelines/SKILL.md)

---

## 5. Sản phẩm bàn giao (`T-0701`..`T-0704`)

1. **Bảng điều khiển Vận hành & Sức chứa cho Admin (`/admin`, `/admin/analytics`, `T-0701`):**
   - Biểu đồ Recharts tải lười (`React.lazy`) sử dụng bảng màu ngữ nghĩa từ `DESIGN.md` và kiểu số thẳng cột `tabular-nums`:
     - **Mật độ Phòng tập so với Sức chứa** theo thời gian thực và theo khung giờ kèm đường cảnh báo quá tải (`ADM-17`, `SYS-16`).
     - **Tỷ lệ Xếp lịch Thành công** (`scheduled / total × 100%`) và **Phễu Điểm danh** (`SYS-17`).
     - Bộ lọc khoảng ngày và chi nhánh kết nối trực tiếp tới các endpoint analytics chuẩn trong OpenAPI.
2. **Khối lượng công việc HLV & Chỉ số Công bằng (`/trainer/workload`, `/admin/analytics`, `T-0702`):**
   - Giờ dạy đã xếp theo ngày/tuần của HLV so với giới hạn cấu hình (`PT-16`, `HC-12`, `OD-04`), thời gian chờ rảnh giữa ca (`SC-05`), và độ lệch cân bằng tải giữa các HLV (`SC-04`).
   - Bảng theo dõi mức độ công bằng đáp ứng cho hội viên, làm nổi bật các hội viên liên tiếp chưa được xếp lịch (`NFR-11`, `TC-35`).
3. **Biểu đồ So sánh Thuật toán (`/admin/algorithms`, `T-0703`):**
   - Biểu đồ cột nhóm/chỉ số bằng Recharts so sánh **Greedy** và **CP-SAT** (và vị trí cho Genetic trong tương lai nếu API trả về) theo tỷ lệ thành công, điểm hài lòng, thời gian chạy, số vi phạm ràng buộc cứng (`0`), và optimality gap (`ADM-18`).
   - Banner miễn trừ mô phỏng bắt buộc không thể đóng khi `simulationMode === true` (phân biệt rạch ròi số liệu minh họa Giai đoạn 0/MSW với benchmark thực nghiệm Giai đoạn 10).
4. **Trình tra cứu Nhật ký Kiểm toán cho Admin (`/admin/audit-logs`, `T-0704`):**
   - Bảng nhật ký bất biến có tìm kiếm và lọc (`ADM-19`, `SYS-19`, `NFR-06`) theo tác nhân, vai trò, loại thực thể, hành động, khoảng ngày và `traceId`.
   - Ngăn chi tiết (detail drawer) đảm bảo tuân thủ ẩn lọc nghiêm ngặt (tuyệt đối không có embedding sinh trắc học thô, ảnh khuôn mặt hay thông tin đăng nhập).

---

## 6. Ràng buộc bất di bất dịch

- Không đặt các chỉ số trang trí vô nghĩa (vanity metrics) — mọi KPI và biểu đồ đều phải ánh xạ vào schema analytics/audit chuẩn trong OpenAPI.
- Chia gói mã (`React.lazy`) cho các route dùng Recharts để bảo vệ hiệu năng tải ban đầu của ứng dụng.
- Mọi biểu đồ BẮT BUỘC có phần tóm tắt dữ liệu / nhãn ARIA hỗ trợ trình đọc màn hình (WCAG 2.2 AA).
- Tuyệt đối không trình bày các benchmark thuật toán mô phỏng trên MSW như kết quả đo đạc thực tế từ OR-Tools trên production.

---

## 7. Tiêu chí nghiệm thu (Acceptance Criteria)

- [ ] **AC-1 (`ADM-17`, `SYS-16`, `SYS-17`):** Biểu đồ mật độ so với sức chứa làm nổi bật ngưỡng quá tải và hiển thị tổng số dạng bảng chính xác.
- [ ] **AC-2 (`PT-16`, `NFR-11`, `TC-35`):** Màn hình khối lượng công việc HLV đối chiếu chính xác giờ đã giao với giới hạn cấu hình và phát hiện rõ sự mất cân bằng công bằng.
- [ ] **AC-3 (`ADM-18`, `ADR-003`):** Biểu đồ so sánh thuật toán hiển thị sắc nét kèm cảnh báo chế độ mô phỏng tường minh khi `VITE_ENABLE_MSW=true`.
- [ ] **AC-4 (`ADM-19`, `NFR-06`):** Bộ lọc nhật ký kiểm toán hoạt động đầy đủ theo tác nhân/thực thể/ngày/`traceId` và không chứa bất kỳ trường sinh trắc học nhạy cảm nào.
- [ ] **AC-5 (`NFR-12`):** Biểu đồ co giãn tốt trên các màn hình desktop, tablet và mobile mà không tràn khung.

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

1. Đánh dấu `T-0701`..`T-0704` là `DONE` trong [`tasks/BACKLOG.md`](../tasks/BACKLOG.md) và [`tasks/milestones/M07-analytics.md`](../tasks/milestones/M07-analytics.md).
2. Lưu trữ ghi chú hoàn thành tại `tasks/completed/M07-summary.md`.
3. Cập nhật [`tasks/CURRENT_TASK.md`](../tasks/CURRENT_TASK.md) sang `T-0801` (Giai đoạn 8 — QA Frontend, Khả năng Tiếp cận & Gia cố Hệ thống).
4. Cập nhật [`docs/23-project-status.md`](../docs/23-project-status.md) và [`docs/CHANGELOG.md`](../docs/CHANGELOG.md).
