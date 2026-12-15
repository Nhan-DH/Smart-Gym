# 26 — Quy ước Lập trình & Tiêu chuẩn Kỹ thuật

Các quy ước này áp dụng xuyên suốt **Phases 1–8 (React + Vite + TypeScript)**, **Phase 9 (NestJS + Prisma)** và **Phases 10–11 (Python Tối ưu hóa/Sinh trắc học/ML)**. Bộ chuẩn đảm bảo tính dễ đọc, an toàn kiểu dữ liệu, khả năng kiểm thử và tối giản thực dụng (SOLID, KISS, YAGNI, DRY).

> **Quy ước Ngôn ngữ Dự án:** Tài liệu dự án & giao diện người dùng (mặc định `vi-VN`) dùng **tiếng Việt**; mã nguồn, tên file, định danh code, API path, enum và tên bảng CSDL (DB) giữ **tiếng Anh**.

---

## 1. Kỷ luật TypeScript Nghiêm ngặt (Frontend + NestJS)

- `tsconfig.json` **bắt buộc** bật `"strict": true`, `"noUncheckedIndexedAccess": true`, `"noImplicitOverride": true` và `"exactOptionalPropertyTypes": true` (trong phạm vi tương thích kiểu với thư viện).
- **Nghiêm cấm tuyệt đối:** `any`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable` không có lý do giải trình trực tiếp ngay dòng lệnh, và ép kiểu (`as Foo`) bỏ qua kiểm tra thời gian chạy đối với dữ liệu đầu vào từ bên ngoài.
- **`unknown` + Zod tại Ranh giới Hệ thống:** Mọi phản hồi API (trong môi trường dev/test), payload biểu mẫu, tham số truy vấn URL và biến môi trường (`VITE_*`) phải được phân tích qua lược đồ **Zod** — tuyệt đối không ép kiểu mù quáng.
- **Kỷ luật Enum & Miền Trạng thái Chuẩn:** Biểu diễn toàn bộ 10 miền trạng thái dưới dạng string-literal union tường minh (sinh từ `contracts/openapi.yaml`) và **không bao giờ** gộp các miền khác nhau:
  - `AccountStatus`, `MembershipStatus`, `BookingStatus`, `SolverJobStatus`, `SolverResultStatus`, `GymAttendanceStatus`, `SessionAttendanceStatus`, `RecognitionStatus`, `LivenessStatus`, `ConsentStatus`.

---

## 2. Kiến trúc Frontend & Quy ước Đặt tên (Phases 1–8)

### 2.1 Cấu trúc Thư mục Theo Tính năng (Feature-Based)

```text
src/
├── app/                 # Router, providers (QueryClient, Auth, Toast, Theme), khung bố cục toàn cục
├── features/            # Các lát cắt nghiệp vụ dọc khớp với các module kinh doanh
│   ├── auth/
│   ├── members/
│   ├── memberships/
│   ├── trainers/
│   ├── resources/
│   ├── bookings/
│   ├── scheduling/      # Xếp lịch tự động, Trung tâm Tối ưu hóa, Thuật toán, Xung đột
│   ├── waitlist/
│   ├── biometrics/      # Đồng thuận, Đăng ký khuôn mặt, Vòng đời Camera
│   ├── attendance/      # Kiosk, Điểm danh Phòng tập/Buổi tập, Khiếu nại
│   ├── analytics/
│   └── audit/
├── shared/
│   ├── api/             # Client OpenAPI định kiểu, kiểu sinh từ schema, bộ chuẩn hóa lỗi
│   ├── components/      # Thành phần dùng chung trung lập nghiệp vụ (bọc shadcn/ui, StatusBadge, EmptyState)
│   ├── hooks/           # Hook dùng chung (useCameraStream, useDebounce, usePagination)
│   ├── lib/             # Tiện ích múi giờ date-fns (Asia/Ho_Chi_Minh), khoảng nửa mở [start, end), formatter
│   ├── i18n/            # Từ điển vi-VN (mặc định) + en-US
│   └── validators/      # Lược đồ Zod tái sử dụng
└── mocks/               # Thiết lập MSW browser/server, handler, dữ liệu tổng hợp (KHÔNG có PII/sinh trắc học thật)
```

Mỗi thư mục tính năng tách bạch rõ trách nhiệm (`api/`, `components/`, `hooks/`, `pages/`, `schemas/`, `utils/`, `__tests__/`).

### 2.2 Quy ước Đặt tên & Ngôn ngữ

| Thành phần | Quy ước | Ví dụ |
| --- | --- | --- |
| React Component & Trang | `PascalCase.tsx` (tiếng Anh) | `OptimizationControlCenterPage.tsx`, `MatchingScoreCard.tsx` |
| Hook | `camelCase.ts` bắt đầu bằng `use` (tiếng Anh) | `useCameraStream.ts`, `useOptimizationRun.ts` |
| Tiện ích, Validator, Module API | `kebab-case.ts` (tiếng Anh) | `interval-overlap.ts`, `booking-schema.ts`, `bookings-api.ts` |
| Khóa TanStack Query | Đối tượng factory theo từng feature | `bookingKeys.list(filters)`, `optimizationKeys.detail(runId)` |
| Hằng số & Biến môi trường | `SCREAMING_SNAKE_CASE` | `DEFAULT_TIMEZONE = 'Asia/Ho_Chi_Minh'`, `VITE_ENABLE_MSW` |
| Tệp Kiểm thử | Đặt cùng chỗ `*.test.ts(x)` / E2E `e2e/*.spec.ts` | `interval-overlap.test.ts`, `kiosk-checkin.spec.ts` |
| Định danh Mã nguồn, API path, Enum, Tên bảng DB | Tiếng Anh | `allowSubstituteTrainer`, `/api/v1/bookings`, `CONFIRMED`, `audit_logs` |
| Tài liệu Dự án & Nội dung Giao diện Người dùng | Tiếng Việt (`vi-VN` qua khóa i18n) | `t('scheduling.solver.status.UNKNOWN')`, `docs/*.md` |

### 2.3 Kỷ luật Token Tailwind CSS & shadcn/ui

- Toàn bộ màu sắc, khoảng cách, bo góc, kiểu chữ và nhãn trạng thái ngữ nghĩa **bắt buộc** tham chiếu token đã định nghĩa trong `DESIGN.md` và `docs/12-design-system.md`.
- Không viết cứng mã màu hex thô (ví dụ `#1e40af`) bên trong component tính năng; sử dụng lớp ngữ nghĩa (`bg-surface`, `text-foreground`, `badge-status-confirmed`).
- Chỉ dùng Zustand cho trạng thái UI client thực sự chia sẻ xuyên cây component (ví dụ chế độ Kiosk đang chạy hoặc trạng thái wizard nhiều bước chưa lưu). Dữ liệu máy chủ thuộc độc quyền **TanStack Query**; trạng thái biểu mẫu thuộc **React Hook Form + Zod**.
- Tuyệt đối không đặt thuật toán xếp lịch, heuristic tối ưu hay logic suy luận sinh trắc học bên trong React component.

---

## 3. Quy ước Backend Thẩm quyền (Phase 9 — NestJS)

- **Cấu trúc Modular Monolith:** 13 module nghiệp vụ trong `backend/src/modules/` (`auth`, `members`, `memberships`, `trainers`, `resources`, `bookings`, `scheduling`, `waitlist`, `biometrics`, `attendance`, `notifications`, `analytics`, `audit`), cùng `common/` (guards, interceptors, idempotency, exception filter, Prisma module).
- **DTO & Tương thích 1:1 với OpenAPI:** Mọi endpoint controller đều dùng DTO đầu vào/đầu ra tường minh được kiểm tra bằng Zod/class-validator và gắn decorator Swagger/OpenAPI khớp 1:1 với `contracts/openapi.yaml`.
- **Giao dịch & Đồng thời:**
  - Mọi thao tác ghi nhiều bảng (đặt lịch + giữ buổi PT, hủy + hoàn buổi PT, đổi lịch nguyên tử, công bố lịch) chạy trong `prisma.$transaction(...)` với mức cô lập/khóa hàng phù hợp (`SELECT ... FOR UPDATE`).
  - Các endpoint ghi hỗ trợ gửi lại bắt buộc kiểm tra header `Idempotency-Key`.
  - Mọi thay đổi trạng thái lịch đều đi qua phương thức chuyển đổi nghiệp vụ (ví dụ `bookingService.confirm(id, actor)`) — cấm gọi trực tiếp `prisma.session.update({ data: { status } })`.
  - Mọi lỗi trả về định dạng JSON chuẩn theo hướng RFC-7807 gồm `code`, `message`, `details[]`, `correlationId` và `timestamp`.

---

## 4. Quy ước Các Dịch vụ Tính toán Python (Phases 10–11)

- **Công cụ:** Python `3.12+` / `3.13`, `ruff` (lint + định dạng), `mypy --strict`, `pytest`, lược đồ Pydantic v2, môi trường ảo cô lập (`uv` hoặc `venv` có khóa phiên bản phụ thuộc).
- **Thuần khiết Phi trạng thái:** Các hàm và FastAPI handler nội bộ trong `services/scheduling-solver` và `services/face-recognition` nhận DTO bản chụp/yêu cầu định kiểu Pydantic và trả về DTO đề xuất/suy luận định kiểu. **Tuyệt đối không ghi trực tiếp vào các bảng giao dịch PostgreSQL** ([ADR-005](decisions/ADR-005-python-ai-services.md)).
- **Tính Tất định & Kiểm soát Hạt giống (Seed):** Các công cụ benchmark bộ giải và sinh dữ liệu kiểm thử tổng hợp phải nhận tham số tường minh `random_seed` và `num_search_workers` để kết quả có thể tái lập.
- **An toàn Bộ nhớ Sinh trắc học:** Giải mã khung hình ảnh hoàn toàn trên bộ nhớ RAM (`numpy` array); không bao giờ ghi khung hình thô xuống `/tmp` hay ổ đĩa; không bao giờ in vector đặc trưng hay chuỗi base64 vào log có cấu trúc.

---

## 5. Nhánh Git & Quy ước Commit (Conventional Commits)

- **Đặt tên nhánh:** `<type>/<task-id>-<short-kebab-slug>` (ví dụ `feat/T-0502-optimization-control-center`, `fix/T-0604-camera-track-cleanup`, `docs/T-0001-phase0-foundation`).
- **Định dạng Commit (Conventional Commits):**
  ```text
  <type>(<scope>): <concise imperative summary>

  Refs: T-0502, ADM-09, TC-09
  ```
  Các loại được phép: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `ci`, `perf`, `style`.
- **Kỹ thuật Thực dụng (SOLID / KISS / YAGNI / DRY):**
  - Giải quyết gọn ghẽ đúng đầu việc hiện tại, không trừu tượng hóa phỏng đoán hay tách micro-package quá sớm.
  - Chỉ trích xuất hàm dùng chung khi xuất hiện trùng lặp thực sự (Quy tắc Ba lần — Rule of Three) hoặc khi cần thực thi một bất biến nguồn sự thật duy nhất (ví dụ kiểm tra chồng lấn `[start, end)`, ánh xạ nhãn trạng thái, OpenAPI client).
