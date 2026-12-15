# 20 — Kế hoạch Triển khai Theo Phụ thuộc (Lộ trình 12 Giai đoạn)

> **Thẩm quyền Kiến trúc:** Tuân thủ **Chiến lược Frontend-First** ([ADR-002](decisions/ADR-002-frontend-first.md)), **Hợp đồng Chuẩn MSW** ([ADR-003](decisions/ADR-003-mock-api.md)), **Backend Thẩm quyền NestJS** ([ADR-004](decisions/ADR-004-nestjs-backend.md)), và **Các Dịch vụ AI Python Độc lập** ([ADR-005](decisions/ADR-005-python-ai-services.md)).

---

## 1. Lộ trình Tổng thể 12 Giai đoạn (Phase 0 → Phase 11)

| Giai đoạn | Tên giai đoạn | Sản phẩm bàn giao chính | Điều kiện đầu vào | Điều kiện đầu ra |
| --- | --- | --- | --- | --- |
| **Phase 0** | **Nền tảng Dự án** | Trích xuất đặc tả nguồn, 5 ADR, 29 tài liệu (`00`–`28` + `README` + `CHANGELOG`), 10 sơ đồ Mermaid, `contracts/openapi.yaml`, `DESIGN.md`, 7 skill ngoài + 6 skill nội bộ, backlog, các cột mốc (milestone), prompt từng giai đoạn | Đã có tài liệu đặc tả nguồn `Dac_ta_nghiep_vu_Smart_Gym.docx` | Toàn bộ tài liệu/hợp đồng/sơ đồ đã liên kết chéo đầy đủ, không có mục còn bỏ trống; prompt Phase 1 sẵn sàng (**ĐÃ HOÀN THÀNH**) |
| **Phase 1** | **Nền tảng Frontend** | Vite + React + TS (`strict: true`), token Tailwind + shadcn/ui từ `DESIGN.md`, React Router, TanStack Query, RHF + Zod, client định kiểu từ OpenAPI, khởi tạo MSW (`VITE_ENABLE_MSW=true`), nền tảng đa ngôn ngữ `vi-VN`, ESLint/Prettier/Vitest/CI | Hoàn thành Phase 0 | Toàn bộ lệnh `lint`, `format:check`, `typecheck`, `test`, `build` đều đạt; khung ứng dụng (app shell) hiển thị đúng |
| **Phase 2** | **Xác thực, Vai trò & Điều hướng** | `/login`, `/register`, `/unauthorized`, bố cục theo vai trò (`MEMBER`, `TRAINER`, `ADMIN`, `KIOSK`), bảo vệ route (route guards), màn hình hồ sơ, trạng thái phiên đăng nhập, chuyển đổi tài khoản giả lập trong MSW | Hoàn thành Phase 1 | Cả 3 cổng theo vai trò và chuyển hướng không đủ quyền hoạt động ổn định; `FE-14` đạt |
| **Phase 3** | **Quản lý Nghiệp vụ Cốt lõi (Hội viên, Gói tập, PT, Tài nguyên)** | `/member/membership`, `/admin/members`, `/admin/trainers`, `/admin/plans`, `/admin/resources`, `/trainer/shifts`, `/trainer/leaves`, `/trainer/members`, giao diện sổ cái buổi PT (credit ledger), CRUD phòng/thiết bị/giờ mở cửa | Hoàn thành Phase 2 | Các trạng thái gói tập (`PENDING..TERMINATED`), quy tắc buổi PT (`BR-M-01..10`), ca làm việc/nghỉ phép PT (`BR-T-01..10`), phòng/thiết bị vận hành đầy đủ trên MSW |
| **Phase 4** | **Đặt lịch Thủ công, Lịch rảnh & Lịch biểu** | `/member/availability`, `/member/schedule`, `/trainer/schedule`, `/trainer/confirmations`, `/admin/schedule`, tích hợp FullCalendar, vòng đời đặt lịch (`REQUESTED..COMPLETED`), hộp thoại hủy/đổi lịch an toàn, xử lý `409 Conflict` | Hoàn thành Phase 3 | Đặt lịch PT/lớp nhóm thủ công, đếm ngược giữ chỗ (hold), giao diện hủy/đổi lịch, kiểm tra lỗi trùng lịch và thiếu buổi PT được xác minh |
| **Phase 5** | **Xếp lịch Thông minh, Trung tâm Tối ưu hóa & Danh sách Chờ** | `/member/scheduling`, `/member/waitlist`, `/admin/optimization`, `/admin/algorithms`, `/admin/conflicts`, giao diện so sánh CP-SAT và Greedy, phân rã Điểm phù hợp (Matching Score), mã lý do chưa xếp được lịch, xử lý dữ liệu cũ (stale snapshot) & trạng thái solver `UNKNOWN`, xem trước đổi lịch động | Hoàn thành Phase 4 | Xếp lịch tự động đầu-cuối, luồng duyệt/công bố lịch, đôn danh sách chờ (waitlist promotion) và biểu ngữ thông báo chế độ mô phỏng được xác minh |
| **Phase 6** | **Đồng thuận Sinh trắc học, Đăng ký Khuôn mặt, Kiosk & Điểm danh** | `/member/face-enrollment`, `/member/attendance`, `/member/disputes`, `/trainer/attendance`, `/trainer/progress`, `/trainer/incidents`, `/admin/biometrics`, `/admin/attendance`, `/admin/disputes`, `/kiosk` (vòng đời camera + dự phòng QR/thủ công) | Hoàn thành Phase 3 & Phase 4 | Vòng đời đồng thuận (`TC-29`), giải phóng luồng camera (`FE-09`), tách biệt 4 tầng điểm danh (`TC-21`), luồng khiếu nại được xác minh |
| **Phase 7** | **Phân tích, KPI, Khối lượng Công việc, Nhật ký Kiểm toán & Cài đặt** | `/member/notifications`, `/trainer/workload`, `/admin/analytics`, `/admin/audit-logs`, `/admin/settings`, biểu đồ Recharts về hiệu suất/công bằng/mật độ phòng tập, cấu hình trọng số (`SC-01..08`, `OD-05`) | Hoàn thành Phase 5 & Phase 6 | Toàn bộ 37 route chuẩn được triển khai, không có liên kết chết; màn hình KPI và nhật ký kiểm toán được xác minh |
| **Phase 8** | **Gia cố Frontend, Khả năng Tiếp cận & Kiểm thử E2E** | Bộ kiểm thử Playwright E2E cho tất cả vai trò, kiểm toán WCAG 2.2 AA bằng `axe-core` (`FE-07`), hoàn thiện responsive (`FE-05`), gia cố xử lý lỗi/thử lại, kiểm tra tương thích OpenAPI, danh sách bàn giao Phase 9 | Hoàn thành Phase 7 | Toàn bộ `lint`, `format:check`, `typecheck`, `test`, `test:e2e`, `build` đều xanh; không còn lỗi khả năng tiếp cận mức nghiêm trọng |
| **Phase 9** | **Backend Thẩm quyền NestJS & Tích hợp Cơ sở Dữ liệu** | NestJS Modular Monolith (`13` module nghiệp vụ), PostgreSQL + Prisma migration + ràng buộc `EXCLUDE USING gist`, Redis + BullMQ, JWT/Argon2id/RBAC/phân quyền mức đối tượng, sổ cái buổi PT giao dịch ACID, idempotency, nhật ký kiểm toán, tắt mock `VITE_ENABLE_MSW=false` | Hoàn thành Phase 8 + Đã chốt các Quyết định Mở `OD-01..OD-12` | Mọi màn hình Frontend vận hành trực tiếp với NestJS thật; `TC-01`, `TC-14`, `TC-15`, `TC-17`, `TC-30`, `TC-31`, `TC-32`, `TC-38`, `TC-39` đạt trên PostgreSQL thật |
| **Phase 10** | **Các Dịch vụ Python: Bộ giải Xếp lịch & Nhận diện Khuôn mặt** | `services/scheduling-solver` (OR-Tools CP-SAT + Greedy + Bộ đổi lịch động), `services/face-recognition` (OpenCV + RetinaFace/MTCNN + ArcFace/ONNX + Liveness thụ động/chủ động + Mã hóa phong bì), bộ công cụ đo hiệu năng (benchmark) thực tế | Hoàn thành Phase 9 | Vi phạm ràng buộc cứng `HC-01..20` = `0` (`NFR-05`), đạt chuẩn đo lường `NFR-03` `<60s` / `NFR-04` `<10s`, báo cáo hiệu chỉnh `FAR`/`FRR`/`APCER`/`BPCER` (`OD-08`), các test `TC-05..12`, `TC-18..28`, `TC-34`, `TC-35`, `TC-37` đều đạt |
| **Phase 11** | **Mở rộng Dự báo ML & Triển khai Đa chi nhánh** | `services/ml-forecasting` (Dự báo mật độ phòng tập, Dự báo vắng mặt, Gợi ý PT kết hợp bằng Scikit-learn/XGBoost với tách tập theo thời gian & cơ chế dự phòng khởi động lạnh `TC-36`), vận hành đa chi nhánh (`NFR-08`, `OD-06`) | Hoàn thành Phase 10 + Đã thu thập đủ dữ liệu lịch sử | Tín hiệu ML chỉ mang tính tư vấn cho trọng số mềm của CP-SAT, tuyệt đối không vi phạm `HC-08`/`TC-40`; cơ chế dự phòng khởi động lạnh (`TC-36`) được xác minh |

