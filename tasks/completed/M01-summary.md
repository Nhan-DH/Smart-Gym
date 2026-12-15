# Biên bản Hoàn thành Cột mốc `M01` — Phase 1: Nền tảng Frontend

- **Ngày hoàn thành:** `2026-12-13`
- **Tác vụ hoàn tất:** `T-0101`, `T-0102`, `T-0103`, `T-0104`, `T-0105`, `T-0106`
- **Cột mốc kế tiếp:** [`M02-application-shell.md`](../milestones/M02-application-shell.md) (`T-0201`..`T-0205`)

## Sản phẩm bàn giao đã nghiệm thu

1. **Workspace & Bộ công cụ (`T-0101`):**
   - `package.json`, `package-lock.json` (khóa duy nhất trình quản lý gói `npm`), `tsconfig.json` (`strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`), `vite.config.ts` (Tailwind v4 + `manualChunks`), `vitest.config.ts`, `playwright.config.ts`, `eslint.config.js`, `.prettierrc`, `.prettierignore`, `components.json`, `index.html` (`<html lang="vi">`), `.github/workflows/ci.yml`.
2. **Design Tokens & UI Primitives (`T-0102`):**
   - `src/styles/tokens.css`, `src/index.css` (`Inter` + `JetBrains Mono` tự lưu trữ qua Fontsource, đảm bảo dấu tiếng Việt & `tabular-nums`), `src/shared/ui/button.tsx`, `src/shared/components/StatusBadge.tsx` (10/10 miền trạng thái), `DataTable.tsx`, `EmptyState.tsx`, `ErrorBanner.tsx`, `ConfirmDialog.tsx`, `SimulationModeBanner.tsx`.
3. **OpenAPI Client & TanStack Query (`T-0103`):**
   - Sinh tự động `src/shared/api/schema.generated.ts` từ `contracts/openapi.yaml`.
   - `src/shared/api/http-client.ts`, `error.ts`, `query-keys.ts`, `query-client.ts`, `endpoints.ts`.
4. **MSW Có Trạng thái & 23 Kịch bản (`T-0104`):**
   - `public/mockServiceWorker.js`, `src/mocks/scenarios.ts`, `db.ts`, `handlers.ts`, `browser.ts`, `server.ts`, `src/shared/stores/dev-scenario-store.ts`.
   - Đã kiểm chứng `VITE_ENABLE_MSW=false npm run build` loại bỏ hoàn toàn MSW khỏi bundle production (`0` tham chiếu `setupWorker`/`mockServiceWorker`).
5. **Tiện ích Nghiệp vụ Lõi (`T-0105`):**
   - `src/shared/lib/interval.ts` (`[start, end)`, `TC-02`, `TC-33` vắt qua 00:00, `BR-M-01`, định dạng `Asia/Ho_Chi_Minh` & VND) và `src/shared/lib/status.ts` (10 miền trạng thái + validator chuyển trạng thái tường minh).
6. **i18n & Khung Kiểm thử (`T-0106`):**
   - `src/shared/i18n/vi.ts`, `index.ts`, `src/test/setup.ts`, `src/test/test-utils.tsx`, 4 bộ unit/component test (13/13 ca đạt) và `e2e/foundation.spec.ts` (2/2 ca Playwright Chromium + `@axe-core/playwright` WCAG 2.2 AA đạt `0` lỗi `critical`/`serious`).

## Kết quả cổng kiểm chứng thực tế

- `npm run lint`: PASS (`0` lỗi, `0` cảnh báo)
- `npm run format:check`: PASS
- `npm run typecheck`: PASS (`tsc --noEmit`)
- `npm run test`: PASS (`4` test files, `13/13` tests)
- `VITE_ENABLE_MSW=false npm run build`: PASS (`0` cảnh báo, `0` tham chiếu MSW trong `dist/assets/*.js`)
- `VITE_ENABLE_MSW=true npm run build`: PASS (`browser-*.js` code-split riêng)
- `npm run test:e2e`: PASS (`2/2` Chromium tests, `0` vi phạm WCAG 2.2 AA `critical`/`serious`)
