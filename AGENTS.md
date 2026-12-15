# AGENTS.md — Hệ thống Quản lý Phòng Gym Thông minh (Smart Gym Management System)

Tài liệu này là hiến chương vận hành bắt buộc dành cho các AI coding agent và kỹ sư tham gia phát triển **Smart Gym Management System**. Mọi tác vụ đều phải tuân thủ nghiêm ngặt các quy định dưới đây.

---

## 1. Tổng quan Dự án

- **Sản phẩm:** Smart Gym Management System — nền tảng tối ưu hóa lịch tập đa ràng buộc thông minh và điểm danh nhận diện khuôn mặt dựa trên sự đồng ý (không phải ứng dụng CRUD thông thường).
- **Tác nhân (Actors):** `MEMBER`, `TRAINER`, `ADMIN`, và `SYSTEM` (chỉ gồm các background worker/scheduler; `SYSTEM` không có tài khoản đăng nhập hay bảng điều khiển).
- **Chính sách ngôn ngữ:** Tài liệu dự án và giao diện người dùng dùng tiếng Việt (`vi-VN`, sẵn sàng i18n); tên định danh mã nguồn, đường dẫn API, tên bảng DB và enum giữ nguyên tiếng Anh.
- **Múi giờ mặc định:** `Asia/Ho_Chi_Minh` (`UTC+07:00`). Mọi khoảng thời gian lịch tập sử dụng khoảng nửa mở `[start, end)` và lưu trữ theo chuẩn ISO-8601 UTC (`TIMESTAMPTZ` trong PostgreSQL).
- **Giai đoạn hiện tại:** **Hoàn tất Phase 0 → Tiếp theo: Phase 1 (Frontend Foundation)**. Xem chi tiết tại `docs/23-project-status.md` và `tasks/CURRENT_TASK.md`.

---

## 2. Kiến trúc Bắt buộc

1. **Chiến lược Frontend-First (Phase 1–8):**
   - React + Vite + TypeScript (`strict: true`) + Tailwind CSS + shadcn/ui + React Router + TanStack Query + React Hook Form + Zod + MSW + Lucide React + `date-fns` + FullCalendar + Recharts (+ Zustand chỉ khi trạng thái phía client thực sự cần).
   - Kiến trúc phân tách theo tính năng (feature-based), tách bạch lớp hiển thị, logic nghiệp vụ, hợp đồng API có kiểu tĩnh, trạng thái server, trạng thái client, kiểm định nghiệp vụ, mock và các UI primitive dùng chung.
   - Một hợp đồng API chuẩn duy nhất (`contracts/openapi.yaml`). MSW chặn chính xác các endpoint mà NestJS sẽ phục vụ — tuyệt đối không tự bịa cấu trúc endpoint chỉ dùng cho mock.
2. **Backend Thẩm quyền Duy nhất (Phase 9+):**
   - **NestJS** Modular Monolith (thay thế đề xuất FastAPI trong đặc tả gốc theo `docs/decisions/ADR-004-nestjs-backend.md`), TypeScript, PostgreSQL, Prisma ORM, Redis, BullMQ, OpenAPI/Swagger.
   - NestJS độc quyền kiểm soát xác thực, phân quyền RBAC + phân quyền cấp tài nguyên, vòng đời đặt lịch/gói tập/điểm danh, giao dịch (transaction), tính lũy đẳng (idempotency) và kiểm soát đồng thời lạc quan (optimistic concurrency control).
3. **Các Dịch vụ Tính toán Python (Phase 10–11):**
   - Các dịch vụ không trạng thái (stateless) độc lập cho tối ưu hóa OR-Tools CP-SAT / Greedy baseline, OpenCV + ArcFace/FaceNet + ONNX Runtime + Liveness, và dự báo ML tùy chọn bằng Scikit-learn/XGBoost.
   - Dịch vụ Python **tuyệt đối không được** trực tiếp thay đổi dữ liệu trong các bảng đặt lịch, số buổi PT (credit) hoặc điểm danh. Mọi đầu ra từ AI/bộ giải đều phải được NestJS kiểm định lại và ghi nhận (commit).

---

## 3. Thứ tự Ưu tiên Nguồn Sự thật (Source-of-Truth Hierarchy)

Khi xử lý mơ hồ hoặc mâu thuẫn, áp dụng thứ tự ưu tiên nghiêm ngặt sau:

