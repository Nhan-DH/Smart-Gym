# 13 — Đặc tả Thành phần Tái sử dụng & Thành phần Miền Nghiệp vụ

**Trạng thái tài liệu:** Hợp đồng Thành phần Chính thức Giai đoạn 0 (Phase 0)  
**Thẩm quyền Thiết kế Thị giác:** [DESIGN.md](../DESIGN.md) · **Cầu nối Kỹ thuật:** [12-design-system.md](12-design-system.md) · **Kiểu Dữ liệu API:** [contracts/openapi.yaml](../contracts/openapi.yaml)

---

## 1. Nguyên tắc Tổ hợp Thành phần

1. **Primitives so với Thành phần Miền (Domain Components):**
   - `src/shared/ui/` chứa các lớp bọc shadcn/ui phi trạng thái, độc lập nghiệp vụ (`Button`, `StatusPill`, `DataTable`, `ConfirmDialog`, `Drawer`, `FormField`, `EmptyState`, `ErrorBanner`, `SkeletonLoader`, `SimulationBanner`).
   - `src/shared/components/` và `src/features/*/components/` chứa các thành phần gắn miền nghiệp vụ (`ScheduleCalendar`, `BookingCard`, `HoldCountdownBadge`, v.v.) được xây dựng bằng cách tổ hợp từ `shared/ui/`.
2. **Chỉ dùng Props Trạng thái Định kiểu Nghiêm ngặt:** Các thành phần huy hiệu/bảng miền chỉ nhận union enum chuẩn thuộc một trong 10 miền trạng thái chính thức — tuyệt đối không dùng kiểu `string` tự do.
3. **Không Lỗi Im lặng (Zero Silent Failures):** Mọi thành phần tương tác xử lý bất đồng bộ đều phải thể hiện rõ trạng thái `isLoading`, `disabledReasonVi` và `error`.

---

## 2. Thành phần UI Cơ sở Dùng chung (`src/shared/ui/`)

| Thành phần | Hợp đồng Props | Trạng thái & Biến thể Bắt buộc | Yêu cầu Bàn phím / A11y |
| --- | --- | --- | --- |
| `Button` | `variant: 'primary' \| 'secondary' \| 'destructive' \| 'ghost'`; `size: 'sm' \| 'md' \| 'kiosk'`; `isLoading?: boolean`; `disabledReasonVi?: string`; `leftIcon?: LucideIcon` | Mặc định, Hover, Focus-Visible, Vô hiệu hóa (hiển thị tooltip/gợi ý khi có `disabledReasonVi`), Đang tải (spinner nội tuyến + `aria-busy="true"`, giữ nguyên chiều rộng) | Thẻ `<button>` chuẩn, mặc định `type="button"`, chiều cao chạm `48px` cho biến thể `kiosk` |
| `StatusPill` | `domain: 'account' \| 'membership' \| 'booking' \| 'solverJob' \| 'solverResult' \| 'gymAttendance' \| 'sessionAttendance' \| 'recognition' \| 'liveness' \| 'consent' \| 'lock'`; `value: DomainEnum`; `size?: 'sm' \| 'md'` | Ánh xạ tất định tới 5 bảng màu ngữ nghĩa (`DESIGN.md §2.3`) + biểu tượng Lucide + nhãn tiếng Việt chính xác | Tuân thủ WCAG 1.4.1 (không chỉ dùng màu); gắn `role="status"` khi cập nhật động |
| `DataTable<T>` | `columns`, `data: T[]`, `pagination?: PaginationMeta`, `onPageChange`, `sortBy`, `sortOrder`, `onSortChange`, `isLoading`, `emptyState`, `rowKey`, `onRowClick?` | Hàng skeleton khớp số cột, `EmptyState`, `ErrorBanner` nội tuyến, tiêu đề cố định (sticky header), cuộn ngang kèm cố định cột đầu tiên ở màn hình `<768px` | Thẻ `<table>` có `scope="col"`, `aria-sort` trên cột sắp xếp, nút phân trang điều khiển được bằng bàn phím |
| `ConfirmDialog` | `open`, `onOpenChange`, `titleVi`, `descriptionVi`, `impactSummary?: ReactNode` *(ví dụ: số buổi bị ảnh hưởng hoặc cảnh báo phạt lượt PT)*, `confirmLabelVi`, `variant: 'primary' \| 'destructive'`, `isConfirming`, `onConfirm` | Đang mở, Đang gửi (khóa nút hủy & xác nhận), Hiển thị lỗi nội tuyến nếu mutation thất bại | Giữ tiêu điểm (focus trap) Radix Dialog, phím `Escape` đóng hộp thoại (trừ lúc đang gửi), trả tiêu điểm về nút kích hoạt; bắt buộc cho thao tác xóa/hủy, duyệt nghỉ phép, công bố lịch và rút đồng ý sinh trắc học |
| `Drawer` | `open`, `onOpenChange`, `titleVi`, `subtitleVi?`, `width?: 'md' \| 'lg'`, `footer?: ReactNode`, `children` | Bảng trượt từ cạnh phải (`shadow-lg`), phần thân cuộn độc lập, đầu/chân cố định | Focus trap, `Escape` để đóng, `aria-labelledby` liên kết với tiêu đề |
| `FormField` | `name`, `labelVi`, `required?`, `helperTextVi?`, `errorVi?`, `children` | Mặc định, Đang chọn, Lỗi (`border-danger` + thông báo tiếng Việt), Vô hiệu hóa | Liên kết `<label htmlFor>` và thông báo lỗi qua `aria-describedby`, gắn `aria-invalid="true"` |
| `EmptyState` | `icon: LucideIcon`, `titleVi`, `descriptionVi`, `primaryAction?: { labelVi, onClick }`, `secondaryAction?` | Bố cục căn giữa nhẹ nhàng trong panel | Giữ đúng phân cấp tiêu đề (`h2`/`h3`), biểu tượng gắn `aria-hidden="true"` |
| `ErrorBanner` | `error: ApiError`, `onRetry?`, `compact?: boolean` | Hiển thị `message` tiếng Việt, mã lỗi chuẩn `code`, vùng đóng/mở `traceId` & `details`, và nút `Thử lại` | `role="alert"` cho lỗi nghiêm trọng, `aria-live="polite"` cho lỗi tải dữ liệu có thể khôi phục |
| `SkeletonLoader` | `variant: 'table' \| 'kpi-strip' \| 'calendar' \| 'card-list'`, `count?: number` | Hiệu ứng nhấp nháy tôn trọng `prefers-reduced-motion: reduce` | `aria-busy="true"`, `aria-label="Đang tải dữ liệu"` |
| `SimulationBanner` | `activeScenarioLabelVi?: string`, `onOpenScenarioDrawer?: () => void` | Chỉ hiển thị **duy nhất** khi `VITE_ENABLE_MSW === 'true'`; thanh gọn trên header: `Chế độ mô phỏng (MSW) — Dữ liệu & AI giả lập` | Gọn gàng, tương phản cao, phân biệt rõ kết quả AI mô phỏng với suy luận backend thật |

