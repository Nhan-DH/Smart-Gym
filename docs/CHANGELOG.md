# Nhật ký Thay đổi (Changelog)

Mọi thay đổi đáng chú ý của **Smart Gym Management System** đều được ghi nhận trong tài liệu này.  
Định dạng tuân theo chuẩn [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), áp dụng đánh số phiên bản ngữ nghĩa (Semantic Versioning) qua các cột mốc.

---

## [Chưa phát hành]

- Sẵn sàng khởi động **Phase 2 — Khung Ứng dụng & Xác thực** (`T-0201`: `/login`, `/register`, `/unauthorized`, RBAC guards và layout Member/Trainer/Admin/Kiosk).

---

## [0.2.0] - 2026-12-13

### Đã bổ sung — Phase 1: Nền tảng Frontend (`M01`, `T-0101`..`T-0106`)

- **Khởi tạo Ứng dụng & Bộ công cụ Chất lượng:**
  - Cấu hình Vite + React 19 + TypeScript `strict: true` (`noUncheckedIndexedAccess`, `noImplicitOverride`) + Tailwind CSS v4 + shadcn/ui base (`components.json`, `cn()`, `Button`) với lockfile `package-lock.json`.
  - Cài đặt ESLint 9 (`strictTypeChecked`, `react-hooks`, `jsx-a11y`), Prettier, Vitest + React Testing Library + `jest-dom`, Playwright + `@axe-core/playwright`, và workflow `.github/workflows/ci.yml`.
- **Design Tokens & Thành phần UI Dùng chung:**
  - Triển khai `src/styles/tokens.css`, `src/index.css` với phông chữ tiếng Việt tự lưu trữ `Inter` + `JetBrains Mono` (`tabular-nums`), `<html lang="vi">`.
  - Triển khai `StatusBadge` bao phủ đủ 10 miền trạng thái tách biệt (màu ngữ nghĩa + icon Lucide `1.75px` + nhãn tiếng Việt), `DataTable`, `EmptyState`, `ErrorBanner`, `ConfirmDialog`, và `SimulationModeBanner` (kèm ngăn kéo Dev Scenario Switcher).
- **Hợp đồng OpenAPI & Tầng Dữ liệu:**
  - Sinh kiểu `src/shared/api/schema.generated.ts` từ `contracts/openapi.yaml` qua `openapi-typescript`.
  - Xây dựng `apiRequest` (hỗ trợ `Authorization`, `Idempotency-Key`, `If-Match`/version, chuẩn hóa `ApiError` + `applyApiFieldErrors`), `queryKeys` factory và `createQueryClient()` (không retry mù quáng lỗi `4xx`).
- **MSW Tất định & Tiện ích Nghiệp vụ Lõi:**
  - Khởi tạo MSW cho trình duyệt (`setupWorker`, dynamic import có điều kiện `VITE_ENABLE_MSW === 'true'`, đã xác minh `0` tham chiếu MSW khi `VITE_ENABLE_MSW=false npm run build`) và Node (`setupServer`), kèm kho dữ liệu quan hệ tiếng Việt tổng hợp (`resetMockStore`) và đủ 23 kịch bản mô phỏng.
  - Xây dựng `src/shared/lib/interval.ts` (khoảng nửa mở `[start, end)`, `TC-02`, `TC-33` vắt qua 00:00, `BR-M-01`, `Asia/Ho_Chi_Minh`) và `src/shared/lib/status.ts` (validator chuyển trạng thái tường minh cho cả 10 miền).
- **Kiểm chứng Tự động Đã Đạt:**
  - `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run test` (4 suite / 13 test), `VITE_ENABLE_MSW=false npm run build`, `VITE_ENABLE_MSW=true npm run build`, và `npm run test:e2e` (2/2 Playwright Chromium + `axe-core` WCAG 2.2 AA `0` lỗi `critical`/`serious`).

---

## [0.1.0] - 2026-12-13

### Đã bổ sung — Phase 0: Nền tảng Dự án (`M00`)

- **Trích xuất Nguyên văn Đặc tả Nguồn:**
  - Trích xuất đủ 26 chương từ `Dac_ta_nghiep_vu_Smart_Gym.docx` sang `docs/source/business-specification.md`, bảo toàn toàn bộ mã yêu cầu gốc (`OBJ-01..10`, `MEM-01..21`, `PT-01..17`, `ADM-01..21`, `SYS-01..19`, `BR-M-01..10`, `BR-T-01..10`, `HC-01..20`, `SC-01..08`, `NFR-01..13`, `TC-01..40`).