---

## 2. Ánh xạ Các Giai đoạn Đặc tả Gốc (`PHASE-01`..`PHASE-08`) sang Lộ trình 12 Giai đoạn

Tài liệu đặc tả gốc (Chương XXIV) phác thảo 8 giai đoạn thiên về backend. Bảng dưới đây ánh xạ chính xác và không làm thất thoát bất kỳ phạm vi gốc nào sang lộ trình 12 giai đoạn theo chiến lược Frontend-First:

| Giai đoạn Đặc tả Gốc (Ch. XXIV) | Phạm vi Gốc | Giai đoạn Tương ứng trong Lộ trình 12 Giai đoạn |
| --- | --- | --- |
| `PHASE-01` | Nền tảng tài khoản, CSDL, gói tập, PT, tài nguyên | **Phase 1–3** (UI + hợp đồng MSW) → **Phase 9** (NestJS + PostgreSQL + Prisma) |
| `PHASE-02` | Bộ máy Đặt lịch (Booking Engine) & vòng đời buổi tập | **Phase 4** (UI + Lịch biểu + MSW) → **Phase 9** (NestJS Booking Engine + PG GIST) |
| `PHASE-03` | Thuật toán cơ sở Greedy & OR-Tools CP-SAT | **Phase 5** (UI Trung tâm Tối ưu hóa) → **Phase 10** (Python CP-SAT + Greedy) |
| `PHASE-04` | Đổi lịch động & Danh sách chờ | **Phase 5** (UI Đổi lịch & Danh sách chờ) → **Phase 9–10** (Hàng đợi NestJS + Tái tối ưu cục bộ) |
| `PHASE-05` | Nhận diện khuôn mặt & Chống giả mạo (Liveness) | **Phase 6** (UI Đồng thuận, Đăng ký & Kiosk) → **Phase 10** (Python OpenCV + ArcFace/ONNX) |
| `PHASE-06` | Bộ máy Điểm danh (Attendance Engine) | **Phase 6** (UI Điểm danh phòng tập/buổi tập & Khiếu nại) → **Phase 9** (Bộ máy 4 tầng NestJS) |
| `PHASE-07` | Dự báo & Gợi ý bằng ML | **Phase 7** (Khung UI Phân tích/Dự báo) → **Phase 11** (Dịch vụ ML Python) |
| `PHASE-08` | Kiểm thử, Đo hiệu năng & Bảo mật | **Phase 8** (QA/E2E/a11y Frontend) → **Phase 9–10** (Đồng thời, Bảo mật & Benchmark) |