---

## 3. Thành phần Chuyên biệt theo Miền (`src/shared/components/` & Feature Modules)

### 3.1 Thành phần Xếp lịch & Đặt lịch

#### `ScheduleCalendar`
- **Thư viện:** FullCalendar (`timeGridWeek`, `timeGridDay`, `resourceTimeGridDay` cho chế độ xem đa HLV của Admin).
- **Props:**
  ```ts
  interface ScheduleCalendarProps {
    bookings: Booking[];
    unavailabilities?: ResourceUnavailability[];
    trainerLeaves?: TrainerLeave[];
    viewMode: 'member' | 'trainer' | 'admin-multi-pt';
    weekStart: string; // YYYY-MM-DD in Asia/Ho_Chi_Minh
    openingHours: { start: string; end: string }; // e.g., 05:00–23:00
    isLoading?: boolean;
    allowDragReschedule?: boolean; // disabled for isLocked === true (HC-15)
    onSelectBooking: (booking: Booking) => void;
    onRequestAdjust?: (booking: Booking, nextStart: string, nextEnd: string) => void;
  }
  ```
- **Quy tắc Thị giác & Hành vi (`DESIGN.md §7.1`):**
  - Lưới khung giờ `15 phút` biểu diễn khoảng nửa mở `[startTime, endTime)`.
  - `PERSONAL_TRAINING` (viền trái màu Emerald `#059669`), `GROUP_TRAINING` (Xanh dương `#1D4ED8` + `bookedCount/capacity`), `FREE_TRAINING` (Xám Slate `#64748B`).
  - Buổi tập `PROPOSED` hiển thị viền nét đứt `1.5px` + `HoldCountdownBadge` nội tuyến.
  - Khi `isLocked === true` (`HC-15`), hiển thị biểu tượng `Lock` + vô hiệu hóa kéo-thả (`TC-11`).
  - Khung giờ bảo trì / nghỉ phép HLV hiển thị khối nền gạch chéo không cho thả lịch (`TC-05`, `TC-12`).
- **A11y:** Mọi khối sự kiện đều lấy nét được bằng bàn phím (`Enter`/`Space` mở `BookingDetailDrawer` cung cấp điều khiển đổi lịch/điều chỉnh bằng bàn phím tương đương kéo-thả).