- **Hiến chương Kho mã & Hệ thống Thiết kế:**
  - Bổ sung các tệp gốc `README.md`, `AGENTS.md`, `DESIGN.md`, `.editorconfig`, `.env.example` và `.gitignore`.
- **Hồ sơ Quyết định Kiến trúc (`docs/decisions/`):**
  - `ADR-001-technology-stack.md` — Ngăn xếp công nghệ phân tầng Frontend (React + Vite + strict TS) + NestJS + Python AI.
  - `ADR-002-frontend-first.md` — Chiến lược triển khai 12 giai đoạn theo hướng Frontend-First.
  - `ADR-003-mock-api.md` — MSW chặn các đường dẫn OpenAPI chuẩn (`VITE_ENABLE_MSW`).
  - `ADR-004-nestjs-backend.md` — NestJS Modular Monolith làm Backend thẩm quyền (thay thế đề xuất FastAPI trong đặc tả gốc).
  - `ADR-005-python-ai-services.md` — Các dịch vụ Python phi trạng thái cô lập cho OR-Tools CP-SAT, OpenCV + ArcFace/ONNX + Liveness và Dự báo ML ở Phase 11.
- **Bộ Tài liệu Kỹ thuật & Nghiệp vụ Cốt lõi (`docs/00`–`28` + `docs/README.md`):**
  - Hoàn thiện toàn bộ 29 tài liệu cốt lõi bao gồm: PRD, yêu cầu nghiệp vụ, quy tắc nghiệp vụ, ca sử dụng, luồng người dùng, tình huống biên, kiến trúc, ERD logic, hướng dẫn hợp đồng API, bản đồ 37 route, ma trận phân quyền RBAC/mức đối tượng, hệ thống thiết kế, đặc tả component, quản lý trạng thái, đặc tả dữ liệu giả lập, bộ máy xếp lịch đa ràng buộc (`HC-01..20`, `SC-01..08`, Điểm Phù hợp, 17 mã lý do), nhận diện khuôn mặt dựa trên đồng thuận & điểm danh 4 tầng (21 tình huống biên), bảo mật & quyền riêng tư (lưu ý tuân thủ Nghị định 13/2023), chiến lược kiểm thử & QA (`TC-01..40`, `FE-01..16`), lộ trình 12 giai đoạn, tiêu chí nghiệm thu (`AC-01..24`), Định nghĩa Hoàn thành (DoD), bảng theo dõi trạng thái dự án, ma trận truy vết 129 yêu cầu, sổ đăng ký Quyết định Mở (`OD-01..12`), quy ước lập trình, quy trình phát triển và danh mục skill/công cụ.
- **Sơ đồ Mermaid (`docs/diagrams/`):**
  - Tạo 10 sơ đồ: `system-context.mmd`, `architecture.mmd`, `use-case.mmd`, `erd.mmd`, `booking-state.mmd`, `booking-flow.mmd`, `optimization-flow.mmd`, `rescheduling-flow.mmd`, `face-enrollment-flow.mmd` và `attendance-flow.mmd`.
- **Hợp đồng OpenAPI Chuẩn (`contracts/`):**
  - Công bố `contracts/openapi.yaml` (OpenAPI `3.0.3`) và `contracts/README.md` làm hợp đồng API duy nhất dùng chung giữa MSW (Phases 1–8) và NestJS (Phase 9+).
- **Hệ sinh thái Skill (`.agents/skills/` & `skills-lock.json`):**
  - Cài đặt, xác minh và kiểm toán bảo mật 7 skill ngoài (`design-md`, `frontend-design`, `ponytail`, `vercel-composition-patterns`, `vercel-react-best-practices`, `web-design-guidelines`, `webapp-testing`).
  - Tạo 6 skill nội bộ dự án (`gym-business-validator`, `gym-scheduling`, `gym-attendance`, `gym-frontend-builder`, `gym-api-contract`, `gym-quality-gate`).
- **Backlog, Cột mốc & Prompt Thực thi (`tasks/`, `prompts/`):**
  - Bổ sung `tasks/BACKLOG.md`, `tasks/CURRENT_TASK.md` (`T-0101`), `tasks/TASK_TEMPLATE.md`, 12 kế hoạch cột mốc (`M00`–`M11`) và 9 prompt thực thi sẵn sàng chạy theo từng giai đoạn (`phase-01` đến `phase-09`).
