# Prompt Thực Thi — Giai Đoạn 1: Nền Tảng Frontend (`M01`)

> **Cột mốc (Milestone):** [`M01-frontend-foundation.md`](../tasks/milestones/M01-frontend-foundation.md) (`T-0101`..`T-0106`)  
> **Chiến lược:** Frontend-First ([`ADR-002`](../docs/decisions/ADR-002-frontend-first.md)) · OpenAPI chuẩn + MSW ([`ADR-003`](../docs/decisions/ADR-003-mock-api.md))

---

## 1. Vai trò

Bạn là **Kiến trúc sư Frontend cấp cao (Staff Frontend Architect) & Kỹ sư TypeScript Cao cấp** thực hiện Giai đoạn 1 (Nền tảng Frontend) cho **Smart Gym Management System**. Bạn xây dựng nền tảng tối giản, định kiểu chặt chẽ (`strict`), sẵn sàng cho môi trường production và không tạo ra các lớp trừu tượng dư thừa mang tính suy đoán.

---

## 2. Điều kiện tiên quyết

- Giai đoạn 0 (`M00`) đã đạt trạng thái `DONE` (`AGENTS.md`, `DESIGN.md`, `contracts/openapi.yaml`, `docs/00`..`28`, và `tasks/BACKLOG.md` đã được commit).
- Node.js LTS và `npm` đã được cài đặt trong môi trường thực thi.
- Kiểm tra thư mục gốc workspace và xác nhận chưa tồn tại `package.json` hoặc lockfile xung đột trước khi khởi tạo cấu trúc dự án (scaffolding).

---

## 3. Tài liệu bắt buộc đọc trước

Chỉ đọc **đúng phần tài liệu liên quan đến tác vụ này** trước khi viết mã:

1. [`AGENTS.md`](../AGENTS.md)
2. [`tasks/CURRENT_TASK.md`](../tasks/CURRENT_TASK.md) & [`tasks/milestones/M01-frontend-foundation.md`](../tasks/milestones/M01-frontend-foundation.md)
3. [`DESIGN.md`](../DESIGN.md) & [`docs/12-design-system.md`](../docs/12-design-system.md) & [`docs/13-component-spec.md`](../docs/13-component-spec.md)
4. [`contracts/openapi.yaml`](../contracts/openapi.yaml) & [`docs/09-api-contract.md`](../docs/09-api-contract.md)
5. [`docs/14-state-management.md`](../docs/14-state-management.md) & [`docs/15-mock-data-spec.md`](../docs/15-mock-data-spec.md)
6. [`docs/03-business-rules.md`](../docs/03-business-rules.md) (Mục về các miền trạng thái & khoảng thời gian nửa mở `[start, end)`)
7. [`docs/19-testing-strategy.md`](../docs/19-testing-strategy.md), [`docs/26-coding-conventions.md`](../docs/26-coding-conventions.md), [`docs/27-development-workflow.md`](../docs/27-development-workflow.md)

---

## 4. Kỹ năng áp dụng (Skills)

- **Tùy chỉnh của dự án:** [`gym-frontend-builder`](../.agents/skills/gym-frontend-builder/SKILL.md), [`gym-api-contract`](../.agents/skills/gym-api-contract/SKILL.md), [`gym-business-validator`](../.agents/skills/gym-business-validator/SKILL.md), [`gym-quality-gate`](../.agents/skills/gym-quality-gate/SKILL.md)
- **Bên ngoài:** [`ponytail`](../.agents/skills/ponytail/SKILL.md), [`design-md`](../.agents/skills/design-md/SKILL.md), [`vercel-react-best-practices`](../.agents/skills/vercel-react-best-practices/SKILL.md), [`webapp-testing`](../.agents/skills/webapp-testing/SKILL.md)

---

## 5. Sản phẩm bàn giao (`T-0101`..`T-0106`)

