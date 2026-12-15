# 08 — Mô hình Dữ liệu Logic (Logical Data Model)

**Trạng thái tài liệu:** Mô hình Dữ liệu Logic chính thức Phase 0 (Prisma DDL vật lý & Migration PostgreSQL sẽ được sinh ở **Phase 9**)  
**Sơ đồ tham chiếu:** [erd.mmd](diagrams/erd.mmd)  
**Đặc tả nguồn:** [business-specification.md](source/business-specification.md) (Chương IV, V, VIII, XI, XII, XVI, XVII, XVIII)

> **Ghi chú phạm vi (`[Đặc tả gốc: Ch. XVI]`):** Tài liệu này định nghĩa **mô hình dữ liệu logic đầy đủ**—các thực thể, quan hệ, enum chuẩn, khóa đồng thời, chiến lược ràng buộc exclusion và quy tắc mã hóa sinh trắc học—xuyên suốt cả 10 nhóm bảng. Schema Prisma vật lý (`schema.prisma`), chỉ mục (index) và tập lệnh migration SQL thuần cho các ràng buộc PostgreSQL `EXCLUDE USING gist` được triển khai ở **Phase 9**.

---

## 1. Quy ước Mô hình hóa Dữ liệu Toàn cục

1. **Khóa chính (Primary Keys):** UUIDv7 (UUID theo thứ tự thời gian) hoặc UUIDv4 lưu dạng PostgreSQL `UUID` `[Quyết định kỹ thuật đề xuất]`.
2. **Dấu thời gian (Timestamps):** `TIMESTAMPTZ` lưu theo UTC (`created_at`, `updated_at`, `deleted_at` khi áp dụng xóa mềm). Tuyệt đối không lưu giờ địa phương không múi giờ cho các sự kiện vận hành.
3. **Khoảng nửa mở (Half-Open Intervals):** Mọi khung thời gian đặt lịch/chặn lịch dùng `[start_time, end_time)` kèm `CHECK (end_time > start_time)` `[Đặc tả gốc: Ch. XVII]`.
4. **Đồng thời lạc quan (`version`):** Toàn bộ aggregate có mức tranh chấp cao (`subscriptions`, `sessions`, `session_participants`, `scheduling_requests`, `waiting_list`, `schedule_versions`, `trainer_shifts`, `trainer_leaves`, `attendance_disputes`) đều có cột số nguyên `version NOT NULL DEFAULT 1` tăng lên sau mỗi lần cập nhật.
5. **Sổ cái & Kiểm toán bất biến:** `credit_transactions`, `recognition_events`, `audit_logs` và `outbox_events` chỉ cho phép thêm mới (append-only; không `UPDATE` hay `DELETE` cứng trong luồng ứng dụng).
6. **Sẵn sàng Đa chi nhánh (`NFR-08`):** Các thực thể vận hành có `branch_id` ngay từ Ngày 1, khởi tạo sẵn một chi nhánh mặc định cho MVP (`[Quyết định mở: OD-06]`).

---

## 2. Các Tập Enum Chuẩn (Miền Trạng thái Tách biệt Nghiêm ngặt)

Theo quy tắc quản trị dự án, mỗi miền nghiệp vụ duy trì enum trạng thái riêng—tuyệt đối không gộp chung vào một từ vựng `status` tổng quát:

| Kiểu Enum | Các giá trị hợp lệ | Bảng sở hữu |
| --- | --- | --- |
| `UserRole` | `MEMBER`, `TRAINER`, `ADMIN` *(Lưu ý: `SYSTEM` chỉ là nhãn tác nhân/kiểm toán, không phải vai trò tài khoản đăng nhập)* | `users`, `roles` |
| `AccountStatus` | `ACTIVE`, `SUSPENDED`, `CLOSED` | `users` |
| `MembershipStatus` | `PENDING`, `ACTIVE`, `EXPIRED`, `FROZEN`, `SUSPENDED`, `TERMINATED` | `subscriptions` |
| `SessionType` | `FREE_TRAINING`, `PERSONAL_TRAINING`, `GROUP_TRAINING` | `sessions`, `scheduling_requests`, `membership_plans` |
| `BookingStatus` | `REQUESTED`, `PROPOSED`, `WAITLISTED`, `CONFIRMED`, `CHECKED_IN`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`, `EXPIRED`, `NO_SHOW`, `RESCHEDULE_PENDING` | `sessions`, `session_participants` |
| `BookingSource` | `MANUAL`, `AUTO_OPTIMIZED`, `DYNAMIC_RESCHEDULE`, `WAITLIST_PROMOTED`, `ADMIN_OVERRIDE` | `sessions` |
| `SolverAlgorithm` | `CP_SAT`, `GREEDY`, `GENETIC` *(Tương lai Phase 11+)* | `optimization_runs` |
| `SolverJobStatus` | `QUEUED`, `RUNNING`, `COMPLETED`, `FAILED`, `CANCELLED` | `optimization_runs` |
| `SolverResultStatus` | `OPTIMAL`, `FEASIBLE`, `INFEASIBLE`, `UNKNOWN`, `MODEL_INVALID` | `optimization_runs` |
| `GymAttendanceStatus` | `CHECKED_IN`, `CHECKED_OUT`, `OPEN_MISSING_CHECKOUT`, `DENIED` | `gym_attendances` |
| `SessionAttendanceStatus` | `PRESENT`, `LATE`, `ABSENT`, `EXCUSED`, `PENDING_VERIFICATION` | `session_attendances` |
| `RecognitionStatus` | `VERIFIED`, `AMBIGUOUS`, `MISMATCH`, `NO_FACE`, `MULTIPLE_FACES`, `POOR_QUALITY`, `SERVICE_UNAVAILABLE` | `recognition_events` |
| `LivenessStatus` | `PASS`, `FAIL`, `INDETERMINATE`, `NOT_RUN` | `recognition_events` |
| `ConsentStatus` | `NOT_GRANTED`, `GRANTED`, `WITHDRAWN` | `biometric_consents` |
| `FaceTemplateStatus` | `PENDING_ACTIVATION`, `ACTIVE`, `REVOKED`, `EXPIRED`, `DELETED` | `face_templates` |
| `CreditTxType` | `GRANT`, `HOLD`, `RELEASE_HOLD`, `DEDUCT`, `PENALTY_DEDUCT`, `REFUND`, `ADMIN_ADJUST` | `credit_transactions` |
| `LeaveStatus` | `PENDING`, `APPROVED`, `REJECTED`, `CANCELLED` | `trainer_leaves` |
| `DisputeStatus` | `OPEN`, `UNDER_REVIEW`, `RESOLVED_APPROVED`, `RESOLVED_REJECTED` | `attendance_disputes` |
| `ResourceStatus` | `AVAILABLE`, `MAINTENANCE`, `OUT_OF_SERVICE`, `RETIRED` | `rooms`, `equipment` |

---

## 3. Danh mục 10 Nhóm Bảng Logic Đầy đủ

Bao phủ 100% các bảng quy định trong `[Đặc tả gốc: Ch. XVI]` cùng các bảng hỗ trợ vận hành cần thiết (`idempotency_keys`, `outbox_events`) được đánh dấu `[Quyết định kỹ thuật đề xuất]`.

### Nhóm 1: Tài khoản & RBAC (`Tài khoản`)

| Bảng | Thuộc tính cốt lõi | Khóa & Ràng buộc |
| --- | --- | --- |
| `users` | `id`, `email`, `phone`, `password_hash`, `full_name`, `role` (`UserRole`), `account_status` (`AccountStatus`), `last_login_at`, `created_at`, `updated_at` | `UNIQUE(email)`, `UNIQUE(phone)`; băm Argon2id/bcrypt (`[Đặc tả gốc: Ch. XVIII]`) |
| `roles` | `id`, `code`, `name`, `description` | `UNIQUE(code)` (`MEMBER`, `TRAINER`, `ADMIN`) |
| `permissions` | `id`, `code`, `resource`, `action`, `description` | `UNIQUE(code)`; liên kết qua `role_permissions(role_id, permission_id)` |

### Nhóm 2: Hồ sơ Hội viên & Sở thích (`Hội viên`)

| Bảng | Thuộc tính cốt lõi | Khóa & Ràng buộc |
| --- | --- | --- |
| `members` | `id`, `user_id`, `member_code`, `home_branch_id`, `date_of_birth`, `gender`, `emergency_contact`, `biometric_consent_status` (`ConsentStatus` chiếu phi chuẩn hóa), `created_at`, `updated_at` | `UNIQUE(user_id)`, `UNIQUE(member_code)` (dùng cho xác thực 1:1 & dự phòng QR) |
| `fitness_goals` | `id`, `code`, `name_vi`, `name_en`, `description` | `UNIQUE(code)` (ví dụ `MUSCLE_GAIN`, `FAT_LOSS`, `REHAB`, `STRENGTH`, `CARDIO`) |
| `member_preferences` | `id`, `member_id`, `primary_goal_id`, `preferred_trainer_id` (nullable), `allow_trainer_substitution` (bool, `HC-20`), `allow_non_preferred_time` (bool), `min_rest_hours_between_sessions` (int, `HC-19`, mặc định `24`), `preferred_session_duration_min` (int, mặc định `60`), `updated_at` | `UNIQUE(member_id)` |
| `member_availabilities` | `id`, `member_id`, `branch_id`, `day_of_week` (`0..6`), `start_local_time`, `end_local_time`, `is_preferred` (bool: `false` = thời gian rảnh bắt buộc `HC-04`, `true` = giờ ưu tiên `SC-01`), `effective_from`, `effective_to` (nullable) | `CHECK (end_local_time > start_local_time)` |

### Nhóm 3: Gói tập, Đăng ký Gói & Thanh toán (`Gói tập`)

| Bảng | Thuộc tính cốt lõi | Khóa & Ràng buộc |
| --- | --- | --- |
| `membership_plans` | `id`, `code`, `name`, `allowed_session_types` (`SessionType[]`), `duration_days`, `included_pt_credits`, `price_vnd`, `max_freeze_days`, `priority_tier` (int cho Danh sách chờ `P`), `is_active`, `created_at`, `updated_at` | `UNIQUE(code)`; sửa giá không ảnh hưởng gói lịch sử (`BR-M-10`); mô hình lượt phụ thuộc `[Quyết định mở: OD-01]` |
| `subscriptions` | `id`, `member_id`, `plan_id`, `branch_id`, `membership_status` (`MembershipStatus`), `starts_at`, `ends_at`, `total_credits`, `used_credits`, `held_credits`, `price_snapshot_vnd`, `frozen_from` (nullable), `frozen_until` (nullable), `version`, `created_at`, `updated_at` | `CHECK (used_credits + held_credits <= total_credits)` (`BR-M-03`), `CHECK (ends_at > starts_at)`; hiệu lực gói phải bao phủ toàn buổi `[start_time, end_time)` (`BR-M-01`, `HC-06`) |
| `credit_transactions` | `id`, `subscription_id`, `member_id`, `booking_id` (nullable), `tx_type` (`CreditTxType`), `delta_credits` (int), `balance_after` (int), `reason_code`, `idempotency_key`, `created_by`, `created_at` | `UNIQUE(idempotency_key)` ngăn trừ trùng hoặc hoàn trùng (`BR-M-09`, `TC-15`) |
| `payments` | `id`, `subscription_id`, `member_id`, `amount_vnd`, `currency` (`VND`), `method`, `payment_status` (`PENDING`, `SUCCEEDED`, `FAILED`, `REFUNDED`), `external_ref`, `idempotency_key`, `paid_at`, `created_at` | `UNIQUE(idempotency_key)` (`TC-32`); tích hợp cổng thanh toán thật hoãn sau MVP (`[Mở rộng tương lai]`) |

### Nhóm 4: Huấn luyện viên & Tải công việc (`Huấn luyện viên`)

| Bảng | Thuộc tính cốt lõi | Khóa & Ràng buộc |
| --- | --- | --- |
| `trainers` | `id`, `user_id`, `employee_code`, `primary_branch_id`, `years_experience`, `bio`, `avg_rating` (numeric `3,2`), `max_daily_minutes` (mặc định `480`, `[Quyết định mở: OD-04]`), `max_weekly_minutes` (mặc định `2400`), `min_rest_minutes` (mặc định `15`, `HC-11`), `max_consecutive_sessions` (mặc định `3`), `is_active` (`BR-T-10`), `created_at`, `updated_at` | `UNIQUE(user_id)`, `UNIQUE(employee_code)` |
| `trainer_specializations` | `id`, `trainer_id`, `goal_id`, `proficiency_level` (`1..5`), `certification_name`, `certification_number`, `cert_expires_at` (nullable), `is_verified` | `UNIQUE(trainer_id, goal_id)`; chứng chỉ hết hạn loại PT khỏi các buổi yêu cầu chứng chỉ (`BR-T-06`, `HC-10`) |
| `trainer_shifts` | `id`, `trainer_id`, `branch_id`, `day_of_week` (`0..6`), `shift_date` (nullable override), `start_time`, `end_time`, `is_break` (bool — đánh dấu khoảng nghỉ giữa ca không khả dụng), `version` | `CHECK (end_time > start_time)`; hỗ trợ ca gãy trong cùng một ngày (`BR-T-02`, `HC-05`) |
| `trainer_leaves` | `id`, `trainer_id`, `start_time`, `end_time`, `leave_type` (`SICK`, `ANNUAL`, `EMERGENCY`, `OTHER`), `reason`, `leave_status` (`LeaveStatus`), `impacted_session_count`, `reviewed_by`, `reviewed_at`, `version`, `created_at` | `CHECK (end_time > start_time)`; phê duyệt kích hoạt phân tích tác động & tái tối ưu cục bộ (`BR-T-05`, `HC-13`, `TC-05`, `TC-10`) |
| `trainer_reviews` | `id`, `trainer_id`, `member_id`, `session_id`, `rating` (`1..5`), `comment`, `created_at` | `UNIQUE(session_id, member_id)`; chỉ cho phép sau khi buổi `COMPLETED` (`MEM-18`) |

### Nhóm 5: Chi nhánh, Phòng tập & Thiết bị (`Tài nguyên`)

| Bảng | Thuộc tính cốt lõi | Khóa & Ràng buộc |
| --- | --- | --- |
| `branches` | `id`, `code`, `name`, `address`, `timezone` (mặc định `Asia/Ho_Chi_Minh`), `max_gym_occupancy`, `opening_hours_json`, `travel_time_matrix_json` (`HC-16`, `BR-T-07`), `is_active` | `UNIQUE(code)`; khởi tạo 1 chi nhánh trong MVP (`[Quyết định mở: OD-06]`) |
| `rooms` | `id`, `branch_id`, `code`, `name`, `room_type` (`PT_ZONE`, `GROUP_STUDIO`, `CARDIO`, `FREE_WEIGHT`, `REHAB`), `capacity` (int, `HC-08`), `resource_status` (`ResourceStatus`), `version` | `UNIQUE(branch_id, code)`, `CHECK (capacity > 0)` |
| `equipment` | `id`, `branch_id`, `room_id` (nullable), `code`, `name`, `category`, `quantity` (int), `is_reservable` (bool — phân biệt thiết bị đặt trước so với dùng chung theo `[Đặc tả gốc: Ch. XIV]`), `resource_status` (`ResourceStatus`), `version` | `UNIQUE(branch_id, code)`, `CHECK (quantity >= 0)` |
| `resource_unavailability` | `id`, `branch_id`, `resource_type` (`ROOM`, `EQUIPMENT`, `BRANCH`), `resource_id`, `start_time`, `end_time`, `reason`, `created_by`, `created_at` | `CHECK (end_time > start_time)`; thực thi `HC-14`, `TC-12` |

### Nhóm 6: Xếp lịch, Booking, Giữ chỗ, Danh sách chờ & Tối ưu hóa (`Lịch & Tối ưu`)

| Bảng | Thuộc tính cốt lõi | Khóa & Ràng buộc |
| --- | --- | --- |
| `scheduling_requests` | `id`, `member_id`, `branch_id`, `subscription_id`, `session_type`, `goal_id`, `sessions_per_week`, `duration_minutes`, `preferred_trainer_id` (nullable), `allow_trainer_substitution`, `allow_non_preferred_time`, `min_rest_hours`, `week_start_date`, `request_status` (`SUBMITTED`, `QUEUED_FOR_SOLVER`, `PARTIALLY_SCHEDULED`, `FULLY_SCHEDULED`, `UNSCHEDULED`, `CANCELLED`), `unscheduled_reason_codes` (jsonb), `idempotency_key`, `version`, `created_at`, `updated_at` | `UNIQUE(idempotency_key)` ngăn gửi trùng yêu cầu (`[Đặc tả gốc: Ch. VII]`) |
| `sessions` | `id`, `branch_id`, `trainer_id` (nullable cho `FREE_TRAINING`), `room_id`, `session_type`, `title`, `start_time`, `end_time`, `capacity`, `booked_count`, `booking_status` (`BookingStatus`), `source` (`BookingSource`), `optimization_run_id` (nullable), `schedule_version_id` (nullable), `is_locked` (bool, `HC-15`), `locked_reason`, `version`, `created_at`, `updated_at` | Khớp bảng lõi `[Đặc tả gốc: Ch. XVI]`; `CHECK (end_time > start_time)`, `CHECK (booked_count <= capacity)` (`HC-08`, `TC-13`) |
| `session_participants` | `id`, `session_id`, `member_id`, `subscription_id`, `scheduling_request_id` (nullable), `booking_status` (`BookingStatus`), `member_confirmed_at`, `trainer_confirmed_at`, `matching_score` (numeric `5,2`), `matching_breakdown_json`, `reschedule_count` (`[Quyết định mở: OD-07]`), `cancelled_by`, `cancellation_reason`, `version`, `created_at`, `updated_at` | `UNIQUE(session_id, member_id)`; theo dõi xác nhận hai phía (`[Quyết định mở: OD-03]`) và vòng đời từng hội viên trong Lớp nhóm |
| `booking_holds` | `id`, `session_id`, `member_id`, `subscription_id`, `hold_type` (`PROPOSAL`, `RESCHEDULE_SWAP`, `WAITLIST_OFFER`), `expires_at`, `released_at`, `status` (`ACTIVE`, `CONVERTED`, `EXPIRED`, `RELEASED`), `created_at` | TTL có giới hạn (`SYS-14`, `TC-39`); tự động hết hạn bởi worker BullMQ |
| `resource_reservations` | `id`, `session_id`, `equipment_id`, `quantity_reserved`, `start_time`, `end_time`, `status` (`HELD`, `CONFIRMED`, `RELEASED`) | Thực thi `HC-09` cho thiết bị cần đặt trước |
| `schedule_versions` | `id`, `branch_id`, `week_start_date`, `version_number`, `published_by`, `optimization_run_id` (nullable), `published_at`, `notes` | `version_number` tăng đơn điệu theo `(branch_id, week_start_date)` phục vụ phát hiện stale snapshot (`TC-17`) |
| `schedule_changes` | `id`, `original_session_id`, `proposed_session_id` (nullable), `member_id`, `initiated_by_role`, `change_type` (`RESCHEDULE_REQUEST`, `DYNAMIC_REOPT`, `ADMIN_ADJUST`), `change_status` (`PENDING`, `PROPOSED`, `APPLIED`, `REJECTED`, `ROLLED_BACK`), `disruption_cost`, `reason`, `created_at`, `resolved_at` | Thực thể tách biệt theo `[Đặc tả gốc: Ch. VIII]` để lịch cũ giữ nguyên vẹn cho tới khi hoán đổi nguyên tử thành công (`TC-16`) |
| `waiting_list` | `id`, `member_id`, `branch_id`, `scheduling_request_id` (nullable), `target_session_id` (nullable cho lớp nhóm), `session_type`, `preferred_trainer_id`, `desired_window_json`, `priority_score` (numeric `6,2`), `score_breakdown_json` (`W`, `E`, `F`, `P`), `queue_status` (`ACTIVE`, `OFFERED`, `ACCEPTED`, `EXPIRED`, `PAUSED_EXPIRED_PLAN`, `CANCELLED`), `active_offer_hold_id`, `version`, `created_at`, `updated_at` | Phá hòa tất định: `priority_score DESC, created_at ASC, id ASC` (`[Đặc tả gốc: Ch. X]`) |
| `optimization_runs` | `id`, `branch_id`, `week_start_date`, `algorithm` (`SolverAlgorithm`), `job_status` (`SolverJobStatus`), `solver_result_status` (`SolverResultStatus`, nullable cho tới khi xong), `input_version`, `objective_weights` (jsonb), `time_limit_seconds`, `execution_time_ms`, `objective_value`, `best_bound`, `optimality_gap`, `scheduled_requests`, `unscheduled_requests`, `hard_violations` (phải bằng `0`), `triggered_by`, `created_at`, `completed_at` | Khớp `[Đặc tả gốc: Ch. XVI]`; tách bạch tuyệt đối `job_status` và `solver_result_status` (`TC-09`) |
| `optimization_results` | `id`, `optimization_run_id`, `scheduling_request_id`, `assigned_trainer_id` (nullable), `assigned_room_id` (nullable), `proposed_start_time`, `proposed_end_time`, `is_scheduled` (bool), `matching_score`, `soft_score_breakdown_json`, `unscheduled_reason_codes` (jsonb), `explanation_vi` | Cung cấp đầy đủ khả năng giải thích (`NFR-10`, `TC-08`) |

### Nhóm 7: Nhận diện Khuôn mặt & Sinh trắc học (`Khuôn mặt`)

| Bảng | Thuộc tính cốt lõi | Khóa & Ràng buộc |
| --- | --- | --- |
| `biometric_consents` | `id`, `member_id`, `consent_status` (`ConsentStatus`), `policy_version`, `purpose_summary`, `granted_at`, `withdrawn_at` (nullable), `ip_address`, `user_agent`, `created_at` | Dấu vết đồng ý theo phiên bản (`MEM-21`, `TC-29`, `[Quyết định mở: OD-08]`) |
| `face_templates` | `id`, `member_id`, `consent_id`, `encrypted_embedding` (`BYTEA`), `encryption_key_id`, `embedding_dim`, `model_version`, `quality_score`, `template_status` (`FaceTemplateStatus`), `created_at`, `expires_at`, `revoked_at` | Khớp `[Đặc tả gốc: Ch. XVI]`; **mã hóa khi lưu trữ**, thu hồi ngay khi rút đồng ý (`TC-29`), kiểm tra tương thích `model_version` khi nâng cấp (`TC-37`). Ảnh gốc **không được lưu mặc định** (`[Đặc tả gốc: Ch. XVIII]`) |
| `camera_devices` | `id`, `branch_id`, `device_code`, `name`, `location_label`, `device_secret_hash`, `device_status` (`ONLINE`, `OFFLINE`, `MAINTENANCE`, `DISABLED`), `last_heartbeat_at`, `clock_offset_ms` | Xác thực camera kiosk (`[Đặc tả gốc: Ch. XVIII]`, `ADM-14`); đồng hồ máy chủ là nguồn chủ quản (`[Đặc tả gốc: Ch. XII]`) |
| `recognition_events` | `id`, `branch_id`, `camera_device_id` (nullable), `claimed_member_id` (nullable), `matched_member_id` (nullable), `verification_mode` (`ONE_TO_ONE`, `ONE_TO_N_FUTURE`), `recognition_status` (`RecognitionStatus`), `liveness_status` (`LivenessStatus`), `similarity_score` (nullable), `liveness_score` (nullable), `model_version`, `latency_ms`, `created_at` | Log bất biến; **tuyệt đối không** lưu ảnh gốc hay vector embedding gốc (`[Đặc tả gốc: Ch. XVIII]`) |

### Nhóm 8: Điểm danh Phòng gym & Buổi tập + Khiếu nại (`Điểm danh`)

| Bảng | Thuộc tính cốt lõi | Khóa & Ràng buộc |
| --- | --- | --- |
| `gym_attendances` | `id`, `member_id`, `branch_id`, `subscription_id` (nullable nếu `DENIED`), `recognition_event_id` (nullable), `check_in_method` (`FACE_1TO1`, `QR_FALLBACK`, `MANUAL_STAFF`), `gym_attendance_status` (`GymAttendanceStatus`), `denial_reason_code` (nullable), `checked_in_at`, `checked_out_at` (nullable), `idempotency_key`, `created_at` | Tách biệt khỏi điểm danh buổi tập (`[Đặc tả gốc: Ch. XII]`); chống lặp quét liên tiếp (`TC-22`), phát hiện lượt chưa check-out (`TC-27`) |
| `session_attendances` | `id`, `session_id`, `member_id`, `gym_attendance_id` (nullable), `recognition_event_id` (nullable), `session_attendance_status` (`SessionAttendanceStatus`), `checked_in_at`, `verified_by_trainer_id` (nullable), `credit_transaction_id` (nullable), `notes`, `created_at`, `updated_at` | `UNIQUE(session_id, member_id)`; thực thi kiểm tra cửa sổ (`-15m`/`+5m`/`+15m`, `[Quyết định mở: OD-09]`, `TC-25`) và bảo vệ không phạt hội viên khi PT vắng (`TC-26`) |
| `attendance_disputes` | `id`, `member_id`, `gym_attendance_id` (nullable), `session_attendance_id` (nullable), `dispute_type` (`FALSE_REJECT`, `FALSE_MATCH`, `WRONG_NO_SHOW`, `PT_ABSENT`, `CREDIT_ERROR`, `OTHER`), `description`, `dispute_status` (`DisputeStatus`), `resolution_notes`, `resolved_by`, `resolved_at`, `version`, `created_at` | Đầy đủ dấu vết kiểm toán (`MEM-20`, `ADM-16`) |

### Nhóm 9: Hệ thống, Thông báo & Kiểm toán (`Hệ thống`)

| Bảng | Thuộc tính cốt lõi | Khóa & Ràng buộc |
| --- | --- | --- |
| `notifications` | `id`, `user_id`, `channel` (`IN_APP`, `EMAIL`, `PUSH`, `SMS`), `event_type`, `title`, `body`, `payload_json`, `is_read`, `read_at`, `created_at` | Hỗ trợ `MEM-19`, `SYS-13` |
| `audit_logs` | `id`, `actor_id` (nullable cho `SYSTEM`), `actor_role` (`MEMBER`, `TRAINER`, `ADMIN`, `SYSTEM`), `action`, `entity_type`, `entity_id`, `before_state_json`, `after_state_json`, `trace_id`, `ip_address`, `created_at` | Chỉ-thêm (`NFR-06`, `ADM-19`, `SYS-19`); lọc sạch PII/sinh trắc nghiêm ngặt (không bao giờ ghi mật khẩu hoặc embedding) |
| `system_settings` | `id`, `branch_id` (nullable cho cấu hình toàn cục), `setting_key`, `setting_value_json`, `updated_by`, `updated_at` | Lưu trọng số `SC-01`..`SC-08`, trọng số Matching Score, hold TTL, khung phạt, ngưỡng sinh trắc học có thể cấu hình (`ADM-08`, `ADM-21`) |
| `idempotency_keys` `[Quyết định kỹ thuật đề xuất]` | `id`, `actor_id`, `endpoint`, `key`, `request_hash`, `response_status`, `response_body_json`, `expires_at`, `created_at` | `UNIQUE(actor_id, endpoint, key)` |
| `outbox_events` `[Quyết định kỹ thuật đề xuất]` | `id`, `aggregate_type`, `aggregate_id`, `event_type`, `payload_json`, `published_at`, `retry_count`, `created_at` | Đảm bảo gửi sự kiện DB + BullMQ nguyên tử (`TC-31`) |

### Nhóm 10: Mở rộng Tư vấn Machine Learning (`ML — Phase 11 [Mở rộng tương lai]`)

| Bảng | Thuộc tính cốt lõi | Khóa & Ràng buộc |
| --- | --- | --- |
| `model_versions` | `id`, `model_type` (`OCCUPANCY`, `NO_SHOW`, `TRAINER_REC`, `FACE_EMBEDDING`), `version_tag`, `metrics_json`, `is_active`, `trained_at`, `deployed_at` | Theo dõi phiên bản mô hình ML và khuôn mặt (`TC-37`) |
| `occupancy_predictions` | `id`, `branch_id`, `slot_start`, `slot_end`, `predicted_count`, `confidence_lower`, `confidence_upper`, `model_version_id`, `generated_at` | Tín hiệu tư vấn cho `SC-07` né giờ cao điểm; tuyệt đối không ghi đè sức chứa phòng (`TC-40`) |
| `no_show_predictions` | `id`, `session_id`, `member_id`, `no_show_probability`, `risk_band`, `model_version_id`, `generated_at` | Chỉ mang tính tư vấn; không bao giờ tự động hủy hoặc từ chối đặt lịch hội viên (`[Đặc tả gốc: Ch. XV]`) |

---

## 4. Thiết kế Ràng buộc Exclusion PostgreSQL (Triển khai Vật lý Phase 9)

`[Quyết định kỹ thuật đề xuất]` Để đảm bảo **không bao giờ trùng lịch** ngay cả dưới tranh chấp đồng thời cực hạn (`TC-01`, `TC-02`, `NFR-07`), migration PostgreSQL ở Phase 9 sẽ bật `btree_gist` và gắn ràng buộc exclusion sử dụng `tstzrange(start_time, end_time, '[)')` (khoảng nửa mở):

```sql
-- Bản thiết kế logic (Triển khai qua Prisma raw SQL migration ở Phase 9)
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- 1. Ngăn chồng lấn các buổi hoạt động của cùng một PT (bao gồm thời gian nghỉ bắt buộc)
ALTER TABLE sessions
ADD CONSTRAINT excl_trainer_no_overlap
EXCLUDE USING gist (
  trainer_id WITH =,
  tstzrange(start_time, end_time + (trainer_rest_buffer_minutes || ' minutes')::interval, '[)') WITH &&
)
WHERE (
  trainer_id IS NOT NULL
  AND booking_status IN ('PROPOSED', 'CONFIRMED', 'CHECKED_IN', 'IN_PROGRESS', 'RESCHEDULE_PENDING')
);

