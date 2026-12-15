# Prompt Thực Thi — Giai Đoạn 2: Khung Ứng Dụng & Xác Thực (`M02`)

> **Cột mốc (Milestone):** [`M02-application-shell.md`](../tasks/milestones/M02-application-shell.md) (`T-0201`..`T-0205`)

---

## 1. Vai trò

Bạn là **Kỹ sư Frontend Cao cấp & Chuyên gia Bảo mật Ứng dụng** thực hiện Giai đoạn 2 (Xác thực, Bảo vệ tuyến đường theo RBAC, và Khung ứng dụng tách biệt theo vai trò) cho **Smart Gym Management System**.

---

## 2. Điều kiện tiên quyết

- Giai đoạn 1 (`M01`) đã đạt `DONE` và cả 6 cổng chất lượng (`lint`, `format:check`, `typecheck`, `test`, `test:e2e`, `build`) hiện đều vượt qua.
- Các token từ `DESIGN.md`, OpenAPI client định kiểu chặt, TanStack Query và MSW store đã hoạt động ổn định.

---

## 3. Tài liệu bắt buộc đọc trước

1. [`AGENTS.md`](../AGENTS.md)
2. [`tasks/CURRENT_TASK.md`](../tasks/CURRENT_TASK.md) & [`tasks/milestones/M02-application-shell.md`](../tasks/milestones/M02-application-shell.md)
3. [`docs/10-route-map.md`](../docs/10-route-map.md)
4. [`docs/11-permission-matrix.md`](../docs/11-permission-matrix.md)
5. [`docs/18-security-privacy.md`](../docs/18-security-privacy.md)
6. [`DESIGN.md`](../DESIGN.md) & [`docs/12-design-system.md`](../docs/12-design-system.md)
7. [`contracts/openapi.yaml`](../contracts/openapi.yaml) (Các endpoint xác thực & phiên đăng nhập)

---

## 4. Kỹ năng áp dụng (Skills)

- **Tùy chỉnh của dự án:** [`gym-frontend-builder`](../.agents/skills/gym-frontend-builder/SKILL.md), [`gym-business-validator`](../.agents/skills/gym-business-validator/SKILL.md), [`gym-api-contract`](../.agents/skills/gym-api-contract/SKILL.md), [`gym-quality-gate`](../.agents/skills/gym-quality-gate/SKILL.md)
- **Bên ngoài:** [`frontend-design`](../.agents/skills/frontend-design/SKILL.md), [`web-design-guidelines`](../.agents/skills/web-design-guidelines/SKILL.md), [`vercel-composition-patterns`](../.agents/skills/vercel-composition-patterns/SKILL.md)

---

## 5. Sản phẩm bàn giao (`T-0201`..`T-0205`)

1. **Tuyến đường Xác thực & Mock Auth (`T-0201`):**
   - Triển khai `/login`, `/register`, `/unauthorized` bằng React Hook Form + Zod (`MEM-01`, `PT-01`).
   - Các endpoint xác thực trên MSW (`/auth/login`, `/auth/register`, `/auth/me`, `/auth/logout`, `/auth/refresh`) khớp chính xác với `contracts/openapi.yaml`.
   - Từ chối dứt khoát các tài khoản bị đình chỉ/đóng (`accountStatus !== 'ACTIVE'`) kèm thông báo lỗi tiếng Việt rõ ràng (`BR-M-08`).
   - Dải đăng nhập nhanh tài khoản demo chỉ dành cho dev (Hội viên / Huấn luyện viên / Quản trị viên / Nhân viên Kiosk), CHỈ hiển thị khi `VITE_ENABLE_MSW=true`.
2. **Bảo vệ tuyến đường theo RBAC & Quyền sở hữu (`T-0202`):**
   - Các guard `RequireAuth` và `RequireRole` bảo vệ `/member/*`, `/trainer/*`, `/admin/*`, và `/kiosk`.
   - Mọi hành vi điều hướng trái vai trò phải chuyển hướng về `/unauthorized` kèm nút quay lại đúng cổng vai trò hiện tại (`TC-30`).
   - Đảm bảo tác nhân `SYSTEM` không có thông tin đăng nhập và không có bất kỳ tuyến đường giao diện (UI route) nào.