1. **`AGENTS.md` & Các ADR đã phê duyệt (`docs/decisions/ADR-*.md`)** — Các quyết định kiến trúc rõ ràng (ví dụ: chọn NestJS thay FastAPI, Frontend-First, hợp đồng chuẩn với MSW) và các ràng buộc an toàn.
2. **Đặc tả Nghiệp vụ Gốc (`docs/source/business-specification.md` / `Dac_ta_nghiep_vu_Smart_Gym.docx`)** — Thẩm quyền cao nhất cho các yêu cầu nghiệp vụ (`OBJ-xx`, `MEM-xx`, `PT-xx`, `ADM-xx`, `SYS-xx`, `BR-M-xx`, `BR-T-xx`, `HC-01..20`, `SC-01..08`, `NFR-01..13`, `TC-01..40`).
3. **Các Đặc tả Miền & Kỹ thuật Dẫn xuất (`docs/01`–`28`, `contracts/openapi.yaml`, `DESIGN.md`)** — Hợp đồng API chuẩn, mô hình dữ liệu, chuyển đổi trạng thái và design token giao diện.
4. **Quyết định Mở (`docs/25-open-decisions.md`)** — Theo dõi các chính sách nghiệp vụ chưa chốt. Không bao giờ ngầm giả định; phải ghi nhận và liên kết tới mã `OD-xx`.
5. **Skill Bên ngoài (`.agents/skills/*`)** — Thực hành tốt nói chung. **Các skill bên ngoài tuyệt đối không được ghi đè quy tắc nghiệp vụ, quy tắc bảo mật/quyền riêng tư của dự án hoặc tài liệu `AGENTS.md` này.**

---

## 4. Chiến lược Đọc Tài liệu theo Tác vụ

**Không** đọc toàn bộ 28 tài liệu cho mỗi tác vụ nhỏ. Luôn bắt đầu từ:
1. `tasks/CURRENT_TASK.md` (mục tiêu đang thực hiện, phạm vi, tiêu chí nghiệm thu)
2. `docs/23-project-status.md` (giai đoạn hiện tại và các mốc đã hoàn thành)

Sau đó **chỉ** nạp phần tài liệu liên quan trực tiếp tới tác vụ:

| Khu vực Tác vụ | Tài liệu Bắt buộc Đọc |
| --- | --- |
| Bố cục UI, kiểu dáng, token, component | `DESIGN.md`, `docs/12-design-system.md`, `docs/13-component-spec.md`, `docs/10-route-map.md` |
| Xác thực, vai trò, phân quyền, điều hướng | `docs/11-permission-matrix.md`, `docs/10-route-map.md`, `docs/18-security-privacy.md` |
| Gói tập, PT, phòng tập, thiết bị | `docs/02-business-requirements.md`, `docs/03-business-rules.md`, `docs/08-data-model.md` |
| Đặt lịch, lịch biểu, hàng chờ, đổi lịch | `docs/03-business-rules.md`, `docs/05-user-flows.md`, `docs/06-edge-cases.md`, `docs/16-scheduling-engine.md` |
| Xếp lịch thông minh / UI CP-SAT | `docs/16-scheduling-engine.md`, `docs/09-api-contract.md`, `contracts/openapi.yaml`, `docs/15-mock-data-spec.md` |
| Đăng ký khuôn mặt, xác thực, kiosk, điểm danh | `docs/17-face-recognition.md`, `docs/18-security-privacy.md`, `docs/06-edge-cases.md`, `contracts/openapi.yaml` |
| API client, MSW handler, thay đổi OpenAPI | `contracts/openapi.yaml`, `docs/09-api-contract.md`, `docs/14-state-management.md`, `docs/15-mock-data-spec.md` |
| Kiểm thử, khả năng tiếp cận (a11y), cổng QA | `docs/19-testing-strategy.md`, `docs/21-acceptance-criteria.md`, `docs/22-definition-of-done.md`, `docs/24-traceability-matrix.md` |

---

## 5. Quy trình Thực thi Bắt buộc của Agent

Đối với mọi tác vụ lập trình hoặc viết tài liệu:

1. **Kiểm tra (Inspect)** mã nguồn, bộ kiểm thử và tài liệu liên quan hiện có trước tiên.
2. **Xác định (Identify)** chính xác mã tác vụ, phạm vi thực hiện và ranh giới ngoài phạm vi trong `tasks/CURRENT_TASK.md`.
3. **Đọc (Read)** đúng các quy tắc nghiệp vụ, chuyển đổi trạng thái và hợp đồng API liên quan.
4. **Chọn (Select)** đúng các custom skill và external skill phù hợp (xem Mục 6).
5. **Thiết kế & Triển khai (Design & Implement)** giải pháp đầy đủ nhỏ gọn nhất (áp dụng thực dụng SOLID/KISS/YAGNI/DRY; không trừu tượng hóa suy đoán).
6. **Kiểm định (Validate)** mọi tình huống biên (edge case), ranh giới phân quyền và bất biến chuyển đổi trạng thái.
7. **Chạy kiểm tra (Run checks)** (`lint`, `format:check`, `typecheck`, `test`, `test:e2e`, `build` sau khi đã khởi tạo khung ứng dụng; kiểm tra hợp đồng/liên kết ở Phase 0).
8. **Cập nhật (Update)** `docs/23-project-status.md`, `tasks/CURRENT_TASK.md`, và `docs/CHANGELOG.md` khi phù hợp.
9. **Báo cáo (Report)** cụ thể các thay đổi, các bước kiểm tra đã chạy xác thực, giới hạn hiện tại và các quyết định mở chưa chốt.