-- 2. Ngăn chồng lấn các buổi hoạt động của cùng một hội viên (thực thi trên session_participants với khoảng đồng bộ)
ALTER TABLE session_participants
ADD CONSTRAINT excl_member_no_overlap
EXCLUDE USING gist (
  member_id WITH =,
  tstzrange(session_start_time, session_end_time, '[)') WITH &&
)
WHERE (
  booking_status IN ('PROPOSED', 'CONFIRMED', 'CHECKED_IN', 'IN_PROGRESS', 'RESCHEDULE_PENDING')
);
```

- **Vì sao dùng `WHERE booking_status IN (...)`?** Các booking đã hủy, hết hạn, hoàn thành hoặc vắng mặt sẽ giải phóng khung giờ ngay lập tức mà không cần xóa bản ghi lịch sử.
- **Sức chứa phòng:** Phòng cho đặt độc quyền sử dụng ràng buộc exclusion theo phòng; khu tập PT dùng chung thực thi kiểm tra tổng chiếm dụng (`SUM(capacity_units) <= room.capacity`) trong khóa `SELECT ... FOR UPDATE` trên dòng `rooms`.

---

## 5. Mã hóa Dữ liệu Sinh trắc học khi Lưu trữ & Chính sách Lưu giữ

Theo `[Đặc tả gốc: Ch. XVIII]` và `[Quyết định mở: OD-08]`:

1. **Mã hóa phong bì (Envelope Encryption):** `face_templates.encrypted_embedding` lưu bản mã AES-256-GCM (`IV || ciphertext || auth_tag`) được mã hóa bởi khóa dữ liệu (DEK) bọc bằng khóa chủ KMS / môi trường (`encryption_key_id`).
2. **Không bao giờ trả qua API công khai:** Bộ chọn truy vấn Prisma và DTO phản hồi NestJS loại trừ tường minh `encrypted_embedding`. Ngay cả endpoint `ADMIN` cũng chỉ thấy siêu dữ liệu template (`id`, `memberId`, `modelVersion`, `qualityScore`, `templateStatus`, `consentId`, `createdAt`, `expiresAt`).
3. **Rút đồng ý (`MEM-21`, `TC-29`):** Rút đồng ý đặt `biometric_consents.consent_status = 'WITHDRAWN'`, lập tức chuyển các `face_templates` đang hoạt động sang `REVOKED` (chặn tức thì mọi lần xác thực sau) và lập lịch xóa mật mã (`encrypted_embedding = NULL`, `template_status = 'DELETED'`) theo quy định lưu giữ pháp lý đã phê duyệt (`[Quyết định mở: OD-08]`).
4. **Sẵn sàng tìm kiếm Vector:** MVP dùng xác thực 1:1 (nạp đúng một template đã giải mã của hội viên theo `member_id` để so khớp trong Python). Nếu nhận diện 1:N có kiểm soát được phê duyệt sau MVP, có thể bổ sung chỉ mục `pgvector` kèm kiểm soát truy cập nghiêm ngặt (`[Mở rộng tương lai]`).
