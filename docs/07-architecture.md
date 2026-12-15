# 07 — Kiến trúc Hệ thống (System Architecture)

**Trạng thái tài liệu:** Nền tảng Phase 0 chính thức  
**Các ADR liên quan:** [ADR-001](decisions/ADR-001-technology-stack.md) · [ADR-002](decisions/ADR-002-frontend-first.md) · [ADR-003](decisions/ADR-003-mock-api.md) · [ADR-004](decisions/ADR-004-nestjs-backend.md) · [ADR-005](decisions/ADR-005-python-ai-services.md)  
**Sơ đồ:** [architecture.mmd](diagrams/architecture.mmd) · [system-context.mmd](diagrams/system-context.mmd) · [erd.mmd](diagrams/erd.mmd)

> **Chú giải nguồn gốc:** `[Đặc tả gốc]` từ [business-specification.md](source/business-specification.md) | `[Quyết định kỹ thuật đề xuất]` quyết định kiến trúc/kỹ thuật | `[Giả định]` giả định thiết kế làm việc | `[Quyết định mở: OD-xx]` chờ các bên liên quan xác nhận | `[Mở rộng tương lai]` năng lực hậu MVP.

---

## 1. Tầm nhìn Kiến trúc & Nguyên tắc Chỉ đạo

Hệ thống Quản lý Phòng Gym Thông minh được xây dựng theo kiến trúc **SPA Frontend-First kết hợp Backend NestJS Modular Monolith và các dịch vụ tính toán Python không trạng thái cô lập** `[Quyết định kỹ thuật đề xuất]`, cung cấp hai năng lực lõi chặt chẽ cả về toán học lẫn vận hành `[Đặc tả gốc: Ch. I]`:

1. **Xếp lịch thông minh đa ràng buộc & Tái tối ưu động** (OR-Tools CP-SAT + Greedy baseline + danh sách chờ công bằng).
2. **Điểm danh nhận diện khuôn mặt 1:1 & Chống giả mạo dựa trên đồng thuận** (tách bạch nghiêm ngặt giữa xác thực danh tính, phân quyền vào phòng gym, điểm danh phòng gym và điểm danh buổi tập).

### Các Bất biến Kiến trúc Cốt lõi

1. **Một Backend Nghiệp vụ Chủ quản Duy nhất (`ADR-004`):** NestJS nắm độc quyền xác thực, phân quyền, transaction cơ sở dữ liệu, hiệu lực gói hội viên, sổ cái lượt PT, máy trạng thái booking, khóa lạc quan/bi quan, idempotency, sổ đăng ký đồng ý sinh trắc học và nhật ký kiểm toán bất biến `[Quyết định kỹ thuật đề xuất]`. Quyết định này **chính thức thay thế** đề xuất FastAPI trong `[Đặc tả gốc: Ch. XXII]`.
2. **Cô lập Dịch vụ Tính toán Không trạng thái (`ADR-005`):** Các dịch vụ Python (`scheduling-solver`, `face-recognition`, và `ml-forecasting` ở Phase 11) thực hiện tính toán thuần trên snapshot hoặc khung hình do NestJS cung cấp. Dịch vụ Python **tuyệt đối không được** ghi trực tiếp vào các bảng giao dịch (`sessions`, `session_participants`, `subscriptions`, `credit_transactions`, `gym_attendances`, `session_attendances`) `[Quyết định kỹ thuật đề xuất]`.
3. **Triển khai Frontend-First định hướng Hợp đồng (`ADR-002`, `ADR-003`):** Trong Phases 1–8, React SPA giao tiếp độc quyền qua API client có định kiểu đồng bộ với [contracts/openapi.yaml](../contracts/openapi.yaml), được Mock Service Worker (MSW) chặn tại ranh giới mạng. Chuyển sang NestJS ở Phase 9 chỉ cần đổi `VITE_ENABLE_MSW=false` và trỏ `VITE_API_BASE_URL` sang NestJS—không phải viết lại lớp UI hay TanStack Query `[Quyết định kỹ thuật đề xuất]`.
4. **Không bao giờ thỏa hiệp Ràng buộc Cứng (`NFR-05`):** Cả dự báo ML (`TC-40`) lẫn tối ưu ràng buộc mềm (`SC-01`..`SC-08`) đều không bao giờ được phép vi phạm bất kỳ ràng buộc nào trong 20 ràng buộc cứng (`HC-01`..`HC-20`) `[Đặc tả gốc: Ch. VI, XV, XIX]`.
5. **Suy giảm êm ái (Graceful Degradation — `TC-09`, `TC-24`, `TC-36`):** Lỗi hoặc timeout từ bộ giải Python hay dịch vụ suy luận sinh trắc học luôn suy giảm an toàn về lịch hiện có / đặt lịch thủ công / điểm danh QR hoặc mã hội viên thủ công mà không làm hỏng trạng thái giao dịch `[Đặc tả gốc: Ch. VII, XII, XXI]`.

