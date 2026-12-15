# 14 — Kiến trúc Quản lý Trạng thái Frontend (Frontend State Management Architecture)

**Trạng thái tài liệu:** Kiến trúc Quản lý Trạng thái Chính thức Giai đoạn 0 (Phase 0)  
**Tài liệu liên quan:** [07-architecture.md](07-architecture.md) · [09-api-contract.md](09-api-contract.md) · [15-mock-data-spec.md](15-mock-data-spec.md)

---

## 1. Phân loại Nghiêm ngặt 5 Lớp Trạng thái

Mọi mẩu trạng thái trên frontend của Smart Gym phải thuộc về **duy nhất một** nhóm dưới đây. Nghiêm cấm trộn lẫn giữa các nhóm (ví dụ: sao chép thực thể từ server vào Zustand hoặc lưu phản hồi API vào `localStorage`).

| Nhóm Trạng thái | Công cụ Chính thức | Ví dụ trong Smart Gym | Lưu trữ (Persistence) |
| --- | --- | --- | --- |
| **1. Server State** | **TanStack Query** (`@tanstack/react-query`) | Hội viên, HLV, gói tập, đăng ký gói, phòng tập, lịch đặt, yêu cầu xếp lịch, phiên chạy tối ưu & phương án đề xuất, danh sách chờ, siêu dữ liệu đồng ý/mẫu sinh trắc học, nhật ký điểm danh, khiếu nại, thông báo, nhật ký kiểm toán, cấu hình xếp lịch | Bộ nhớ đệm Query Cache trong RAM (tự thu gom rác, làm mới khi có mutation) |
| **2. Form State** | **React Hook Form + Zod** | Đăng nhập/Đăng ký, trình chỉnh sửa Mục tiêu & Thời gian rảnh hội viên, trình hướng dẫn Yêu cầu Xếp lịch Thông minh, biểu mẫu Đặt lịch thủ công, biểu mẫu Ca làm/Nghỉ phép HLV, biểu mẫu Quản trị Gói/Phòng/Cấu hình, gửi Khiếu nại | Vòng đời component (bảo toàn dữ liệu đang nhập khi gặp lỗi `422`) |
| **3. URL / Navigation State** | **React Router `useSearchParams`** | Tuần được chọn `weekStart`, chế độ xem lịch (`week`/`day`/`multi-pt`), phân trang bảng `page`, `pageSize`, bộ lọc `search`, `status`, `branchId`, mở ngăn kéo chi tiết `?bookingId=...` | URL trình duyệt (đánh dấu trang, chia sẻ liên kết, nút tiến/lùi an toàn) |
| **4. Local Ephemeral UI State** | **React `useState` / `useReducer`** | Trạng thái đóng/mở hộp thoại, tab đang chọn trong ngăn kéo, đóng/mở khung `traceId` kỹ thuật, trạng thái hover/chọn, nhịp đếm ngược nội tuyến | Chỉ tồn tại trong từng thực thể component |
| **5. Global Client State** | **Zustand** *(các slice tối giản có lý do chặt chẽ)* | **CHỈ** 4 slice phía client được định nghĩa tại Mục 5 bên dưới | Bộ nhớ RAM (kèm lưu phiên phạm vi hẹp ở những nơi an toàn) |

---

## 2. Kiến trúc TanStack Query (Server State)

### 2.1 Bộ Khởi tạo Query Key Tập trung (`src/shared/api/query-keys.ts`)

Mọi truy vấn đều sử dụng factory tạo key phân cấp tất định để việc vô hiệu hóa bộ nhớ đệm (invalidation) chính xác và an toàn kiểu dữ liệu:

```ts
export const queryKeys = {
  auth: {
    me: () => ['auth', 'me'] as const,
  },
  members: {
    all: () => ['members'] as const,
    list: (filters: Record<string, unknown>) => ['members', 'list', filters] as const,
    detail: (memberId: string) => ['members', 'detail', memberId] as const,
    preferences: (memberId: string) => ['members', 'preferences', memberId] as const,
    availabilities: (memberId: string) => ['members', 'availabilities', memberId] as const,
  },
  trainers: {
    all: () => ['trainers'] as const,
    list: (filters: Record<string, unknown>) => ['trainers', 'list', filters] as const,
    detail: (trainerId: string) => ['trainers', 'detail', trainerId] as const,
    shifts: (trainerId: string) => ['trainers', 'shifts', trainerId] as const,
    leaves: (trainerId: string) => ['trainers', 'leaves', trainerId] as const,
    workload: (trainerId: string, weekStart?: string) =>
      ['trainers', 'workload', trainerId, weekStart ?? 'current'] as const,
  },
  memberships: {
    plans: () => ['membership-plans'] as const,
    subscriptions: (filters: Record<string, unknown>) => ['subscriptions', filters] as const,
  },
  resources: {
    rooms: (branchId?: string) => ['rooms', branchId ?? 'all'] as const,
    equipment: (branchId?: string) => ['equipment', branchId ?? 'all'] as const,
    unavailability: (filters: Record<string, unknown>) => ['resources', 'unavailability', filters] as const,
  },
  scheduling: {
    requests: (filters: Record<string, unknown>) => ['scheduling', 'requests', filters] as const,
    runs: (filters: Record<string, unknown>) => ['optimization', 'runs', filters] as const,
    runDetail: (runId: string) => ['optimization', 'run', runId] as const,
    proposals: (runId: string) => ['optimization', 'proposals', runId] as const,
  },
  bookings: {
    all: () => ['bookings'] as const,
    list: (filters: Record<string, unknown>) => ['bookings', 'list', filters] as const,
    detail: (bookingId: string) => ['bookings', 'detail', bookingId] as const,
  },
  waitlist: {
    list: (filters: Record<string, unknown>) => ['waitlist', filters] as const,
  },
  biometrics: {
    consent: (memberId?: string) => ['biometrics', 'consent', memberId ?? 'self'] as const,
    enrollments: (memberId?: string) => ['biometrics', 'enrollments', memberId ?? 'self'] as const,
  },
  attendance: {
    gym: (filters: Record<string, unknown>) => ['attendance', 'gym', filters] as const,
    sessions: (filters: Record<string, unknown>) => ['attendance', 'sessions', filters] as const,
    disputes: (filters: Record<string, unknown>) => ['attendance', 'disputes', filters] as const,
  },
  system: {
    notifications: (filters: Record<string, unknown>) => ['notifications', filters] as const,
    dashboard: (branchId?: string, weekStart?: string) =>
      ['dashboard', 'summary', branchId ?? 'default', weekStart ?? 'current'] as const,
    auditLogs: (filters: Record<string, unknown>) => ['audit-logs', filters] as const,
    settings: () => ['settings', 'scheduling'] as const,
  },
} as const;
```

### 2.2 Độ Tươi Bộ nhớ đệm (`staleTime`) & Chính sách Thử lại (Retry Policy)

| Mức độ Biến động Dữ liệu | `staleTime` | Ví dụ |
| --- | --- | --- |
| **Danh mục Tĩnh / Ít thay đổi** | `5 phút` | `membership-plans`, `rooms`, `equipment`, `settings/scheduling`, danh sách `trainers` đang hoạt động |
| **Lịch Vận hành** | `30 giây` | `bookings`, `waitlist`, `scheduling/requests`, `dashboard/summary`, `trainer/workload` |
| **Thời gian thực / Cạnh tranh cao** | `0 ms` (luôn xác thực lại) | `optimization/runs/{runId}`, `biometrics/consents`, mật độ `attendance/gym`, số dư lượt PT của `subscriptions` |