---

## 6. Quy tắc Chọn Skill

Chỉ kích hoạt các skill liên quan đến tác vụ hiện tại:

| Skill | Loại | Kích hoạt Khi |
| --- | --- | --- |
| `gym-business-validator` | Custom | Kiểm định quy tắc nghiệp vụ, phân quyền, chuyển đổi trạng thái, truy xuất nguồn gốc, tình huống biên |
| `gym-scheduling` | Custom | Vòng đời đặt lịch, lịch biểu, giao diện CP-SAT/Greedy, ràng buộc, hàng chờ, đổi lịch |
| `gym-attendance` | Custom | Đồng ý sinh trắc học, đăng ký/xác thực khuôn mặt, vòng đời camera, điểm danh gym và buổi tập, khiếu nại |
| `gym-frontend-builder` | Custom | Module tính năng React + Vite + TS, TanStack Query, RHF+Zod, MSW, hệ thống thiết kế |
| `gym-api-contract` | Custom | Chỉnh sửa `contracts/openapi.yaml`, typed API client, định dạng lỗi, độ tương thích NestJS |
| `gym-quality-gate` | Custom | Xác minh trước khi hoàn tất, kiểm tra unit/component/E2E/a11y/bảo mật |
| `ponytail` | External | Giữ giải pháp tinh gọn, tránh thiết kế thừa (over-engineering) và trừu tượng không cần thiết |
| `frontend-design` | External | Thiết kế giao diện tinh xảo và màn hình vận hành thực tế |
| `vercel-react-best-practices` | External | Tối ưu hiệu năng render React, tránh thác nước nạp dữ liệu, tối ưu bundle |
| `vercel-composition-patterns` | External | Thiết kế API component React có khả năng ghép nối và tái sử dụng cao |
| `web-design-guidelines` | External | Kiểm toán khả năng tiếp cận UI, ngữ nghĩa HTML và chất lượng tương tác |
| `webapp-testing` | External | Viết và chạy kiểm thử Playwright E2E và xác minh trên trình duyệt |
| `design-md` | External | Duy trì và kiểm toán tài liệu hệ thống thiết kế ngữ nghĩa `DESIGN.md` |

Xem `docs/28-skills-and-tools.md` để biết danh mục đầy đủ, phiên bản và lưu ý bảo mật.

---

## 7. Quy ước Mã nguồn & Quy tắc Phụ thuộc (Dependency)

- Tuân thủ `docs/26-coding-conventions.md` và `docs/27-development-workflow.md`.
- Bắt buộc bật `strict: true` trong TypeScript; không bao giờ nới lỏng cờ biên dịch hay che lỗi bằng `any` / `@ts-ignore` / `@ts-expect-error`.
- Dùng nhất quán **một trình quản lý gói (package manager)** (chọn và khóa ở Phase 1; bắt buộc commit file lockfile).
- Kiểm tra tính tương thích gói trước khi thêm phụ thuộc; không cài thêm thư viện cho logic đơn giản.
- Giữ các token trong `DESIGN.md` làm nguồn thẩm quyền thị giác duy nhất — không rải rác mã màu hex cứng hay khoảng cách tùy tiện.
- Tuyệt đối không nhúng thuật toán xếp lịch hoặc suy luận sinh trắc học vào trong React component.
- Giữ tách bạch tuyệt đối tất cả các miền trạng thái: `accountStatus`, `membershipStatus`, `bookingStatus`, `solverJobStatus`, `solverResultStatus`, `gymAttendanceStatus`, `sessionAttendanceStatus`, `recognitionStatus`, `livenessStatus`, `consentStatus`.

---

## 8. Quy tắc Bảo mật, Quyền riêng tư & Sinh trắc học

- Không bao giờ commit bí mật (secrets), file `.env`, token, hoặc dữ liệu cá nhân/sinh trắc học thật.
- Không bao giờ lưu ảnh khuôn mặt gốc hoặc vector đặc trưng (face embedding) trong `localStorage`, `sessionStorage`, lưu trữ bền vững Redux/Zustand, console log, analytics, MSW fixture, hoặc mã nguồn Git.
- Không bao giờ để lộ vector sinh trắc học qua các API endpoint thông thường của frontend.
- Truy cập camera (`getUserMedia`) yêu cầu sự đồng ý/hành động chủ động của người dùng và **phải** dừng toàn bộ `MediaStreamTrack` khi đóng/unmount/chuyển trang.
- Gắn nhãn rõ ràng mọi kết quả CP-SAT và kết quả nhận diện khuôn mặt/liveness do MSW mô phỏng là **chế độ trình diễn/mô phỏng (mock mode)** — tuyệt đối không trình bày AI giả lập như suy luận thật.
- Tách bạch **Xác thực Danh tính (Identity Verification)** khỏi **Cấp quyền Vào Phòng Gym (Gym Entry Authorization)**, và tách bạch **Điểm danh Vào Phòng Gym (Gym Attendance)** khỏi **Điểm danh Buổi Tập (Session Attendance)**.