---

## 3. Đường găng (Critical Path) & Các Điểm kiểm soát Rủi ro

1. **Điểm kiểm soát A (Cuối Phase 1):** Xác nhận `contracts/openapi.yaml` sinh ra các kiểu TypeScript nghiêm ngặt (strict) sạch sẽ và MSW chặn đúng các URL chuẩn mà không tạo đường dẫn giả lập riêng ([ADR-003](decisions/ADR-003-mock-api.md)).
2. **Điểm kiểm soát B (Cuối Phase 5):** Kiểm chứng mọi mã lý do tối ưu hóa, trạng thái bộ giải (`UNKNOWN` so với `INFEASIBLE`) và hộp thoại xung đột khớp hoàn toàn với `docs/16-scheduling-engine.md`.
3. **Điểm kiểm soát C (Trước khi khởi động Phase 9):** Chốt toàn bộ Quyết định Mở `OD-01` đến `OD-12` (`docs/25-open-decisions.md`) với các bên liên quan để lược đồ PostgreSQL và quy tắc giao dịch phản ánh đúng chính sách đã phê duyệt.
4. **Điểm kiểm soát D (Trước khi vận hành sinh trắc học thật, Phase 10):** Hoàn tất hiệu chỉnh ngưỡng thực nghiệm (`FAR`/`FRR`/`APCER`/`BPCER`) và rà soát tuân thủ pháp lý/bảo vệ dữ liệu cá nhân tại Việt Nam (`OD-08`).