---

## 2. Ngữ cảnh Hệ thống & Cấu trúc Vận hành (Runtime Topology)

Xem [system-context.mmd](diagrams/system-context.mmd) và [architecture.mmd](diagrams/architecture.mmd).

```text
+------------------------------------------------------------------------------+
|  CLIENT LAYER (Phases 1-8 Frontend-First; Production SPA in Phase 9+)        |
|  React + Vite + TypeScript (strict) + Tailwind CSS + shadcn/ui               |
|  Portals: Member (/member/*), Trainer (/trainer/*), Admin (/admin/*),        |
|           Camera Attendance Kiosk (/kiosk)                                   |
|  State: TanStack Query (Server) + RHF/Zod (Forms) + Router (URL) + Zustand   |
|  Network Boundary: Typed API Client (/api/v1)                                |
|    ├── Phases 1-8 (VITE_ENABLE_MSW=true):  MSW Stateful In-Memory Handlers   |
|    └── Phase 9+   (VITE_ENABLE_MSW=false): HTTPS REST -> NestJS Backend      |
+------------------------------------------------------------------------------+
                                     |
                                     v
+------------------------------------------------------------------------------+
|  AUTHORITATIVE BACKEND — NestJS Modular Monolith (Phase 9+)                  |
|  REST Controllers + OpenAPI/Swagger + RBAC & Resource-Ownership Guards       |
|  Domain Modules: auth, members, memberships, trainers, resources, bookings,  |
|                  scheduling, waitlist, biometrics, attendance, notifications,|
|                  analytics, audit, settings                                  |
|  Background Workers (BullMQ): Solver Orchestrator, Hold Expiry, Waitlist     |
|                               Promoter, Transactional Outbox, KPI Aggregator |
+---------------------+------------------------------------+-------------------+
                      |                                    |
                      v                                    v
+---------------------------------------+  +-----------------------------------+
|  DATA & COORDINATION LAYER (Phase 9+) |  |  ISOLATED PYTHON SERVICES         |
|  - PostgreSQL + Prisma ORM            |  |  (Stateless, Private Network)     |
|    (Exclusion constraints, ACID tx)   |  |  - scheduling-solver (Phase 10):  |
|  - Redis                              |  |    OR-Tools CP-SAT + Greedy       |
|    (BullMQ queues, rate limits,       |  |  - face-recognition (Phase 10):   |
|     idempotency key cache)            |  |    OpenCV + RetinaFace/MTCNN +    |
|                                       |  |    ArcFace/ONNX + Liveness        |
|                                       |  |  - ml-forecasting (Phase 11):     |
|                                       |  |    Scikit-learn / XGBoost         |
+---------------------------------------+  +-----------------------------------+
```

### Tiến hóa Kiến trúc Vận hành qua các Giai đoạn

