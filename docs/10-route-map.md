# 10 — Bản đồ Định tuyến Ứng dụng (Application Route Map)

**Trạng thái tài liệu:** Đặc tả Định tuyến Chính thức Giai đoạn 0 (Phase 0)  
**Hệ thống Thiết kế:** [DESIGN.md](../DESIGN.md) · **Ma trận RBAC:** [11-permission-matrix.md](11-permission-matrix.md) · **Hợp đồng API:** [contracts/openapi.yaml](../contracts/openapi.yaml)  
**Ngôn ngữ giao diện mặc định:** Tiếng Việt (`vi-VN`), sẵn sàng đa ngôn ngữ (i18n-ready).

---

## 1. Khung Bố cục (Layout Shells) & Kiến trúc Điều hướng

| Khung Bố cục | Cổng Mục tiêu | Cấu trúc Khung Giao diện (`DESIGN.md`) |
| --- | --- | --- |
| `AuthLayout` | `/login`, `/register`, `/unauthorized` | Thẻ trung tâm đặt trên nền `--bg-canvas` (`#F8FAFC`), logo chữ Smart Gym, tùy chọn điền nhanh tài khoản demo MSW khi `VITE_ENABLE_MSW=true` |
| `MemberShell` | `/member/*` | Thanh điều hướng bên tối (`#0F172A`, chiều rộng `248px` trên desktop) với chỉ báo trạng thái đang chọn màu Kinetic Emerald, thanh trên cố định (`60px`) hiển thị huy hiệu số lượt PT còn lại, chuông thông báo và `SimulationBanner` nếu MSW đang bật |
| `TrainerShell` | `/trainer/*` | Thanh điều hướng bên tối (`#0F172A`) tối ưu cho trạng thái ca làm việc trong ngày, huy hiệu đếm lịch chờ xác nhận, thanh trên cố định hiển thị tóm tắt nhanh tải công việc |
| `AdminShell` | `/admin/*` | Thanh điều hướng bên tối (`#0F172A`) chia thành 4 nhóm: *Vận hành*, *Tối ưu lịch*, *Sinh trắc & Điểm danh*, *Hệ thống*; thanh trên cố định có bộ chọn Chi nhánh, huy hiệu mật độ phòng gym trực tiếp và nút chuyển nhanh tới `/admin/optimization` |
| `KioskLayout` | `/kiosk` | Bề mặt tối toàn màn hình độ tương phản cao (`#0F172A`), không có thanh bên gây nhiễu, hiển thị trạng thái camera, thanh dự phòng cố định phía dưới (`Điểm danh bằng mã QR / Nhập mã hội viên`) |

---

## 2. Danh mục Đường dẫn Chính thức (Canonical Route Inventory)

### 2.1 Đường dẫn Công khai & Xác thực (Public & Authentication Routes)

| Đường dẫn | Tiêu đề Màn hình (Tiếng Việt) | Vai trò được phép | Khung Bố cục | API Endpoints chính | Mã Yêu cầu Chính |
| --- | --- | --- | --- | --- | --- |
| `/` | Điều hướng mặc định | Công khai / Tất cả | Chuyển hướng (Redirect) | `GET /auth/me` | `MEM-01`, `PT-01` |
| `/login` | Đăng nhập hệ thống | Công khai (Chưa đăng nhập) | `AuthLayout` | `POST /auth/login` | `MEM-01`, `PT-01` |
| `/register` | Đăng ký hội viên mới | Công khai (Chưa đăng nhập) | `AuthLayout` | `POST /auth/register` | `MEM-01` |
| `/unauthorized` | Không có quyền truy cập | Đã đăng nhập | `AuthLayout` | Không có | `ADM-20`, `TC-30` |

### 2.2 Cổng Hội viên — Member Portal (`/member/*`)