3. **Khung ứng dụng đáp ứng (Responsive Shells) cho Member, Trainer & Admin (`T-0203`):**
   - Thanh điều hướng trái tông Deep Obsidian Slate (`--bg-nav: #0F172A`) với chỉ báo mục đang chọn màu Electric Lime Signal (`--color-accent: #84CC16`) trên desktop, thu gọn được trên tablet, và chuyển thành ngăn kéo/thanh điều hướng dưới (drawer/bottom navigation) trên mobile (`NFR-12`).
   - Thanh tiêu đề trên (top bar) gồm chỉ báo chi nhánh, chuông thông báo kèm số lượng, ảnh đại diện/nhãn vai trò, nút đăng xuất và liên kết nhảy tới nội dung chính (`skip-to-content`).
   - Luôn hiển thị `SimulationModeBanner` khi `VITE_ENABLE_MSW=true` cùng lối mở nhanh bộ chọn Scenario Selector cho dev.
4. **Khung giao diện tối cho Kiosk (`T-0204`):**
   - Khung toàn màn hình nền tối có độ tương phản cao dành riêng cho `/kiosk`, hiển thị trạng thái thiết bị camera, đồng hồ chi nhánh (`Asia/Ho_Chi_Minh`), và chỉ báo kết nối/chế độ dự phòng.
5. **Trang Tổng quan mặc định theo vai trò (`T-0205`):**
   - Các trang tổng quan khởi đầu kết nối trực tiếp dữ liệu MSW tại `/member`, `/trainer`, `/admin`, liên kết đầy đủ tới danh mục route chuẩn — tuyệt đối không có liên kết chết hoặc nút bấm vô tác dụng.

---

## 6. Ràng buộc bất di bất dịch

- Mọi đường dẫn tuyến đường BẮT BUỘC khớp chính xác với tiền tố chuẩn trong [`docs/10-route-map.md`](../docs/10-route-map.md):
  - Công khai: `/login`, `/register`, `/unauthorized`
  - Hội viên: `/member/*`
  - Huấn luyện viên: `/trainer/*`
  - Quản trị viên: `/admin/*`
  - Kiosk: `/kiosk`
- Tuyệt đối không lưu mật khẩu thô, JWT secret, hay dữ liệu sinh trắc học trong `localStorage` hoặc console log.
- Tuyệt đối không bỏ qua `RequireRole` trong bài test UI bằng cách can thiệp trực tiếp vào trạng thái nội bộ của router — phải kiểm thử luồng xác thực thật và ranh giới phân quyền thật (`TC-30`).

---

## 7. Tiêu chí nghiệm thu (Acceptance Criteria)

- [ ] **AC-1 (`MEM-01`, `PT-01`):** Đăng nhập, đăng ký, khôi phục phiên và đăng xuất hoạt động thành công qua MSW đúng với `contracts/openapi.yaml`.
- [ ] **AC-2 (`TC-30`):** Tài khoản `MEMBER` truy cập `/admin` hoặc `/trainer` bị chuyển hướng sang `/unauthorized`; tài khoản `TRAINER` truy cập `/admin` bị chuyển hướng sang `/unauthorized`.
- [ ] **AC-3 (`BR-M-08`):** Tài khoản bị đình chỉ nhận thông báo từ chối rõ ràng và không thể truy cập các route thuộc cổng Hội viên.
- [ ] **AC-4 (`NFR-12`):** Điều hướng hoạt động mượt mà trên desktop (`1440px`), tablet (`1024px`), và mobile (`390px`) bằng cả bàn phím và chuột.
- [ ] **AC-5 (`ADR-003`):** `SimulationModeBanner` hiển thị khi `VITE_ENABLE_MSW=true` và biến mất hoàn toàn khi `VITE_ENABLE_MSW=false`.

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

1. Đánh dấu `T-0201`..`T-0205` là `DONE` trong [`tasks/BACKLOG.md`](../tasks/BACKLOG.md) và [`tasks/milestones/M02-application-shell.md`](../tasks/milestones/M02-application-shell.md).
2. Lưu trữ ghi chú hoàn thành tại `tasks/completed/M02-summary.md`.
3. Cập nhật [`tasks/CURRENT_TASK.md`](../tasks/CURRENT_TASK.md) sang `T-0301` (Giai đoạn 3 — Các Phân hệ Nghiệp vụ Lõi).
4. Cập nhật [`docs/23-project-status.md`](../docs/23-project-status.md) và [`docs/CHANGELOG.md`](../docs/CHANGELOG.md).