| Giai đoạn | Thành phần Runtime hoạt động | Luồng mạng |
| --- | --- | --- |
| **Phase 0** | Tài liệu, hợp đồng OpenAPI, ADR, Design System, Backlog | N/A |
| **Phases 1–8** | React + Vite SPA + MSW (`VITE_ENABLE_MSW=true`) | Trình duyệt → MSW Service Worker (chặn `/api/v1/*`) |
| **Phase 9** | React SPA (`VITE_ENABLE_MSW=false`) + NestJS + PostgreSQL + Redis/BullMQ (dùng adapter TypeScript tất định tạm cho Python đến Phase 10) | Trình duyệt → HTTPS → NestJS → PostgreSQL/Redis |
| **Phase 10** | Full stack + Python `scheduling-solver` (CP-SAT + Greedy) + Python `face-recognition` (OpenCV + ArcFace/ONNX + Liveness) | NestJS → HTTP nội bộ có xác thực → Dịch vụ Python |
| **Phase 11** | Bổ sung Python `ml-forecasting` (Công suất, No-Show, Gợi ý PT) làm tín hiệu mềm tư vấn `[Mở rộng tương lai]` | NestJS BullMQ → HTTP nội bộ → Dịch vụ Python ML |

---

## 3. Kiến trúc Frontend (Phases 1–8)

### 3.1 Ngăn xếp Công nghệ Frontend (`ADR-001`)