| Đường dẫn | Tiêu đề Màn hình (Tiếng Việt) | Vai trò được phép | Khung Bố cục | API Endpoints chính | Mã Yêu cầu Chính |
| --- | --- | --- | --- | --- | --- |
| `/member` | Tổng quan hội viên | `MEMBER` | `MemberShell` | `GET /dashboard/summary`, `GET /bookings`, `GET /subscriptions` | `MEM-10`, `MEM-17`, `MEM-19` |
| `/member/membership` | Gói tập & Hạn mức PT | `MEMBER` | `MemberShell` | `GET /membership-plans`, `GET/POST /subscriptions`, `POST /subscriptions/{id}/freeze`, `POST /subscriptions/{id}/renew` | `MEM-03`, `BR-M-01`..`10` |
| `/member/availability` | Thời gian rảnh & Mục tiêu | `MEMBER` | `MemberShell` | `GET/PUT /members/{id}/preferences`, `GET/PUT /members/{id}/availabilities`, `GET /trainers` | `MEM-05`, `MEM-06`, `MEM-07`, `HC-04`, `HC-19`, `HC-20` |
| `/member/scheduling` | Xếp lịch thông minh & Đặt lịch | `MEMBER` | `MemberShell` | `POST /scheduling/requests`, `GET /scheduling/requests`, `POST /bookings`, `GET /rooms`, `GET /trainers` | `MEM-08`, `MEM-09`, `MEM-10`, `UC-SCH-01` |
| `/member/schedule` | Lịch tập cá nhân & Đổi lịch | `MEMBER` | `MemberShell` | `GET /bookings`, `POST /bookings/{id}/confirm`, `POST /bookings/{id}/cancel`, `POST /bookings/{id}/reschedule` | `MEM-10`, `MEM-11`, `MEM-12`, `MEM-13`, `TC-15`, `TC-16`, `TC-39` |
| `/member/waitlist` | Danh sách chờ của tôi | `MEMBER` | `MemberShell` | `GET/POST /waitlist`, `DELETE /waitlist/{id}`, `POST /waitlist/{id}/accept` | `MEM-14`, `SYS-07`, `TC-08` |
| `/member/face-enrollment` | Đăng ký khuôn mặt & Quyền riêng tư | `MEMBER` | `MemberShell` | `GET/POST /biometrics/consents`, `POST /biometrics/consents/withdraw`, `GET/POST /biometrics/enrollments` | `MEM-04`, `MEM-21`, `UC-FACE-01`, `TC-29` |
| `/member/attendance` | Lịch sử ra/vào & Điểm danh buổi tập | `MEMBER` | `MemberShell` | `GET /attendance/gym`, `GET /attendance/sessions` | `MEM-15`, `MEM-16`, `MEM-17`, `MEM-18` |
| `/member/disputes` | Khiếu nại điểm danh | `MEMBER` | `MemberShell` | `GET/POST /attendance/disputes` | `MEM-20` |
| `/member/notifications` | Thông báo của tôi | `MEMBER` | `MemberShell` | `GET /notifications`, `POST /notifications/{id}/read` | `MEM-19`, `SYS-13` |
| `/member/profile` | Hồ sơ cá nhân | `MEMBER` | `MemberShell` | `GET/PATCH /members/{id}`, `POST /auth/logout` | `MEM-02` |

### 2.3 Cổng Huấn luyện viên — Trainer Portal (`/trainer/*`)

| Đường dẫn | Tiêu đề Màn hình (Tiếng Việt) | Vai trò được phép | Khung Bố cục | API Endpoints chính | Mã Yêu cầu Chính |
| --- | --- | --- | --- | --- | --- |
| `/trainer` | Tổng quan huấn luyện viên | `TRAINER` | `TrainerShell` | `GET /dashboard/summary`, `GET /bookings`, `GET /trainers/{id}/workload` | `PT-06`, `PT-16` |
| `/trainer/schedule` | Lịch phân công giảng dạy | `TRAINER` | `TrainerShell` | `GET /bookings`, `POST /bookings/{id}/reschedule`, `POST /bookings` (đăng ký lớp nhóm) | `PT-06`, `PT-09`, `PT-14`, `PT-15` |
| `/trainer/shifts` | Ca làm việc & Khung giờ bận | `TRAINER` | `TrainerShell` | `GET/PUT /trainers/{id}/shifts` | `PT-03`, `PT-04`, `BR-T-02`, `BR-T-09` |
| `/trainer/leaves` | Đăng ký nghỉ phép | `TRAINER` | `TrainerShell` | `GET/POST /trainers/{id}/leaves` | `PT-05`, `BR-T-05`, `TC-05` |
| `/trainer/members` | Hội viên phụ trách | `TRAINER` | `TrainerShell` | `GET /members?assignedTrainerId=...`, `GET /members/{id}` | `PT-10` |
| `/trainer/confirmations` | Xác nhận lịch đề xuất | `TRAINER` | `TrainerShell` | `GET /bookings?bookingStatus=PROPOSED`, `POST /bookings/{id}/confirm`, `POST /bookings/{id}/cancel` | `PT-07`, `PT-08`, `OD-03` |
| `/trainer/attendance` | Điểm danh & Hoàn thành buổi tập | `TRAINER` | `TrainerShell` | `GET /attendance/sessions`, `POST /attendance/sessions/{id}/check-in`, `POST /bookings/{id}/complete`, `POST /bookings/{id}/no-show` | `PT-12`, `PT-13`, `TC-25`, `TC-26` |
| `/trainer/progress` | Theo dõi tiến độ hội viên | `TRAINER` | `TrainerShell` | `GET /members?assignedTrainerId=...`, `GET /bookings?bookingStatus=COMPLETED` | `PT-11`, `PT-14` |
| `/trainer/incidents` | Báo cáo sự cố buổi tập | `TRAINER` | `TrainerShell` | `POST /attendance/disputes`, `GET /bookings` | `PT-17` |
| `/trainer/workload` | Thống kê tải công việc & Giờ nghỉ | `TRAINER` | `TrainerShell` | `GET /trainers/{id}/workload` | `PT-16`, `BR-T-03`, `BR-T-04`, `HC-11`, `HC-12` |
| `/trainer/profile` | Hồ sơ chuyên môn & Chứng chỉ | `TRAINER` | `TrainerShell` | `GET/PATCH /trainers/{id}` | `PT-02`, `BR-T-06` |