1. **Workspace & Bộ công cụ (`T-0101`):**
   - Vite + React + TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`) với `npm` đã khóa phiên bản (`package-lock.json`).
   - Cấu hình nền tảng Tailwind CSS + shadcn/ui (hàm hỗ trợ `cn()`, `components.json`), Lucide React, `date-fns`, React Router, TanStack Query, React Hook Form, Zod.
   - ESLint (`@typescript-eslint`, `react-hooks`, `jsx-a11y`), Prettier, Vitest + React Testing Library + `jest-dom`, Playwright + `@axe-core/playwright`.
   - Các script bắt buộc trong `package.json`: `lint`, `format:check`, `typecheck`, `test`, `test:e2e`, `build`.
   - `.github/workflows/ci.yml` chạy toàn bộ các cổng kiểm soát chất lượng (quality gates).
2. **Design Tokens & Thành phần UI dùng chung (`T-0102`):**
   - Các biến CSS custom properties theo `DESIGN.md` (`--bg-nav`, `--bg-canvas`, `--color-primary`, `--color-accent`, màu nền/viền/chữ ngữ nghĩa cho trạng thái), `Inter` + `JetBrains Mono` với `line-height` tối ưu cho dấu tiếng Việt (`>=1.35` cho tiêu đề, `>=1.5` cho nội dung), `<html lang="vi">`.
   - Các component UI dùng chung: `StatusBadge` hỗ trợ **đầy đủ cả 10 miền trạng thái tách biệt** (màu sắc + biểu tượng Lucide + nhãn tiếng Việt), `DataTable`, `EmptyState`, `ErrorBanner`, `ConfirmDialog`, và `SimulationModeBanner`.
3. **API Client chuẩn định kiểu chặt & Cấu hình TanStack Query (`T-0103`):**
   - HTTP client dùng `fetch` định kiểu chặt tuân thủ tuyệt đối `contracts/openapi.yaml`, hỗ trợ header `Authorization`, `Idempotency-Key`, `If-Match`/version, và chuẩn hóa cấu trúc lỗi chuẩn (`code`, `message`, `details`, `fieldErrors`, `traceId`).
   - TanStack Query client với các query key factory mang tính tất định (deterministic) và chính sách retry hợp lý (tuyệt đối không retry mù quáng các mã lỗi `400/401/403/404/409/422`).
4. **Cấu hình MSW & Bộ chọn Kịch bản Dev (`T-0104`):**
   - Các handler MSW cho trình duyệt (`setupWorker`) và Node (`setupServer`) được khóa chặt theo điều kiện `VITE_ENABLE_MSW === 'true'`.
   - Kho dữ liệu quan hệ trong bộ nhớ (in-memory relational store) có trạng thái và tất định, được khởi tạo sẵn với các hồ sơ người dùng tiếng Việt giả lập (tuyệt đối không chứa PII hoặc dữ liệu sinh trắc học thật) + tiện ích `resetMockStore()` phục vụ kiểm thử.
   - Bảng điều khiển Scenario Selector chỉ dành cho môi trường dev (bật/tắt độ trễ, lỗi mạng, xung đột 409, solver timeout `UNKNOWN`, `INFEASIBLE`, lỗi liveness, phòng gym đầy) và phải bị ẩn hoàn toàn khi `VITE_ENABLE_MSW=false`.
5. **Tiện ích nghiệp vụ lõi (`T-0105`):**
   - Hàm thuần túy (pure utilities) định dạng múi giờ `Asia/Ho_Chi_Minh` và kiểm tra chồng lấn khoảng thời gian nửa mở `[start, end)` (bao gồm xử lý các khung giờ vắt qua nửa đêm `TC-33`).
   - Bộ kiểm định chuyển trạng thái tường minh (explicit state-transition validators) cho `accountStatus`, `membershipStatus`, `bookingStatus`, `solverJobStatus`, `solverResultStatus`, `gymAttendanceStatus`, `sessionAttendanceStatus`, `recognitionStatus`, `livenessStatus`, `consentStatus`.
6. **Cấu trúc i18n & Bộ khung Kiểm thử (`T-0106`):**
   - Cấu trúc từ điển i18n mặc định tiếng Việt (`vi-VN`), sẵn sàng mở rộng sang `en-US` về sau.
   - Wrapper provider dùng lại cho React Testing Library (RTL) và fixture hỗ trợ Playwright `axe-core`.

---

## 6. Ràng buộc bất di bất dịch

- **Tuyệt đối không** làm yếu `strict: true` hoặc che giấu lỗi bằng `any`, `@ts-ignore`, `@ts-expect-error`, hay các lệnh tắt lint (`lint-disable`).
- **Tuyệt đối không** tự chế endpoint hoặc cấu trúc dữ liệu chỉ có trên mock nằm ngoài `contracts/openapi.yaml`.
- **Tuyệt đối không** hardcode mã màu hex bên trong component tính năng — luôn tham chiếu các semantic token từ `DESIGN.md`.
- **Tuyệt đối không** dùng emoji làm biểu tượng giao diện — luôn sử dụng biểu tượng Lucide React (`1.75px` stroke).
- **Tuyệt đối không** lưu dữ liệu cá nhân thật, ảnh/embedding sinh trắc học thật, hoặc bí mật (secrets) trong fixture, bộ nhớ trình duyệt, hoặc Git.
- **Tuyệt đối không** để `VITE_ENABLE_MSW` được bật trong bản build production (`VITE_ENABLE_MSW=false npm run build` phải loại bỏ hoàn toàn phần khởi chạy MSW).

---

## 7. Tiêu chí nghiệm thu (Acceptance Criteria)

- [ ] Toàn bộ lệnh `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run test`, `npm run test:e2e`, và `npm run build` đều kết thúc với mã thoát `0`.
- [ ] `StatusBadge` hiển thị nhãn tiếng Việt + biểu tượng trực quan dễ tiếp cận (accessible) cho cả 10 miền trạng thái mà không phụ thuộc duy nhất vào màu sắc.
- [ ] Unit test chứng minh chính xác logic phát hiện chồng lấn `[start, end)` (`TC-02`, `TC-33`) và từ chối mọi chuyển trạng thái trực tiếp trái quy tắc đối với booking/membership.
- [ ] Kho dữ liệu MSW reset tất định giữa các bài test, tuân thủ đúng `Idempotency-Key` và cấu trúc lỗi chuẩn (canonical error envelope).
- [ ] Smoke test bằng Playwright + `axe-core` đạt yêu cầu với 0 lỗi `critical` hoặc `serious` và có `<html lang="vi">`.

---

## 8. Lệnh kiểm chứng

```bash
npm run lint
npm run format:check
npm run typecheck
npm run test
npm run test:e2e
npm run build
VITE_ENABLE_MSW=false npm run build
```

---

## 9. Hướng dẫn cập nhật trạng thái sau giai đoạn

Sau khi tất cả các bước kiểm tra đạt yêu cầu với đầu ra đã được xác minh:
1. Đánh dấu `T-0101`..`T-0106` là `DONE` trong [`tasks/BACKLOG.md`](../tasks/BACKLOG.md) và [`tasks/milestones/M01-frontend-foundation.md`](../tasks/milestones/M01-frontend-foundation.md).
2. Lưu trữ ghi chú hoàn thành tại `tasks/completed/M01-summary.md`.
3. Cập nhật [`tasks/CURRENT_TASK.md`](../tasks/CURRENT_TASK.md) sang `T-0201` (Giai đoạn 2 — Khung Ứng dụng & Phân quyền).
4. Cập nhật [`docs/23-project-status.md`](../docs/23-project-status.md) và [`docs/CHANGELOG.md`](../docs/CHANGELOG.md).