- **Quy tắc Thử lại:** Không bao giờ tự động retry các mã lỗi `400`, `401`, `403`, `404`, `409`, `422` hoặc `429`. Chỉ retry tối đa **2 lần** cho lỗi `500`/`503`/lỗi mạng đối với truy vấn `GET` có tính bất biến (idempotent); **0 lần retry tự động** cho mutation trừ khi người dùng chủ động thử lại với cùng `Idempotency-Key`.

### 2.3 Quy tắc Polling Bất đồng bộ cho `solverJobStatus`

Đối với `GET /api/v1/optimization/runs/{runId}`:
- `refetchInterval`: trả về `1500` ms trong khi `data?.jobStatus === 'QUEUED' || data?.jobStatus === 'RUNNING'`.
- Trả về `false` ngay lập tức khi `jobStatus` đi vào trạng thái kết thúc (`COMPLETED`, `FAILED`, `CANCELLED`).
- Khi chuyển sang `COMPLETED`, tự động prefetch `queryKeys.scheduling.proposals(runId)` và invalidate `queryKeys.scheduling.runs({})`.

### 2.4 Chính sách Cập nhật Bi quan (Pessimistic) so với Lạc quan (Optimistic)

- **Mặc định: Cập nhật Bi quan (Bắt buộc cho Mọi Mutation Miền Quan trọng).** Không bao giờ hiển thị lạc quan một lịch đặt đã `CONFIRMED`, lượt PT đã hoàn, lịch đã công bố hay đồng ý sinh trắc học đã kích hoạt trước khi server trả về `2xx` — vì trùng lịch (`TC-01`), hết lượt PT (`TC-03`), hết hạn giữ chỗ (`TC-39`) và phiên bản cũ (`TC-17`) phải do server quyết định chính thức.
- **Cập nhật Lạc quan Được phép (Chỉ cho UI Rủi ro Thấp):** Đánh dấu thông báo đã đọc (`POST /notifications/{id}/read`) có thể cập nhật lạc quan `isRead: true` kèm cơ chế hoàn tác (rollback) nếu gặp lỗi.
- **Ma trận Làm mới Liên miền (Cross-Domain Invalidation Matrix):**
  - `confirmBooking` / `cancelBooking` / `rescheduleBooking` / `createManualBooking` → invalidate `bookings.all()`, `memberships.subscriptions({})`, `waitlist.list({})`, `system.dashboard()`.
  - `publishOptimizationRun` → invalidate `bookings.all()`, `scheduling.requests({})`, `scheduling.runs({})`, `waitlist.list({})`, `system.dashboard()`.
  - `decideTrainerLeave` (Phê duyệt) → invalidate `trainers.leaves(trainerId)`, `bookings.all()`, `scheduling.runs({})`.
  - `withdrawBiometricConsent` → invalidate `biometrics.consent()`, `biometrics.enrollments()`, `auth.me()`.
  - `gymCheckIn` / `gymCheckOut` / `checkInSession` → invalidate `attendance.gym({})`, `attendance.sessions({})`, `system.dashboard()`.

---

## 3. Trạng thái Biểu mẫu (React Hook Form + Zod)

1. Mọi lược đồ kiểm định biểu mẫu đặt cạnh tính năng tương ứng (`src/features/<domain>/schemas.ts`) và phản ánh chính xác ràng buộc trong `contracts/openapi.yaml`.
2. Thông báo lỗi kiểm định được viết bằng tiếng Việt tự nhiên (`vi-VN`).
3. Khi API trả về `422` có mảng `fieldErrors[]`, hàm dùng chung `applyApiFieldErrors(error, form.setError)` ánh xạ từng lỗi phía server trực tiếp vào đúng trường của React Hook Form mà không làm mất dữ liệu người dùng đang nhập.
4. Các thao tác gửi biểu mẫu có tác dụng phụ tạo một `Idempotency-Key` ổn định lưu trong `useRef` cho lần gửi hiện tại và chỉ tạo khóa mới khi payload biểu mẫu thay đổi hoặc đã gửi thành công — ngăn lỗi nhấp đúp gây đặt trùng hoặc trừ tiền/lượt hai lần (`TC-15`, `TC-32`).

