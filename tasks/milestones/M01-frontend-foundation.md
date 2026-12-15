# M01 — Phase 1: Nền tảng Frontend

- **Milestone ID:** `M01`
- **Giai đoạn (Phase):** `Phase 1 — Frontend Foundation`
- **Trạng thái (Status):** `DONE`
- **Phụ thuộc vào (Depends On):** [`M00-project-foundation.md`](M00-project-foundation.md) (`DONE`)
- **Prompt thực thi (Execution Prompt):** [`prompts/phase-01-frontend-foundation.md`](../../prompts/phase-01-frontend-foundation.md)

---

## 1. Mục tiêu

Dựng khung kiến trúc frontend React + Vite + TypeScript định kiểu chặt chẽ, triển khai các semantic CSS token và UI primitives dùng chung từ `DESIGN.md`, xây dựng HTTP client chuẩn OpenAPI cùng tầng TanStack Query, thiết lập cơ chế mock MSW tất định kèm bộ chuyển kịch bản dev, cài đặt các hàm kiểm tra khoảng thời gian/trạng thái cốt lõi, và khóa chặt bộ công cụ chất lượng CI (`lint`, `format:check`, `typecheck`, `test`, `test:e2e`, `build`).

---

## 2. Tiêu chí đầu vào & đầu ra

- **Tiêu chí đầu vào (Entry Criteria):**
  - `M00` đã hoàn thành; `contracts/openapi.yaml`, `DESIGN.md`, `docs/12-design-system.md`, `docs/13-component-spec.md`, `docs/14-state-management.md`, và `docs/15-mock-data-spec.md` đã được đóng băng.
- **Tiêu chí đầu ra (Exit Criteria):**
  - [x] Tất cả tác vụ `T-0101`..`T-0106` được đánh dấu `DONE`.
  - [x] `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run test`, `npm run test:e2e`, và `npm run build` đều chạy đạt trên máy cục bộ và trong `.github/workflows/ci.yml`.
  - [x] `StatusBadge` bao phủ đủ 10 miền trạng thái tách biệt với độ tương phản WCAG AA + biểu tượng Lucide + nhãn tiếng Việt.
  - [x] MSW chỉ chặn các đường dẫn OpenAPI chuẩn khi `VITE_ENABLE_MSW=true` và tự đặt lại trạng thái một cách tất định giữa các bài kiểm thử.

---

## 3. Danh sách tác vụ

| Task ID | Tiêu đề | Phụ thuộc | Trạng thái |
| --- | --- | --- | --- |
| `T-0101` | Khởi tạo Vite + React + TypeScript strict + Tailwind + shadcn/ui + bộ công cụ chất lượng | `T-0006` | `DONE` |
| `T-0102` | Triển khai các semantic token trong `DESIGN.md`, typography & UI primitives dùng chung | `T-0101` | `DONE` |
| `T-0103` | Xây dựng HTTP client OpenAPI có kiểu chặt chẽ, bộ chuẩn hóa lỗi & schema miền Zod | `T-0101` | `DONE` |
| `T-0104` | Triển khai máy chủ mock MSW tất định, kho dữ liệu quan hệ trong bộ nhớ & bộ chọn kịch bản | `T-0103` | `DONE` |
| `T-0105` | Triển khai bộ kiểm tra hợp lệ miền nghiệp vụ dùng chung, tiện ích khoảng `[start, end)` & múi giờ | `T-0101` | `DONE` |
| `T-0106` | Thiết lập i18n (mặc định `vi-VN`) & khung kiểm thử Playwright/axe-core | `T-0102`, `T-0104` | `DONE` |

---

## 4. Các mã yêu cầu được bao phủ

- **Kiến trúc & Chất lượng:** `NFR-12` (Web Responsive), `NFR-13` (Khả năng bảo trì theo module), `ADR-001`, `ADR-002`, `ADR-003`.
- **Nền tảng miền nghiệp vụ:** Kiểm tra chồng chéo khoảng nửa mở `[start, end)` (`TC-02`, `TC-33`), các miền trạng thái chuẩn (`accountStatus`, `membershipStatus`, `bookingStatus`, `solverJobStatus`, `solverResultStatus`, `gymAttendanceStatus`, `sessionAttendanceStatus`, `recognitionStatus`, `livenessStatus`, `consentStatus`).

---

## 5. Rủi ro & Biện pháp giảm thiểu

| Rủi ro | Biện pháp giảm thiểu |
| --- | --- |
| Không tương thích phiên bản gói (Tailwind v4 vs. shadcn/ui hoặc React 19 vs. FullCalendar/Recharts) | Kiểm tra kỹ các peer dependencies ngay trong `T-0101` trước khi commit `package-lock.json`. |
| MSW vô tình được đóng gói hoặc kích hoạt ở chế độ production | Khóa chặt dynamic import của MSW sau điều kiện `import.meta.env.VITE_ENABLE_MSW === 'true'` và kiểm chứng qua bài test build trong `T-0104`. |
| Bị cắt dấu tiếng Việt khi dùng phông chữ `Inter` | Áp dụng bắt buộc `line-height >= 1.35` cho tiêu đề và `>= 1.5` cho văn bản nội dung theo `DESIGN.md`. |

---

## 6. Cổng kiểm chứng (Verification Gate)

```bash
npm run lint
npm run format:check
npm run typecheck
npm run test
npm run test:e2e
npm run build
```
