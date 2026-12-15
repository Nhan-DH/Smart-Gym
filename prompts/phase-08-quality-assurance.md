# Prompt Thực Thi — Giai Đoạn 8: QA Frontend, Khả Năng Tiếp Cận & Gia Cố Hệ Thống (`M08`)

> **Cột mốc (Milestone):** [`M08-frontend-qa.md`](../tasks/milestones/M08-frontend-qa.md) (`T-0801`..`T-0805`)

---

## 1. Vai trò

Bạn là **Trưởng nhóm Tự động hóa QA (Principal QA Automation Lead) & Chuyên gia Kiểm toán Khả năng Tiếp cận/Bảo mật** thực hiện Giai đoạn 8 (Bộ kiểm thử Playwright E2E toàn diện, Kiểm toán WCAG 2.2 AA bằng `axe-core`, Kiểm tra Responsive, Kiểm thử Ranh giới Phân quyền, Kiểm thử Khả năng Chịu lỗi, và Chốt bản Build Production) cho **Smart Gym Management System**.

---

## 2. Điều kiện tiên quyết

- Các giai đoạn 1–7 (`M01`..`M07`) đều đạt `DONE` và toàn bộ các route tính năng đã được kết nối vào OpenAPI client chuẩn + MSW.

---

## 3. Tài liệu bắt buộc đọc trước

1. [`AGENTS.md`](../AGENTS.md)
2. [`tasks/CURRENT_TASK.md`](../tasks/CURRENT_TASK.md) & [`tasks/milestones/M08-frontend-qa.md`](../tasks/milestones/M08-frontend-qa.md)
3. [`docs/19-testing-strategy.md`](../docs/19-testing-strategy.md)
4. [`docs/21-acceptance-criteria.md`](../docs/21-acceptance-criteria.md)
5. [`docs/22-definition-of-done.md`](../docs/22-definition-of-done.md)
6. [`docs/24-traceability-matrix.md`](../docs/24-traceability-matrix.md)
7. [`docs/06-edge-cases.md`](../docs/06-edge-cases.md) & [`DESIGN.md`](../DESIGN.md)

---

## 4. Kỹ năng áp dụng (Skills)

- **Tùy chỉnh của dự án:** [`gym-quality-gate`](../.agents/skills/gym-quality-gate/SKILL.md), [`gym-business-validator`](../.agents/skills/gym-business-validator/SKILL.md), [`gym-scheduling`](../.agents/skills/gym-scheduling/SKILL.md), [`gym-attendance`](../.agents/skills/gym-attendance/SKILL.md)
- **Bên ngoài:** [`webapp-testing`](../.agents/skills/webapp-testing/SKILL.md), [`web-design-guidelines`](../.agents/skills/web-design-guidelines/SKILL.md), [`vercel-react-best-practices`](../.agents/skills/vercel-react-best-practices/SKILL.md)

---

## 5. Sản phẩm bàn giao (`T-0801`..`T-0805`)

1. **Playwright E2E — Xác thực, RBAC & Phân hệ Nghiệp vụ (`T-0801`):**
   - Các luồng trình duyệt hoàn chỉnh cho đăng nhập Member/Trainer/Admin, chặn truy cập chéo vai trò (`TC-30`), chặn tài khoản bị đình chỉ (`BR-M-08`), mua/bảo lưu gói tập (`TC-03`, `TC-04`, `TC-32`), duyệt nghỉ phép HLV có xem trước buổi bị ảnh hưởng (`TC-05`, `TC-10`), và chặn phòng đang bảo trì (`TC-12`).
2. **Playwright E2E — Đặt lịch, Tối ưu hóa, Danh sách chờ & Đổi lịch (`T-0802`):**
   - Đặt lịch thủ công + xung đột `409` khung giờ/suất cuối (`TC-01`, `TC-02`, `TC-13`, `TC-14`), kiểm định lại khi hết hạn giữ chỗ (`TC-39`), hủy lịch lũy đẳng (`TC-15`), hoàn nguyên khi đổi lịch nguyên tử thất bại (`TC-16`), polling CP-SAT bất đồng bộ (`OPTIMAL`, `FEASIBLE`, `INFEASIBLE`, timeout `UNKNOWN` `TC-08`, `TC-09`), chặn phát hành do `inputVersion` cũ (`TC-17`), bảo vệ buổi đã khóa (`TC-11`), chặn ghi đè thủ công gây xung đột của Admin (`TC-38`), đề xuất suất theo điểm ưu tiên danh sách chờ (`TC-35`).