---

## 4. Trạng thái URL & Tham số Truy vấn

Sử dụng `useSearchParams` của React Router (thông qua tiện ích định kiểu gọn `useQueryFilters`) cho:
- Con trỏ tuần/ngày trên lịch (`?week=2026-05-11&view=week`)
- Phân trang và sắp xếp bảng (`?page=2&pageSize=20&sortBy=createdAt&sortOrder=desc`)
- Bộ lọc miền nghiệp vụ (`?status=PROPOSED&trainerId=...&search=...`)
- Deep-link mở ngăn kéo chi tiết (`?bookingId=...`)

---

## 5. Trạng thái Client Tối giản (Zustand — Các Slice Có Lý do Nghiêm ngặt)

Zustand **chỉ** được sử dụng cho 4 nhu cầu chia sẻ trạng thái phía client giữa các component không thuộc phạm vi TanStack Query hay tham số URL:

| Store | Các Trường Trạng thái | Lý do Sử dụng | Quy tắc Lưu trữ / Bảo mật |
| --- | --- | --- | --- |
| `useAuthStore` | `user: AuthUser \| null`, `accessToken: string \| null`, `isHydrated: boolean`, `setSession()`, `clearSession()` | Truy cập đồng bộ toàn cục cho route guard (`RequireAuth`, `RequireRole`) và chèn header xác thực trong API client | Giữ `accessToken` trong RAM (làm mới phiên qua cookie an toàn hoặc chỉ dùng `sessionStorage` trong chế độ demo MSW). Không bao giờ lưu mã băm mật khẩu hoặc PII thừa. |
| `useBranchStore` | `activeBranchId: string`, `setActiveBranch(id)` | Dùng chung giữa thanh trên Admin, lịch biểu và tiêu đề mật độ phòng gym | An toàn với `sessionStorage` (UUID chi nhánh không nhạy cảm). |
| `useKioskStore` | `cameraActive: boolean`, `cameraPermission: 'idle' \| 'granted' \| 'denied' \| 'unavailable'`, `activeMethod: 'FACE_1TO1' \| 'QR_FALLBACK'`, `lastVerification: FaceVerifyResponse \| null`, `resetKioskSession()` | Điều phối vòng đời camera trực tiếp, chuyển đổi dự phòng và bộ đếm tự xóa màn hình (`15s` không thao tác trên màn hình Kiosk dùng chung) | **Chỉ lưu trong RAM — TUYỆT ĐỐI KHÔNG lưu vào `localStorage` hay `sessionStorage`. Không bao giờ lưu khung hình camera thô hoặc embedding sinh trắc học.** |
| `useDevScenarioStore` | `activeScenario: MockScenarioId`, `networkDelayMs: number`, `setScenario()`, `resetAllMocks()` | Bộ chuyển kịch bản MSW phục vụ Phát triển/QA (Mục 4 trong [15-mock-data-spec.md](15-mock-data-spec.md)) | **CHỈ được gắn và biên dịch khi `VITE_ENABLE_MSW === 'true'`.** |

### Các Mẫu Thiết kế Bị Nghiêm cấm Tuyệt đối

- Không bao giờ lưu tập hợp thực thể server (`bookings[]`, `members[]`, `optimizationRuns[]`) trong Zustand.
- Không bao giờ lưu khung hình sinh trắc học, mẫu khuôn mặt, bằng chứng đồng ý hay dữ liệu cá nhân nhạy cảm trong `localStorage`.
- Không bao giờ bỏ qua `queryClient.clear()` khi gọi `logout()` — đăng xuất **bắt buộc** xóa sạch toàn bộ bộ nhớ đệm TanStack Query để khi đổi tài khoản trên thiết bị dùng chung tại phòng gym không bao giờ lóe lên dữ liệu của người dùng trước đó.