#### `BookingCard`
- **Props:** `booking: Booking`, `viewerRole: UserRole`, `onViewDetail`, `onConfirm?`, `onCancel?`, `onReschedule?`.
- **Quy tắc:** Tối đa 3 dòng thông tin cô đọng (Tên buổi tập + `StatusPill`, Giờ/Phòng dạng `font-mono tabular-nums`, HLV/Hội viên + `HoldCountdownBadge` hoặc chỉ báo `Lock`). Vô hiệu hóa các hành động bị quy tắc nghiệp vụ chặn (ví dụ: HLV không thể xóa lịch `CONFIRMED` theo `BR-T-08`) kèm `disabledReasonVi` rõ ràng.

#### `HoldCountdownBadge`
- **Props:** `expiresAt: string` (ISO-8601 UTC), `onExpired?: () => void`.
- **Hành vi:** Cập nhật từng giây bằng `tabular-nums` (`Giữ chỗ còn 12:30`), chuyển từ Info (`#1D4ED8`) sang Warning (`#B45309`) khi còn dưới `3:00`, và kích hoạt `onExpired` + chuyển sang Danger (`Hết hạn giữ chỗ`) tại `00:00` (`SYS-14`, `TC-39`).
- **A11y:** Chỉ thông báo các mốc quan trọng (`5 phút`, `1 phút`, `Hết hạn`) qua `aria-live="polite"` (không đọc lại mỗi giây).

#### `OptimizationSummaryStrip`
- **Props:** `run: OptimizationRun | null`, `isPolling: boolean`.
- **Nội dung:** Dải 6 chỉ số KPI vận hành chuẩn khớp `[Original Spec: Ch. XXIII]`:
  1. Tổng yêu cầu (`totalRequests`)
  2. Đã xếp thành công (`scheduledRequests` + `Scheduling Success Rate %`)
  3. Chưa xếp / Chờ (`unscheduledRequests`)
  4. Vi phạm cứng (`hardViolations` — nổi bật màu Danger nếu `> 0`, màu Success khi `0`)
  5. Trạng thái Solver (`SolverStatusBadge` hiển thị cả `jobStatus` & `solverResultStatus`)
  6. Thời gian giải & Phiên bản (`executionTimeMs` tính bằng `s`, `inputVersion`)

#### `SolverStatusBadge`
- **Props:** `jobStatus: SolverJobStatus`, `resultStatus: SolverResultStatus | null`, `simulationMode?: boolean`.
- **Quy tắc:** Tách bạch nghiêm ngặt trạng thái tác vụ bất đồng bộ (`QUEUED`, `RUNNING`, `FAILED`) khỏi kết quả toán học của solver (`OPTIMAL`, `FEASIBLE`, `INFEASIBLE`, `UNKNOWN` = *"Hết thời gian — chưa chứng minh vô nghiệm"*, `MODEL_INVALID`). Tuyệt đối không gộp `UNKNOWN` thành `INFEASIBLE` (`TC-09`).

#### `UnscheduledReasonList`
- **Props:** `items: OptimizationProposalItem[]`, `onAddToWaitlist?: (item) => void`, `onInspectRequest?: (requestId: string) => void`.
- **Nội dung:** Liệt kê mọi yêu cầu chưa xếp được kèm mã lý do máy đọc được (`HC-04_NO_COMMON_SLOT`, `HC-13_TRAINER_ON_LEAVE`, `HC-08_ROOM_FULL`, `HC-20_NO_SUBSTITUTION`), giải thích tiếng Việt (`explanationVi`) và nút khôi phục (`Đưa vào danh sách chờ`, `TC-08`, `NFR-10`).

#### `MatchingScoreBreakdown`
- **Props:** `breakdown: MatchingScoreBreakdown` (`totalScore`, `specializationScore`, `timeFitScore`, `preferredTrainerScore`, `ratingScore`, `availabilityScore`).
- **Nội dung:** Huy hiệu tổng điểm gọn (`85.5 / 100`) + 5 thanh tiến độ ngang hiển thị đúng trọng số (`0.35`, `0.30`, `0.15`, `0.10`, `0.10` theo `[Original Spec: Ch. VI]`) và điểm số thẳng hàng dạng tabular.

#### `RescheduleDiffPreview`
- **Props:** `originalBooking: Booking`, `proposedSlot: { startTime: string; endTime: string; trainerName?: string; roomName?: string }`, `disruptionCost?: number`, `creditImpactVi: string`, `isLockedWarning?: boolean`.
- **Nội dung:** Thẻ so sánh song song "Lịch hiện tại" với "Lịch đề xuất mới", làm nổi bật các trường thay đổi (thời gian, HLV, phòng) và khẳng định lịch cũ vẫn được bảo vệ cho đến khi hoán đổi nguyên tử thành công (`TC-16`).