### 2.4 Cổng Quản trị Vận hành — Admin Operations Portal (`/admin/*`)

| Đường dẫn | Tiêu đề Màn hình (Tiếng Việt) | Vai trò được phép | Khung Bố cục | API Endpoints chính | Mã Yêu cầu Chính |
| --- | --- | --- | --- | --- | --- |
| `/admin` | Bảng điều khiển vận hành | `ADMIN` | `AdminShell` | `GET /dashboard/summary`, `GET /optimization/runs`, `GET /attendance/disputes` | `ADM-17`, `SYS-16`, `SYS-17` |
| `/admin/members` | Quản lý hội viên & Gói đăng ký | `ADMIN` | `AdminShell` | `GET /members`, `PATCH /members/{id}`, `GET/POST /subscriptions` | `ADM-01`, `ADM-04` |
| `/admin/trainers` | Quản lý huấn luyện viên & Nghỉ phép | `ADMIN` | `AdminShell` | `GET/POST /trainers`, `PATCH /trainers/{id}`, `GET /trainers/{id}/leaves`, `POST /trainers/{id}/leaves/{leaveId}/decision` | `ADM-02`, `ADM-13`, `TC-10` |
| `/admin/plans` | Quản lý gói tập & Chính sách lượt | `ADMIN` | `AdminShell` | `GET/POST /membership-plans`, `PATCH /membership-plans/{id}` | `ADM-03`, `BR-M-10` |
| `/admin/resources` | Quản lý phòng, thiết bị & Bảo trì | `ADMIN` | `AdminShell` | `GET/POST/PATCH /rooms`, `GET/POST/PATCH /equipment`, `GET/POST /resources/unavailability` | `ADM-05`, `ADM-06`, `ADM-07`, `TC-12` |
| `/admin/schedule` | Lịch toàn hệ thống (Multi-PT) | `ADMIN` | `AdminShell` | `GET /bookings`, `PATCH /bookings/{id}`, `POST /bookings` | `ADM-11`, `TC-11`, `TC-38` |
| `/admin/optimization` | Trung tâm tối ưu lịch (Scheduling Control Center) | `ADMIN` | `AdminShell` | `GET/POST /optimization/runs`, `GET /optimization/runs/{id}`, `GET /optimization/runs/{id}/proposals`, `POST /optimization/runs/{id}/publish`, `GET /waitlist` | `ADM-09`, `ADM-10`, `SYS-04`, `NFR-10`, `TC-08`, `TC-09`, `TC-17` |
| `/admin/algorithms` | Cấu hình trọng số & So sánh thuật toán | `ADMIN` | `AdminShell` | `POST /optimization/compare`, `GET/PUT /settings/scheduling` | `ADM-08`, `ADM-18` |
| `/admin/conflicts` | Xử lý xung đột & Tái xếp lịch động | `ADMIN` | `AdminShell` | `GET /bookings`, `GET /trainers/{id}/leaves`, `POST /bookings/{id}/reschedule`, `POST /optimization/runs` | `ADM-12`, `SYS-05`, `TC-10` |
| `/admin/biometrics` | Quản lý sinh trắc học & Camera | `ADMIN` | `AdminShell` | `GET /biometrics/enrollments`, `GET /biometrics/consents`, `GET/PUT /settings/scheduling` | `ADM-14`, `ADM-21`, `TC-29`, `TC-37` |
| `/admin/attendance` | Giám sát điểm danh & Ngoại lệ | `ADMIN` | `AdminShell` | `GET /attendance/gym`, `GET /attendance/sessions`, `POST /attendance/gym/check-out` | `ADM-15`, `SYS-12`, `TC-27` |
| `/admin/disputes` | Giải quyết khiếu nại điểm danh | `ADMIN` | `AdminShell` | `GET /attendance/disputes`, `POST /attendance/disputes/{id}/resolve` | `ADM-16` |
| `/admin/analytics` | Phân tích công suất & Hiệu suất | `ADMIN` | `AdminShell` | `GET /dashboard/summary`, `GET /optimization/runs`, `GET /attendance/gym` | `ADM-17`, `ADM-18`, `SYS-15`, `NFR-11` |
| `/admin/audit-logs` | Nhật ký kiểm toán hệ thống | `ADMIN` | `AdminShell` | `GET /audit-logs` | `ADM-19`, `NFR-06`, `SYS-19` |
| `/admin/settings` | Cấu hình hệ thống & Quyền | `ADMIN` | `AdminShell` | `GET/PUT /settings/scheduling` | `ADM-07`, `ADM-08`, `ADM-20`, `ADM-21` |