| Hạng mục | Công nghệ | Vai trò kiến trúc |
| --- | --- | --- |
| Build & Ngôn ngữ | Vite + React + TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`) | Đóng gói SPA nhanh, không rò rỉ `any` `[Quyết định kỹ thuật đề xuất]` |
| Giao diện & Primitive | Tailwind CSS + shadcn/ui + CSS custom properties từ [DESIGN.md](../DESIGN.md) | Component nhất quán, đạt chuẩn tiếp cận WCAG 2.2 AA |
| Điều hướng & Guard | React Router | Khung cổng theo vai trò (`/member`, `/trainer`, `/admin`, `/kiosk`), trạng thái lọc theo URL |
| Trạng thái máy chủ | TanStack Query | Cache, làm mới nền, query keys có cấu trúc, polling solver job |
| Biểu mẫu & Kiểm tra | React Hook Form + Zod | Thông báo kiểm tra tiếng Việt tại chỗ, ánh xạ `fieldErrors` mã `422` |
| Trạng thái client | Zustand (tối giản nghiêm ngặt) | Metadata phiên đăng nhập, bộ chọn chi nhánh hiện tại, điều khiển kịch bản MSW dev, trạng thái camera kiosk (xem [14-state-management.md](14-state-management.md)) |
| Lịch & Biểu đồ | FullCalendar + Recharts | Lịch tuần/tài nguyên đa PT (bước `15m`), biểu đồ KPI vận hành & so sánh Greedy vs. CP-SAT |
| Biểu tượng & Ngày giờ | Lucide React + `date-fns` (`date-fns-tz` / `Intl.DateTimeFormat`) | Bộ icon đồng nhất `1.75px`; định dạng UTC sang `Asia/Ho_Chi_Minh` |
| Mô phỏng API | Mock Service Worker (MSW) | Mô phỏng hợp đồng ở tầng mạng chỉ trong dev/test (`VITE_ENABLE_MSW=true`) |

### 3.2 Cấu trúc Thư mục Frontend theo Feature (Khởi tạo ở Phase 1)

`[Quyết định kỹ thuật đề xuất]` Thực thi tách biệt nghiêm ngặt giữa component trình bày, logic feature, hợp đồng API, trạng thái máy chủ, trạng thái client, schema validation, mock MSW và UI dùng chung:

```text
apps/web/                              # (hoặc src/ ở gốc nếu single-app Phase 1; chuẩn hóa ở Phase 1)
├── public/
│   └── mockServiceWorker.js           # Sinh bởi MSW CLI (Phase 1)
├── src/
│   ├── main.tsx                       # Điểm khởi chạy; chỉ bật MSW khi VITE_ENABLE_MSW=true
│   ├── app/
│   │   ├── App.tsx                    # Root providers (QueryClient, Router, Toast, SimulationBanner)
│   │   ├── router.tsx                 # Cây route chuẩn & lazy-load các cổng theo vai trò
│   │   ├── guards/
│   │   │   ├── RequireAuth.tsx        # 401 chuyển về /login giữ nguyên returnUrl
│   │   │   └── RequireRole.tsx        # 403 chuyển về /unauthorized
│   │   └── layouts/
│   │       ├── PortalShell.tsx        # Sidebar trái nền tối + topbar dính (Member/Trainer/Admin)
│   │       ├── AuthLayout.tsx         # Khung tập trung cho xác thực
│   │       └── KioskLayout.tsx        # Bố cục camera nền tối tương phản cao (#0F172A)
│   ├── shared/
│   │   ├── api/
│   │   │   ├── client.ts              # Fetch wrapper: gắn JWT, refresh retry, Idempotency-Key, traceId
│   │   │   ├── generated/             # Kiểu TypeScript sinh từ contracts/openapi.yaml
│   │   │   ├── errors.ts              # Lớp ApiError chuẩn & từ điển mã lỗi tiếng Việt
│   │   │   └── query-keys.ts          # Factory query key phân cấp cho TanStack Query
│   │   ├── ui/                        # Primitive shadcn/ui & wrapper dùng chung (StatusPill, DataTable,...)
│   │   ├── components/                # Component nghiệp vụ dùng chéo feature (ScheduleCalendar, HoldCountdownBadge)
│   │   ├── lib/
│   │   │   ├── datetime.ts            # Tiện ích khoảng nửa mở [start, end), UTC <-> Asia/Ho_Chi_Minh
│   │   │   ├── idempotency.ts         # Tiện ích tạo khóa idempotency UUIDv4 / theo thao tác
│   │   │   ├── i18n/                  # Từ điển vi-VN (cấu trúc sẵn sàng i18n)
│   │   │   └── permissions.ts         # Tiện ích kiểm tra năng lực UI (phản chiếu 11-permission-matrix.md)
│   │   ├── stores/                    # Store Zustand tối giản (authStore, branchStore, devScenarioStore, kioskStore)
│   │   └── types/                     # Enum nghiệp vụ dùng chung (10 miền trạng thái tách biệt)
│   ├── features/
│   │   ├── auth/                      # /login, /register, /unauthorized
│   │   ├── members/                   # Hồ sơ, mục tiêu tập, sở thích, lịch rảnh, CRUD hội viên của Admin
│   │   ├── memberships/               # Gói tập, đăng ký gói, bảo lưu/gia hạn, sổ cái lượt PT
│   │   ├── trainers/                  # Ca làm, nghỉ phép, hội viên phụ trách, tải công việc, sự cố, CRUD PT của Admin
│   │   ├── resources/                 # Chi nhánh, phòng tập, thiết bị, khung bảo trì/không khả dụng
│   │   ├── scheduling/                # Trình hướng dẫn yêu cầu thông minh, Trung tâm Tối ưu hóa Admin,
│   │   │                              # So sánh thuật toán (Greedy vs CP-SAT), xử lý xung đột
│   │   ├── bookings/                  # Lịch tập, drawer chi tiết, xác nhận/hủy/đổi lịch, danh sách chờ
│   │   ├── biometrics/                # Luồng đồng thuận, chụp đăng ký khuôn mặt, quản trị camera & template
│   │   ├── attendance/                # Xác thực 1:1 Kiosk + dự phòng QR, lịch sử phòng gym/buổi tập, khiếu nại
│   │   ├── notifications/             # Trung tâm thông báo & trạng thái đã đọc
│   │   └── analytics/                 # Dashboard KPI vận hành, tra cứu audit log, cấu hình xếp lịch
│   └── mocks/                         # Loại bỏ tuyệt đối khỏi bundle production khi VITE_ENABLE_MSW=false
│       ├── browser.ts                 # setupWorker(...)
│       ├── server.ts                  # setupServer(...) cho Vitest/RTL
│       ├── db.ts                      # Kho quan hệ in-memory có trạng thái + reset()
│       ├── fixtures/                  # Dữ liệu hạt giống tiếng Việt tổng hợp (không có PII/sinh trắc thật)
│       ├── scenarios.ts               # Toàn bộ 23 kịch bản tất định (docs/15-mock-data-spec.md)
│       └── handlers/                  # MSW handler tách theo miền phản chiếu contracts/openapi.yaml
```

### 3.3 Quy tắc Tách biệt Trách nhiệm (Frontend)

- **Không gọi `fetch` trực tiếp trong Component:** Component chỉ tiêu thụ feature hook (`useBookingsQuery`, `useConfirmBookingMutation`) ủy quyền xuống `shared/api/client.ts`.
- **Không nhân bản thực thể máy chủ vào Zustand:** Danh sách/chi tiết booking, PT, gói tập, phiên tối ưu và điểm danh chỉ tồn tại trong cache của TanStack Query.
- **Không trộn lẫn miền trạng thái:** Component UI nhận prop enum có định kiểu rõ ràng theo từng miền (`BookingStatus`, `SolverResultStatus`, `RecognitionStatus`, `LivenessStatus`, `GymAttendanceStatus`, `SessionAttendanceStatus`)—tuyệt đối không dùng chuỗi tổng quát.
- **An toàn tài nguyên Camera:** Mọi component gọi `navigator.mediaDevices.getUserMedia` bắt buộc phải dừng ngay toàn bộ `MediaStreamTrack` khi unmount, chuyển trang hoặc nhấn nút `Dừng camera`.

---

## 4. Kiến trúc Backend Chủ quản — NestJS Modular Monolith (Phase 9+)

Theo [ADR-004](decisions/ADR-004-nestjs-backend.md), backend NestJS được tổ chức dạng **Modular Monolith** trong `apps/api/` (khởi tạo ở Phase 9), tránh tách microservice quá sớm nhưng giữ ranh giới module nghiêm ngặt (`NFR-13`):

### 4.1 Ranh giới Module Miền NestJS

| Module | Bảng / Aggregate sở hữu | Trách nhiệm chính |
| --- | --- | --- |
| `auth` | `users`, `roles`, `permissions`, refresh tokens | Đăng ký, băm mật khẩu Argon2id/bcrypt, vòng đời JWT access/refresh, xác thực thiết bị kiosk (`MEM-01`, `PT-01`, `ADM-20`) |
| `members` | `members`, `fitness_goals`, `member_preferences`, `member_availabilities` | Hồ sơ hội viên, PT yêu thích, khung giờ rảnh bắt buộc (`MEM-02`, `MEM-05`..`MEM-07`, `ADM-01`) |
| `memberships` | `membership_plans`, `subscriptions`, `credit_transactions`, `payments` | Danh mục gói, máy trạng thái subscription, sổ cái giữ/khấu trừ/hoàn lượt PT nguyên tử (`BR-M-01`..`BR-M-10`, `MEM-03`, `ADM-03`, `ADM-04`) |
| `trainers` | `trainers`, `trainer_specializations`, `trainer_shifts`, `trainer_leaves`, `trainer_reviews` | Hồ sơ PT, chứng chỉ, ca làm việc, phân tích tác động & duyệt nghỉ phép (`BR-T-01`..`BR-T-10`, `PT-02`..`PT-05`, `PT-16`, `ADM-02`, `ADM-13`) |
| `resources` | `branches`, `rooms`, `equipment`, `resource_unavailability` | Giờ mở cửa, sức chứa phòng, thiết bị đặt trước so với dùng chung, khung bảo trì (`ADM-05`..`ADM-07`, `HC-03`, `HC-08`, `HC-09`, `HC-14`) |
| `bookings` | `sessions`, `session_participants`, `booking_holds`, `resource_reservations`, `schedule_changes` | Đặt lịch thủ công, xác nhận, hủy + chính sách phạt, đổi lịch hoán đổi nguyên tử, hoàn thành/vắng mặt buổi tập (`MEM-09`, `MEM-11`..`MEM-13`, `PT-07`..`PT-09`, `PT-12`..`PT-14`, `ADM-11`) |
| `scheduling` | `scheduling_requests`, `optimization_runs`, `optimization_results`, `schedule_versions` | Tổng hợp snapshot, đẩy job BullMQ sang Python solver, kiểm tra stale-version (`TC-17`), công bố đề xuất, so sánh Greedy vs. CP-SAT, tái tối ưu động (`MEM-08`, `MEM-10`, `ADM-08`..`ADM-10`, `ADM-12`, `ADM-18`, `SYS-03`..`SYS-06`) |
| `waitlist` | `waiting_list` | Chấm điểm ưu tiên đa nhân tố (`W`, `E`, `F`, `P`), phát hành lời mời giữ chỗ, chuyển lượt khi hết hạn (`MEM-14`, `SYS-07`, `SYS-14`) |
| `biometrics` | `biometric_consents`, `face_templates`, `recognition_events`, `camera_devices` | Quản lý phiên bản & rút đồng thuận (`MEM-21`, `TC-29`), lưu trữ embedding mã hóa phong bì (không bao giờ trả qua API), đăng ký camera, cổng gọi dịch vụ thị giác Python (`MEM-04`, `ADM-14`, `ADM-21`, `SYS-08`, `SYS-09`) |
| `attendance` | `gym_attendances`, `session_attendances`, `attendance_disputes` | Phân quyền vào gym độc lập (`SYS-10`), chống lặp check-in/out (`TC-22`), phát hiện thiếu check-out (`TC-27`), cửa sổ điểm danh buổi tập (`TC-25`), luồng khiếu nại (`MEM-15`..`MEM-17`, `MEM-20`, `ADM-15`, `ADM-16`, `SYS-11`, `SYS-12`) |
| `notifications` | `notifications`, transactional outbox | Hộp thư thông báo trong ứng dụng và gửi bất đồng bộ tới kênh Email/Push/SMS (`MEM-19`, `SYS-13`) |
| `analytics` | Read models, KPI views, bảng ML Phase 11 | Tỷ lệ xếp lịch thành công, Hiệu suất PT, telemetry mật độ, tiếp nhận tín hiệu tư vấn ML (`ADM-17`, `SYS-15`..`SYS-17`) |
| `audit` | `audit_logs`, `system_settings` | Nhật ký kiểm toán chỉ-thêm bất biến (`NFR-06`, `SYS-19`, `ADM-19`), trọng số xếp lịch & ngưỡng chính sách cấu hình được |

### 4.2 Quy tắc Giao tiếp giữa các Module

- Các lời gọi đồng bộ nội tiến trình giữa các module NestJS chỉ đi qua service interface được export công khai (không truy cập trực tiếp repository Prisma của module khác).
- Các tác động phụ liên miền (gửi thông báo sau khi xác nhận booking, kích hoạt tái tối ưu cục bộ sau khi duyệt nghỉ phép PT, thăng hạng danh sách chờ sau khi hủy lịch) dùng mẫu **Transactional Outbox → BullMQ** để trạng thái CSDL và tác vụ nền không bao giờ lệch pha (`TC-31`) `[Quyết định kỹ thuật đề xuất]`.

---

## 5. Các Dịch vụ Tính toán Python Không trạng thái (Phase 10–11)

Theo [ADR-005](decisions/ADR-005-python-ai-services.md):

1. **`services/scheduling-solver` (Phase 10):**
   - Cung cấp các endpoint HTTP nội bộ (`POST /internal/v1/solve`, `POST /internal/v1/reschedule`, `POST /internal/v1/compare`, `GET /health`) được bảo vệ bằng `X-Internal-Service-Token` trên mạng Docker riêng tư.
   - Nhận snapshot JSON bất biến chứa `inputVersion`, giờ mở cửa chi nhánh, hội viên, lịch rảnh, sở thích, PT, ca làm, nghỉ phép, phòng, thiết bị, buổi khóa (`HC-15`), trọng số mục tiêu (`SC-01`..`SC-08`), `algorithm` (`CP_SAT` | `GREEDY`) và `timeLimitSeconds`.
   - Trả về phân bổ có cấu trúc, mã lý do cho yêu cầu chưa xếp (`NFR-10`), phân rã Matching Score, giá trị mục tiêu, best bound, optimality gap và `solverResultStatus` chính xác (`OPTIMAL` | `FEASIBLE` | `INFEASIBLE` | `UNKNOWN` | `MODEL_INVALID`).
2. **`services/face-recognition` (Phase 10):**
   - Cung cấp các endpoint HTTP nội bộ (`POST /internal/v1/enroll`, `POST /internal/v1/verify-1to1`, `GET /health`).
   - Thực hiện tiền xử lý OpenCV → phát hiện RetinaFace/MTCNN (từ chối 0 hoặc >1 khuôn mặt, `TC-23`) → chấm điểm chất lượng → kiểm tra liveness thụ động/thử thách (`TC-20`) → căn chỉnh điểm mốc → trích xuất embedding ArcFace/FaceNet ONNX → so khớp độ tương đồng cosine với vector tham chiếu đã giải mã do NestJS truyền tạm thời trong bộ nhớ.
   - **Không lưu ảnh gốc lâu dài theo mặc định** (`[Đặc tả gốc: Ch. XVIII]`); khung hình gốc bị hủy ngay sau bước suy luận.
3. **`services/ml-forecasting` (Phase 11 — `[Mở rộng tương lai]`):**
   - Chạy suy luận theo lô định kỳ (Scikit-learn / XGBoost) cho `occupancy_predictions`, `no_show_predictions` và `trainer_recommendations` lai, do NestJS lưu vào các bảng tư vấn ML. Không bao giờ ghi đè ràng buộc cứng (`TC-40`) và tự động lùi về baseline quy tắc khi thiếu dữ liệu (`TC-36`).

---

## 6. Đồng thời, Tính nhất quán & Xử lý Thời gian

### 6.1 Khoảng Thời gian Nửa mở & Múi giờ

- **Lưu trữ chuẩn:** Toàn bộ dấu thời gian lưu trong PostgreSQL dạng `TIMESTAMPTZ` theo **UTC** và trao đổi qua REST dưới dạng chuỗi **ISO-8601 UTC** (`2026-05-12T11:00:00Z`) `[Quyết định kỹ thuật đề xuất]`.
- **Múi giờ hiển thị:** Múi giờ hiển thị UI mặc định là **`Asia/Ho_Chi_Minh` (`UTC+07:00`)** `[Giả định]`, có sẵn cột `timezone` theo từng chi nhánh phục vụ mở rộng đa chi nhánh (`NFR-08`, `[Quyết định mở: OD-06]`).
- **Ngữ nghĩa khoảng nửa mở `[start_time, end_time)`:** Mọi buổi tập, ca làm PT, khoảng nghỉ phép, khung bảo trì phòng và giữ chỗ booking đều dùng khoảng nửa mở `[start, end)` `[Đặc tả gốc: Ch. XVII]`. Hai khoảng `[s1, e1)` và `[s2, e2)` chồng lấn **khi và chỉ khi** `s1 < e2 AND s2 < e1`. Nhờ đó hai buổi sát nhau `[17:00, 18:00)` và `[18:00, 19:00)` **không** bị coi là trùng nhau trừ khi có thời gian nghỉ bắt buộc (`HC-11`, ví dụ `+15m`) mở rộng khoảng chiếm dụng của PT thành `[start_time, end_time + rest_minutes)`.
- **Vắt qua nửa đêm (`TC-33`):** Vì khoảng thời gian dùng cặp `TIMESTAMPTZ` đầy đủ thay vì chuỗi giờ thuần, các buổi kéo dài `23:30–00:30` được tính toán chính xác qua ranh giới ngày.

### 6.2 Kiểm soát Đồng thời Giao dịch (`[Đặc tả gốc: Ch. XVII]`)

| Nguy cơ | Ca kiểm thử | Cơ chế kiểm soát chủ quản (NestJS + PostgreSQL) |
| --- | --- | --- |
| Đặt trùng PT/hội viên đồng thời | `TC-01`, `TC-02` | Ràng buộc PostgreSQL `EXCLUDE USING gist` trên `[start_time, end_time)` (cộng thời gian nghỉ cho PT) với các trạng thái booking hoạt động + `SELECT ... FOR UPDATE` lên dòng PT/phòng/gói trong transaction `READ COMMITTED` |
| Đặt chỗ cuối Lớp nhóm đồng thời (`19/20` → `20/20`) | `TC-13`, `TC-14` | Khóa cấp dòng (`SELECT ... FOR UPDATE`) trên dòng `sessions` + kiểm tra `CHECK` / đếm số người tham gia trong transaction trước khi chèn `session_participants` |
| Tiêu thụ vượt lượt PT đồng thời (còn 1 lượt, 2 yêu cầu) | `TC-03`, `BR-M-03` | Khóa cấp dòng trên bảng `subscriptions` (`remaining_credits - held_credits >= required`) + sổ cái chỉ-thêm `credit_transactions` |
| Trùng thanh toán, check-in, hủy, xác nhận hoặc hoàn lượt | `TC-15`, `TC-22`, `TC-32`, `BR-M-09` | Header bắt buộc `Idempotency-Key` lưu trong bảng `idempotency_keys` (khóa theo `actor_id + endpoint + key + payload_hash`), trả về phản hồi giống hệt khi gọi lại và `409 Conflict` nếu payload khác |
| Áp dụng snapshot bộ giải cũ lên lịch đã thay đổi | `TC-17` | So sánh `optimization_runs.input_version` với `schedule_versions.version` hiện tại VÀ tái kiểm tra từng PT/phòng/hội viên/khóa/gói bị ảnh hưởng ngay trong transaction công bố; từ chối `409 STALE_SCHEDULE_VERSION` nếu lệch |
| Chỉnh sửa đồng thời booking hoặc ca làm PT | `TC-38`, `TC-39` | Kiểm soát đồng thời lạc quan bằng cột số nguyên `version` (`WHERE id = $1 AND version = $2`), trả `409 VERSION_CONFLICT` khi lệch |
| Sập hệ thống hoặc mất điện giữa transaction | `TC-31` | PostgreSQL ACID transaction nguyên tử + mẫu Transactional Outbox (`outbox_events` ghi cùng commit DB, polling/đẩy sang BullMQ với số lần retry giới hạn) |

---

## 7. Bảo mật, Khả năng Quan sát & Kiến trúc Triển khai

- **Truyền tải & Xác thực:** HTTPS toàn bộ (`[Đặc tả gốc: Ch. XVIII]`), JWT access token sống ngắn + refresh token luân chuyển bảo mật HTTP-only, băm mật khẩu Argon2id, thông tin xác thực riêng cho từng camera kiosk (`X-Kiosk-Device-Key` + device token có chữ ký).
- **Ranh giới Quyền riêng tư Sinh trắc học:** Vector khuôn mặt gốc được mã hóa khi lưu trữ bằng mã hóa phong bì AES-256-GCM (`KMS` / khóa chuyên biệt `BIOMETRIC_ENCRYPTION_KEY`) và **tuyệt đối không trả về trong bất kỳ phản hồi REST API công khai, dòng log hay state frontend nào** `[Quyết định kỹ thuật đề xuất]`.
- **Khả năng quan sát (Observability):** Log JSON có cấu trúc kèm `traceId` xuyên suốt React → NestJS → BullMQ → dịch vụ Python; các chỉ số tương thích Prometheus cho `NFR-01`..`NFR-04` (độ trễ API P95, độ trễ nhận diện P95, thời gian giải CP-SAT, số vi phạm cứng `= 0`).
- **Triển khai (Phase 9–10):** Đóng gói bằng Docker & Docker Compose (`web`, `api`, `postgres`, `redis`, `scheduling-solver`, `face-recognition`, tùy chọn reverse proxy `nginx`) kèm tách biệt biến môi trường chặt chẽ qua `.env.example`.

---

## 8. Tham chiếu chéo

- Mô hình Dữ liệu Logic & Ràng buộc Exclusion: [08-data-model.md](08-data-model.md)
- Hướng dẫn REST API & Hợp đồng OpenAPI: [09-api-contract.md](09-api-contract.md) · [contracts/openapi.yaml](../contracts/openapi.yaml)
- Bản đồ Route & Ma trận Phân quyền RBAC: [10-route-map.md](10-route-map.md) · [11-permission-matrix.md](11-permission-matrix.md)
- Quản lý State Frontend & Đặc tả Dữ liệu Mock: [14-state-management.md](14-state-management.md) · [15-mock-data-spec.md](15-mock-data-spec.md)