#### `WaitlistPriorityBadge`
- **Props:** `priorityScore: number`, `breakdown?: { waitingTimeFactor, expiryUrgencyFactor, fairnessDeficitFactor, serviceTierFactor }`, `rank?: number`.
- **Nội dung:** Hiển thị thứ hạng ưu tiên + huy hiệu điểm (`88.4 điểm`) kèm popover/tooltip giải thích 4 thành phần (`W` thời gian chờ, `E` sắp hết hạn gói, `F` mức chưa đáp ứng, `P` hạng dịch vụ) (`[Original Spec: Ch. X]`).

#### `AlgorithmComparisonChart`
- **Thư viện:** Recharts (`BarChart` / `ComposedChart`).
- **Props:** `comparison: AlgorithmComparisonResponse`.
- **Nội dung:** So sánh trực quan `Greedy` với `CP-SAT` theo các chỉ số `Scheduling Success Rate (%)`, `Satisfaction Score (%)`, `Trainer Utilization (%)`, `Hard Violations` và `Execution Time (ms)`. Hiển thị huy hiệu không thể nhầm lẫn khi `comparison.simulationMode === true` (`Số liệu mô phỏng — chưa phải benchmark thực nghiệm`, `[Original Spec: Ch. XX]`) + nút chuyển sang bảng số liệu thô thân thiện với trợ năng.

---

### 3.2 Thành phần Sinh trắc học, Kiosk & Sức chứa

#### `CameraPreviewViewport`
- **Props:** `mode: 'enrollment' | 'kiosk-verify'`, `isActive: boolean`, `qualityHintVi?: string`, `faceCountStatus?: 'OK' | 'NO_FACE' | 'MULTIPLE_FACES' | 'POOR_QUALITY'`, `onStart`, `onStop`, `onCaptureFrame: (base64Frame: string) => void`, `onCameraError: (err: Error) => void`.
- **Hành vi:**
  - Nút điều khiển tường minh `Bắt đầu quét` / `Dừng camera`; không bao giờ tự âm thầm bật camera khi chưa có tương tác người dùng hoặc luồng đồng ý Kiosk hợp lệ.
  - Lớp phủ khung bầu dục căn chỉnh + huy hiệu quyền riêng tư trực tiếp (`Camera đang hoạt động`) và giải phóng ngay (`track.stop()`) khi unmount (`Camera đã tắt`).
  - Tự động kích hoạt luồng dự phòng khi trình duyệt từ chối quyền camera hoặc thiết bị ngoại tuyến (`TC-24`).

#### `VerificationResultPanel`
- **Props:** `verification: FaceVerifyResponse | null`, `gymCheckIn: GymCheckInResponse | null`, `sessionAttendance: SessionAttendanceRecord | null`, `onFallbackQr: () => void`, `onTriggerSessionCheckIn?: (bookingId: string) => void`.
- **Hành vi:** Hiển thị **tách bạch 3 giai đoạn trực quan** bắt buộc theo `[DESIGN.md §7.3]` và `[Original Spec: Ch. XII]`:
  1. **Xác thực danh tính (1:1):** `StatusPill` (`recognitionStatus`) + `StatusPill` (`livenessStatus`) + điểm tương đồng (không bao giờ hiển thị embedding!).
  2. **Quyền vào phòng gym:** `entryAuthorized` (`Cho phép vào` hay `Từ chối` + `denialMessageVi`, ví dụ gói hết hạn `TC-21` hoặc đầy sức chứa) + `OccupancyMeter`.
  3. **Điểm danh buổi tập:** Chỉ hiển thị khi có `eligibleSessionForCheckIn` nằm trong khung giờ hợp lệ (`-15m`..`+15m`, `TC-25`).
- **A11y:** Sử dụng `aria-live="assertive"` cho `DENIED`, `MISMATCH` và `LIVENESS_FAIL`.

#### `BiometricConsentCard`
- **Props:** `consent: BiometricConsentRecord`, `activeTemplate?: FaceTemplateMetadata | null`, `onGrant: (policyVersion: string) => void`, `onWithdraw: () => void`, `isSubmitting?: boolean`.
- **Hành vi:** Hiển thị rõ phiên bản chính sách, mục đích thu thập, cam kết không lưu ảnh gốc, thông báo phương án thay thế bằng QR/thủ công, huy hiệu `ConsentStatus` và hành động hủy `Rút đồng ý sinh trắc học` được bảo vệ bởi `ConfirmDialog` (`MEM-21`, `TC-29`).

#### `OccupancyMeter`
- **Props:** `current: number`, `max: number`, `branchName?: string`, `compact?: boolean`.
- **Hành vi:** Thanh tiến độ ngang + bộ đếm dạng tabular (`42 / 80 người`). Chuyển màu rành mạch: Success (`<75%`), Warning (`75%–94%`), Danger (`>=95%` / `Đầy công suất — Chuyển hàng chờ vào cửa`). Bắt buộc có `role="progressbar"` kèm `aria-valuenow`, `aria-valuemin={0}`, `aria-valuemax={max}`.