### 2.5 Kiosk Điểm danh Camera Chuyên dụng

| Đường dẫn | Tiêu đề Màn hình (Tiếng Việt) | Vai trò được phép | Khung Bố cục | API Endpoints chính | Mã Yêu cầu Chính |
| --- | --- | --- | --- | --- | --- |
| `/kiosk` | Cổng điểm danh khuôn mặt & QR | `ADMIN` (hoặc phiên thiết bị Kiosk đã xác thực) | `KioskLayout` | `POST /biometrics/verify`, `POST /attendance/gym/check-in`, `POST /attendance/gym/check-out`, `POST /attendance/sessions/{id}/check-in` | `MEM-15`, `MEM-16`, `SYS-08`..`11`, `TC-18`..`28` |

---

## 3. Quy tắc Bảo vệ Đường dẫn (Route Guard), Chuyển hướng & Deep-Link

1. **Truy cập chưa xác thực (`RequireAuth`):** Mọi yêu cầu tới `/member/*`, `/trainer/*`, `/admin/*` hoặc `/kiosk` khi chưa có phiên hợp lệ sẽ chuyển hướng về `/login?returnUrl=<encodedPath>`.
2. **Chuyển hướng trang gốc (`/`):**
   - Chưa đăng nhập → `/login`
   - `MEMBER` → `/member`
   - `TRAINER` → `/trainer`
   - `ADMIN` → `/admin`
3. **Đã đăng nhập nhưng truy cập `/login` hoặc `/register`:** Chuyển hướng ngay lập tức về trang chủ theo vai trò của người dùng.
4. **Sai vai trò (`RequireRole`):** Nếu một `MEMBER` đã đăng nhập điều hướng sang `/admin/optimization` hoặc `/trainer/schedule`, React Router hiển thị/chuyển hướng tới `/unauthorized` kèm thông báo tiếng Việt rõ ràng và một nút duy nhất quay về cổng chính được cấp quyền (`TC-30`).
5. **Xử lý tài khoản bị đình chỉ / đóng (`Suspended` / `Closed`):** Nếu `GET /auth/me` hoặc bất kỳ lời gọi API nào trả về `403 ACCOUNT_SUSPENDED`, phiên làm việc bị xóa hoặc hạn chế kèm màn hình thông báo trạng thái rõ ràng; các đường dẫn đặt lịch và điểm danh bị chặn (`BR-M-08`).
6. **Tác nhân `SYSTEM`:** **Không** có bất kỳ đường dẫn, thông tin đăng nhập hay giao diện UI nào (`[Original Spec: Ch. II]`).
7. **Bảo toàn Tham số Truy vấn URL (URL Query Parameters):** Các màn hình có bộ lọc (`/admin/schedule`, `/admin/audit-logs`, `/admin/members`, `/member/schedule`) lưu bộ lọc đang hoạt động (`weekStart`, `branchId`, `status`, `page`, `search`) trong URL search params để việc đánh dấu trang (bookmark) và điều hướng tiến/lùi của trình duyệt hoạt động nhất quán.