3. **Playwright E2E — Sinh trắc học, Kiosk, Điểm danh & Khiếu nại (`T-0803`):**
   - Chặn theo chấp thuận & rút lại chấp thuận (`TC-29`), đăng ký khuôn mặt với `getUserMedia` giả lập + đảm bảo dừng track khi chuyển trang, Kiosk xác thực 1:1 + từ chối gói hết hạn (`TC-21`), khuôn mặt lạ (`TC-19`), lỗi liveness (`TC-20`), nhiều khuôn mặt (`TC-23`), xác thực mơ hồ (`TC-28`), chống quét trùng (`TC-22`), dự phòng QR/thủ công khi lỗi camera (`TC-24`), tách biệt điểm danh vào phòng với điểm danh buổi tập (`TC-25`, `TC-26`, `TC-27`), và giải quyết khiếu nại có ghi vết kiểm toán.
4. **Kiểm toán WCAG 2.2 AA (`axe-core`) & Responsive (`T-0804`):**
   - Chạy `@axe-core/playwright` trên toàn bộ các màn hình chính của Member, Trainer, Admin và Kiosk ở các kích thước desktop (`1440×900`), tablet (`1024×768`) và mobile (`390×844`).
   - Kiểm tra điều hướng thuần bàn phím, bẫy tiêu điểm (focus traps) trong hộp thoại, hiển thị dấu tiếng Việt rõ nét và không có tràn cuộn ngang (`NFR-12`).
5. **Cổng Kiểm định Khả năng Chịu lỗi, Bảo mật & Bản Build Production (`T-0805`):**
   - Xác minh ứng dụng phục hồi gọn gàng khi mất mạng, gặp lỗi dịch vụ `500/503`, và phản hồi chậm với trạng thái skeleton mà không phát sinh unhandled promise rejection hay lỗi console.
   - Xác minh `VITE_ENABLE_MSW=false npm run build` thành công, không đăng ký MSW trong bản build production và không có bất kỳ khóa sinh trắc học/PII nào trong `localStorage`/`sessionStorage`.
   - Khẳng định không còn nút chết hoặc đích điều hướng tạm bợ ở bất kỳ đâu trong ứng dụng.

---

## 6. Ràng buộc bất di bất dịch

- **Tuyệt đối không** làm yếu, bỏ qua (`skip`) hoặc xóa bài test bị lỗi để ép CI xanh (`AGENTS.md`).
- **Tuyệt đối không** dùng lệnh chờ cứng tùy tiện `waitForTimeout()` — luôn dùng locator tất định của Playwright, cơ chế reset MSW store và khẳng định trạng thái mạng/giao diện.
- **Tuyệt đối không** tuyên bố bộ kiểm thử E2E mô phỏng frontend Giai đoạn 8 chứng minh được khóa đồng thời của PostgreSQL hay độ chính xác thực tế của ArcFace — phải ghi rõ ranh giới kiểm chứng thuộc Giai đoạn 9–10.

---

## 7. Tiêu chí nghiệm thu (Acceptance Criteria)

- [ ] **AC-1:** Toàn bộ bộ test Playwright E2E thuộc `T-0801`..`T-0803` vượt qua tất định và không bị chập chờn (flake) qua 2 lần chạy liên tiếp.
- [ ] **AC-2:** Có 0 vi phạm khả năng tiếp cận mức `critical` hoặc `serious` từ `axe-core` trên tất cả các tuyến đường và kích thước màn hình được kiểm toán.
- [ ] **AC-3 (`TC-30`):** Toàn bộ bài kiểm thử ranh giới tuyến đường và quyền gọi API trái phép đều vượt qua.
- [ ] **AC-4:** Bản build production (`VITE_ENABLE_MSW=false npm run build`) biên dịch sạch với 0 lỗi TypeScript, ESLint hoặc lỗi runtime console.
- [ ] **AC-5:** Mọi bước kiểm tra tự động (`lint`, `format:check`, `typecheck`, `test`, `test:e2e`, `build`) đều đã được chạy thực tế và ghi nhận đầu ra trung thực.

---

## 8. Lệnh kiểm chứng

```bash
npm run lint
npm run format:check
npm run typecheck
npm run test
npm run test:e2e
VITE_ENABLE_MSW=false npm run build
```

---

## 9. Hướng dẫn cập nhật trạng thái sau giai đoạn

1. Đánh dấu `T-0801`..`T-0805` là `DONE` trong [`tasks/BACKLOG.md`](../tasks/BACKLOG.md) và [`tasks/milestones/M08-frontend-qa.md`](../tasks/milestones/M08-frontend-qa.md).
2. Lưu trữ ghi chú hoàn thành cùng báo cáo ranh giới kiểm thử Frontend và Backend tại `tasks/completed/M08-summary.md`.
3. Cập nhật [`tasks/CURRENT_TASK.md`](../tasks/CURRENT_TASK.md) sang `T-0901` (Giai đoạn 9 — Backend Chính thức bằng NestJS).
4. Cập nhật [`docs/23-project-status.md`](../docs/23-project-status.md) và [`docs/CHANGELOG.md`](../docs/CHANGELOG.md).
