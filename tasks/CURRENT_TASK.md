# T-0201 — Triển khai Các Trang Xác thực (`/login`, `/register`, `/unauthorized`) & Luồng Auth Mô phỏng

- **Task ID:** `T-0201`
- **Giai đoạn / Cột mốc:** `Phase 2 — Khung Ứng dụng & Xác thực` ([`M02-application-shell.md`](milestones/M02-application-shell.md))
- **Trạng thái:** `READY`
- **Vai trò Phụ trách:** Kỹ sư Frontend Cao cấp (Senior React Frontend Engineer)
- **Phụ thuộc:** `T-0104`, `T-0106` (`Phase 1 — Nền tảng Frontend` — `DONE`)
- **Prompt Thực thi:** [`prompts/phase-02-application-shell.md`](../prompts/phase-02-application-shell.md)
- **Quyết định Mở liên quan:** Không có (tuân thủ `ADR-002`, `ADR-003`, `docs/11-permission-matrix.md`)

---

## 1. Mục tiêu

Triển khai các trang xác thực (`/login`, `/register`, `/unauthorized`), store phiên xác thực trong RAM (`useAuthStore`), các handler MSW chuẩn OpenAPI cho `/api/v1/auth/login`, `/api/v1/auth/register`, `/api/v1/auth/refresh`, `/api/v1/auth/logout`, `/api/v1/auth/me`, và bộ điền nhanh tài khoản demo tiếng Việt (chỉ hiển thị khi `VITE_ENABLE_MSW === 'true'`).

---

## 2. Tài liệu Bắt buộc Đọc Trước

- [`AGENTS.md`](../AGENTS.md)
- [`DESIGN.md`](../DESIGN.md)
- [`docs/10-route-map.md`](../docs/10-route-map.md)
- [`docs/11-permission-matrix.md`](../docs/11-permission-matrix.md)
- [`docs/14-state-management.md`](../docs/14-state-management.md)
- [`docs/15-mock-data-spec.md`](../docs/15-mock-data-spec.md)
- [`docs/18-security-privacy.md`](../docs/18-security-privacy.md)
- [`contracts/openapi.yaml`](../contracts/openapi.yaml)

---

## 3. Kỹ năng Áp dụng

- **Tùy chỉnh của dự án:** [`gym-frontend-builder`](../.agents/skills/gym-frontend-builder/SKILL.md), [`gym-api-contract`](../.agents/skills/gym-api-contract/SKILL.md), [`gym-business-validator`](../.agents/skills/gym-business-validator/SKILL.md), [`gym-quality-gate`](../.agents/skills/gym-quality-gate/SKILL.md)
- **Bên ngoài:** [`ponytail`](../.agents/skills/ponytail/SKILL.md), [`frontend-design`](../.agents/skills/frontend-design/SKILL.md), [`web-design-guidelines`](../.agents/skills/web-design-guidelines/SKILL.md)

---

## 4. Phạm vi

1. Biểu mẫu Đăng nhập (`/login`, `MEM-01`, `PT-01`) và Đăng ký (`/register`, `MEM-01`) sử dụng React Hook Form + Zod, ánh xạ `fieldErrors` chuẩn tiếng Việt qua `applyApiFieldErrors()`.
2. Quản lý phiên bằng `useAuthStore` (Zustand): giữ `accessToken` trong RAM, đăng xuất gọi `queryClient.clear()` để không rò rỉ dữ liệu người dùng trước trên thiết bị dùng chung.
3. Trang `/unauthorized` tiếng Việt rõ ràng, cung cấp nút quay về cổng đúng vai trò.
4. Thanh chọn nhanh 6 tài khoản demo tiếng Việt trong `docs/15-mock-data-spec.md` chỉ hiển thị khi `VITE_ENABLE_MSW === 'true'`.
5. Xử lý tài khoản bị đình chỉ (`accountStatus === 'SUSPENDED'`, `BR-M-08`) và khóa tuyệt đối không tạo đăng nhập cho tác nhân `SYSTEM`.

---

## 5. Ngoài phạm vi

- Thanh điều hướng đầy đủ và Dashboard theo từng vai trò (thuộc `T-0202`..`T-0205`).
- Các module quản lý hội viên, đặt lịch, tối ưu hóa hay camera (thuộc `M03`–`M06`).

---

## 6. Lệnh Kiểm chứng

```bash
npm run lint
npm run format:check
npm run typecheck
npm run test
npm run test:e2e
npm run build
VITE_ENABLE_MSW=false npm run build
```