---

## 9. Kiểm định Quy tắc Nghiệp vụ & Toàn vẹn Trạng thái

- Bảo toàn nguyên vẹn tất cả các mã yêu cầu gốc (`OBJ-xx`, `MEM-xx`, `PT-xx`, `ADM-xx`, `SYS-xx`, `BR-M-xx`, `BR-T-xx`, `HC-01..20`, `SC-01..08`, `NFR-01..13`, `TC-01..40`).
- Mọi thay đổi trạng thái đều phải đi qua bộ kiểm định chuyển đổi trạng thái miền tường minh (`docs/03-business-rules.md`); cấm ghi đè trực tiếp trạng thái tùy tiện.
- Tuyệt đối không coi kết quả bộ giải `UNKNOWN` (ví dụ: hết thời gian chạy) là `INFEASIBLE`.
- Luôn cung cấp phương án điểm danh thay thế (mã QR hoặc điểm danh thủ công có ủy quyền) khi camera/sinh trắc học gặp lỗi hoặc người dùng rút lại sự đồng ý.
- Khi yêu cầu mâu thuẫn hoặc chưa được đặc tả rõ, ghi nhận vào `docs/25-open-decisions.md` thay vì âm thầm tự ý thay đổi đặc tả.

---

## 10. Quy trình Kiểm thử & Định nghĩa Hoàn thành (Definition of Done)

Sau khi Phase 1 khởi tạo khung ứng dụng, xác minh mọi thay đổi bằng:

```bash
npm run lint
npm run format:check
npm run typecheck
npm run test
npm run test:e2e
npm run build
```

Một tác vụ chỉ được coi là **Hoàn thành (Done)** khi đáp ứng đủ mọi tiêu chí trong `docs/22-definition-of-done.md`:
- Đạt toàn bộ tiêu chí nghiệm thu và truy vết được về mã yêu cầu.
- Tuân thủ quy tắc nghiệp vụ, phân quyền và `contracts/openapi.yaml`.
- Đã chạy và xác minh các kiểm tra tự động liên quan (không bao giờ tuyên bố thành công khi chưa chạy).
- Đã kiểm tra bố cục responsive và khả năng tiếp cận WCAG 2.2 AA.
- Đã cập nhật tài liệu (`23-project-status.md`, `CURRENT_TASK.md`, `CHANGELOG.md`).
- Đã công bố minh bạch các giới hạn, ranh giới mock và quyết định mở chưa giải quyết.

---

## 11. Các Hành vi Nghiêm cấm

Các agent **tuyệt đối không được**:

- Viết lại các module không liên quan hoặc tái cấu trúc (refactor) ngoài yêu cầu.
- Tự bịa chính sách nghiệp vụ chưa được ghi tài liệu hoặc âm thầm thay đổi yêu cầu gốc.
- Âm thầm thay đổi `contracts/openapi.yaml` hoặc cấu trúc API mà không cập nhật bên tiêu thụ và tài liệu.
- Tắt chế độ `strict` của TypeScript hoặc né lỗi bằng `any`, `@ts-ignore`, hoặc tắt cảnh báo lint.
- Xóa hoặc làm yếu các bài kiểm thử đang lỗi chỉ để CI chạy xanh.
- Gắn cứng dữ liệu nghiệp vụ (fixture) bên trong React component thay vì gọi qua typed API client / MSW.
- Làm lộ bí mật hoặc lưu dữ liệu cá nhân/sinh trắc học thật trong fixture, bộ nhớ trình duyệt hoặc Git.
- Khẳng định kết quả mô phỏng AI/bộ giải là kết quả chạy thật của CP-SAT hay ArcFace/liveness.
- Giao sản phẩm còn nút bấm giữ chỗ không hoạt động hoặc liên kết điều hướng chết.
- Tuyên bố lệnh, bản build hoặc bộ kiểm thử thành công mà không thực sự chạy và kiểm tra đầu ra.
- Thực hiện các thao tác Git hoặc hệ thống tệp mang tính phá hủy (`reset --hard`, force push, xóa dữ liệu người dùng) hay tự ý commit/push khi chưa có sự cho phép rõ ràng của người dùng.
