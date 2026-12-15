# 24 — Ma trận Truy vết Yêu cầu Toàn diện

Ma trận này ánh xạ **từng mã yêu cầu gốc một cách đầy đủ** từ `docs/source/business-specification.md` (`OBJ-01..10`, `MEM-01..21`, `PT-01..17`, `ADM-01..21`, `SYS-01..19`, `HC-01..20`, `SC-01..08`, `NFR-01..13` — **tổng cộng 129 yêu cầu**) tới Quy tắc Nghiệp vụ, Ca sử dụng (Use Case), Endpoint API (`contracts/openapi.yaml`), Route Chuẩn, Tiêu chí Nghiệm thu (`docs/21-acceptance-criteria.md`), Ca kiểm thử (`TC-01..40`, `FE-01..16`) và Giai đoạn Triển khai Mục tiêu.

---

## 1. Mục tiêu Chiến lược (`OBJ-01`..`OBJ-10`)

| Mã yêu cầu | Quy tắc Nghiệp vụ | Ca sử dụng (Use Case) | Endpoint API | Màn hình / Route | Tiêu chí Nghiệm thu | Ca kiểm thử | Giai đoạn Mục tiêu |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `OBJ-01` Giảm xung đột lịch tập | `BR-T-01`, `HC-01`, `HC-02` | `UC-SCH-01`, `UC-BKG-01` | `POST /api/v1/bookings`, `POST /api/v1/optimization-runs` | `/member/schedule`, `/admin/conflicts` | `AC-08`, `AC-11` | `TC-01`, `TC-02`, `TC-38` | Ph 4, 5, 9, 10 |
| `OBJ-02` Tối ưu hiệu suất sử dụng PT | `BR-T-02..04`, `SC-04`, `SC-05` | `UC-SCH-01`, `UC-OPT-01` | `POST /api/v1/optimization-runs`, `GET /api/v1/analytics/kpis` | `/admin/optimization`, `/trainer/workload` | `AC-11`, `AC-13`, `AC-22` | `TC-06`, `TC-07` | Ph 5, 7, 10 |
| `OBJ-03` Tăng mức độ hài lòng sở thích hội viên | `SC-01`, `SC-02`, `SC-03`, `SC-06` | `UC-SCH-01` | `POST /api/v1/scheduling-requests`, `POST /api/v1/optimization-runs` | `/member/scheduling`, `/admin/optimization` | `AC-07`, `AC-11`, `AC-13` | `TC-08` | Ph 5, 10 |
| `OBJ-04` Ngăn ngừa quá tải phòng tập/PT | `BR-T-03`, `HC-08`, `HC-12`, `SC-07` | `UC-OPT-01`, `UC-ATT-01` | `GET /api/v1/analytics/occupancy`, `POST /api/v1/attendance/check-in` | `/admin/analytics`, `/kiosk` | `AC-06`, `AC-11`, `AC-22` | `TC-06`, `TC-13`, `TC-40` | Ph 5, 7, 9, 10 |
| `OBJ-05` Tự động hóa hủy & đổi lịch | `BR-M-06`, `HC-15`, `SC-08` | `UC-RES-01`, `UC-WTL-01` | `POST /api/v1/bookings/{id}/reschedule`, `POST /api/v1/optimization-runs/reschedule` | `/member/schedule`, `/admin/conflicts` | `AC-10`, `AC-15` | `TC-10`, `TC-11`, `TC-15`, `TC-16` | Ph 4, 5, 9, 10 |
| `OBJ-06` Điểm danh tự động bằng nhận diện khuôn mặt | `SYS-08..11` | `UC-FACE-01`, `UC-ATT-01` | `POST /api/v1/biometrics/enroll`, `POST /api/v1/attendance/check-in` | `/member/face-enrollment`, `/kiosk` | `AC-17`, `AC-18`, `AC-19` | `TC-18`, `TC-24`, `TC-25` | Ph 6, 9, 10 |
| `OBJ-07` Ngăn chặn gian lận điểm danh | `BR-M-08`, `SYS-09`, `SYS-10` | `UC-ATT-01` | `POST /api/v1/biometrics/verify`, `POST /api/v1/attendance/check-in` | `/kiosk`, `/admin/biometrics` | `AC-19`, `AC-20` | `TC-19`, `TC-20`, `TC-21`, `TC-28` | Ph 6, 9, 10 |
| `OBJ-08` Dự báo nhu cầu & mật độ phòng tập | `SC-07`, `SYS-15` | `UC-ML-01` | `GET /api/v1/analytics/forecasts` | `/admin/analytics` | `AC-22`, `AC-23` | `TC-36`, `TC-40` | Ph 7 (UI), Ph 11 |
| `OBJ-09` Đảm bảo công bằng xếp lịch & danh sách chờ | `SC-04`, `NFR-11` | `UC-OPT-01`, `UC-WTL-01` | `GET /api/v1/waitlist`, `GET /api/v1/analytics/kpis` | `/member/waitlist`, `/admin/analytics` | `AC-16`, `AC-22` | `TC-35` | Ph 5, 7, 9, 10 |
| `OBJ-10` Giảm khối lượng xếp lịch thủ công của Admin | `SYS-04..07` | `UC-OPT-01`, `UC-RES-01` | `POST /api/v1/optimization-runs`, `POST /api/v1/optimization-runs/{id}/publish` | `/admin/optimization`, `/admin/schedule` | `AC-11`, `AC-14`, `AC-22` | `TC-10`, `TC-17` | Ph 5, 9, 10 |

---

## 2. Yêu cầu Hội viên (`MEM-01`..`MEM-21`)

| Mã yêu cầu | Quy tắc Nghiệp vụ | Ca sử dụng (Use Case) | Endpoint API | Màn hình / Route | Tiêu chí Nghiệm thu | Ca kiểm thử | Giai đoạn Mục tiêu |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `MEM-01` Đăng ký & đăng nhập | `BR-M-08` | `UC-AUTH-01` | `POST /api/v1/auth/register`, `POST /api/v1/auth/login` | `/register`, `/login` | `AC-02` | `TC-30`, `FE-14` | Ph 2, 9 |
| `MEM-02` Quản lý hồ sơ cá nhân | `BR-M-08` | `UC-MEM-01` | `GET/PATCH /api/v1/members/me` | `/member/profile` | `AC-02`, `AC-03` | `FE-02` | Ph 2, 3, 9 |
| `MEM-03` Đăng ký & gia hạn gói tập | `BR-M-01..10` | `UC-MEM-02` | `GET /api/v1/plans`, `POST /api/v1/subscriptions`, `POST /api/v1/payments` | `/member/membership` | `AC-03`, `AC-04` | `TC-04`, `TC-32` | Ph 3, 9 |
| `MEM-04` Đăng ký khuôn mặt | Cổng đồng thuận `MEM-21` | `UC-FACE-01` | `POST /api/v1/biometrics/consent`, `POST /api/v1/biometrics/enroll` | `/member/face-enrollment` | `AC-17`, `AC-18` | `TC-20`, `TC-23`, `TC-37`, `FE-08..11` | Ph 6, 9, 10 |
| `MEM-05` Khai báo mục tiêu tập luyện | `HC-10`, `SC-03` | `UC-MEM-03` | `PUT /api/v1/members/me/preferences` | `/member/availability` | `AC-07` | `FE-02` | Ph 4, 9 |
| `MEM-06` Khai báo khung giờ rảnh | `HC-04`, `SC-01`, `HC-19` | `UC-MEM-03` | `PUT /api/v1/members/me/availability` | `/member/availability` | `AC-07` | `TC-33`, `FE-16` | Ph 4, 9 |
| `MEM-07` Chọn PT mong muốn | `SC-02`, `HC-20` | `UC-MEM-03` | `PUT /api/v1/members/me/preferences` | `/member/availability`, `/member/scheduling` | `AC-07` | `FE-02` | Ph 4, 9 |
| `MEM-08` Gửi yêu cầu xếp lịch tự động | `HC-01..20`, `SC-01..08` | `UC-SCH-01` | `POST /api/v1/scheduling-requests` | `/member/scheduling` | `AC-11`, `AC-12` | `TC-03..09`, `FE-12` | Ph 5, 9, 10 |
| `MEM-09` Đặt lịch thủ công | `BR-M-01..04`, `HC-01..14` | `UC-BKG-01` | `POST /api/v1/bookings` | `/member/schedule` | `AC-08` | `TC-01..04`, `TC-13`, `TC-14`, `FE-04` | Ph 4, 9 |
| `MEM-10` Xem lịch đề xuất | `NFR-10` | `UC-SCH-01` | `GET /api/v1/bookings?status=PROPOSED`, `GET /api/v1/scheduling-requests/{id}` | `/member/scheduling`, `/member/schedule` | `AC-11`, `AC-12` | `TC-08`, `FE-12` | Ph 5, 9 |
| `MEM-11` Xác nhận hoặc từ chối lịch đề xuất | `BR-M-04`, `SYS-14` | `UC-SCH-01` | `POST /api/v1/bookings/{id}/confirm`, `POST /api/v1/bookings/{id}/reject` | `/member/scheduling`, `/member/schedule` | `AC-09` | `TC-39`, `FE-03` | Ph 4, 5, 9 |
| `MEM-12` Yêu cầu đổi lịch | `HC-15`, `BR-M-01` | `UC-RES-01` | `POST /api/v1/bookings/{id}/reschedule` | `/member/schedule` | `AC-10` | `TC-16`, `TC-11` | Ph 4, 9 |
| `MEM-13` Hủy lịch tập | `BR-M-05`, `BR-M-06`, `BR-M-09` | `UC-BKG-02` | `POST /api/v1/bookings/{id}/cancel` | `/member/schedule` | `AC-04`, `AC-09` | `TC-15` | Ph 4, 9 |
| `MEM-14` Tham gia danh sách chờ | `HC-06`, `SYS-07` | `UC-WTL-01` | `POST /api/v1/waitlist`, `GET /api/v1/waitlist/me` | `/member/waitlist` | `AC-16` | `TC-08`, `TC-13`, `TC-35` | Ph 5, 9 |
| `MEM-15` Check-in bằng khuôn mặt (kèm dự phòng QR) | `SYS-08..11`, `BR-M-07..08` | `UC-ATT-01` | `POST /api/v1/attendance/check-in` | `/kiosk`, `/member/attendance` | `AC-19` | `TC-18..25` | Ph 6, 9, 10 |
| `MEM-16` Check-out | `SYS-11`, `SYS-12` | `UC-ATT-02` | `POST /api/v1/attendance/check-out` | `/kiosk`, `/member/attendance` | `AC-20` | `TC-27` | Ph 6, 9 |
| `MEM-17` Xem lịch sử tập luyện & điểm danh | `NFR-06` | `UC-ATT-03` | `GET /api/v1/attendance/me`, `GET /api/v1/bookings/me` | `/member/attendance`, `/member` | `AC-20` | `FE-01` | Ph 6, 9 |
| `MEM-18` Đánh giá / nhận xét PT | `SC-03`, Điểm phù hợp | `UC-MEM-04` | `POST /api/v1/trainers/{id}/reviews` | `/member/schedule`, `/member/attendance` | `AC-21` | `FE-02` | Ph 6, 9 |
| `MEM-19` Nhận thông báo | `SYS-13` | `UC-NOT-01` | `GET /api/v1/notifications`, `PATCH /api/v1/notifications/{id}/read` | `/member/notifications` | `AC-21` | `FE-01` | Ph 7, 9 |
| `MEM-20` Gửi khiếu nại điểm danh | `ADM-16`, `NFR-06` | `UC-DSP-01` | `POST /api/v1/attendance/disputes`, `GET /api/v1/attendance/disputes/me` | `/member/disputes` | `AC-20` | `TC-25`, `TC-26` | Ph 6, 9 |
| `MEM-21` Thu hồi đồng thuận sinh trắc học | `ADM-21`, Ch. XVIII | `UC-FACE-02` | `POST /api/v1/biometrics/consent/withdraw` | `/member/face-enrollment` | `AC-17` | `TC-29`, `FE-11` | Ph 6, 9 |

---

## 3. Yêu cầu Huấn luyện viên (`PT-01`..`PT-17`)

| Mã yêu cầu | Quy tắc Nghiệp vụ | Ca sử dụng (Use Case) | Endpoint API | Màn hình / Route | Tiêu chí Nghiệm thu | Ca kiểm thử | Giai đoạn Mục tiêu |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `PT-01` Đăng nhập PT | `BR-T-10` | `UC-AUTH-01` | `POST /api/v1/auth/login` | `/login`, `/trainer` | `AC-02` | `TC-30`, `FE-14` | Ph 2, 9 |
| `PT-02` Quản lý chuyên môn & chứng chỉ | `BR-T-06`, `HC-10` | `UC-PT-01` | `GET/PATCH /api/v1/trainers/me` | `/trainer/profile` | `AC-05` | `FE-02` | Ph 3, 9 |
| `PT-03` Khai báo ca làm việc | `BR-T-02`, `BR-T-09`, `HC-05` | `UC-PT-02` | `PUT /api/v1/trainers/me/shifts` | `/trainer/shifts` | `AC-05` | `TC-33` | Ph 3, 9 |
| `PT-04` Khai báo khung bận / nghỉ giữa ca | `BR-T-02`, `HC-05` | `UC-PT-02` | `POST /api/v1/trainers/me/unavailable-blocks` | `/trainer/shifts` | `AC-05` | `TC-02` | Ph 3, 9 |
| `PT-05` Gửi đơn xin nghỉ phép | `BR-T-05`, `HC-13` | `UC-PT-03` | `POST /api/v1/trainers/me/leaves` | `/trainer/leaves` | `AC-05`, `AC-15` | `TC-05`, `TC-10` | Ph 3, 5, 9 |
| `PT-06` Xem lịch được phân công | `BR-T-01` | `UC-PT-04` | `GET /api/v1/trainers/me/schedule` | `/trainer/schedule`, `/trainer` | `AC-08`, `AC-09` | `FE-16` | Ph 4, 9 |
| `PT-07` Xác nhận buổi đề xuất | `HC-02`, `OD-03` | `UC-SCH-01` | `POST /api/v1/bookings/{id}/trainer-confirm` | `/trainer/confirmations` | `AC-09` | `TC-39` | Ph 4, 5, 9 |
| `PT-08` Từ chối lịch đề xuất kèm lý do | `BR-T-08`, `NFR-06` | `UC-SCH-01` | `POST /api/v1/bookings/{id}/trainer-reject` | `/trainer/confirmations` | `AC-09` | `FE-02` | Ph 4, 5, 9 |
| `PT-09` Yêu cầu đổi lịch | `BR-T-08`, `HC-15` | `UC-RES-01` | `POST /api/v1/bookings/{id}/reschedule` | `/trainer/schedule` | `AC-10` | `TC-16`, `TC-11` | Ph 4, 9 |
| `PT-10` Xem hội viên phụ trách | RBAC mức đối tượng | `UC-PT-05` | `GET /api/v1/trainers/me/members` | `/trainer/members` | `AC-02`, `AC-21` | `TC-30` | Ph 3, 9 |
| `PT-11` Theo dõi tiến độ tập luyện hội viên | RBAC mức đối tượng | `UC-PT-05` | `GET/POST /api/v1/trainers/me/members/{id}/progress` | `/trainer/progress` | `AC-21` | `TC-30` | Ph 6, 9 |
| `PT-12` Xác nhận hoàn thành buổi tập | `BR-M-05`, `BR-M-09` | `UC-ATT-04` | `POST /api/v1/sessions/{id}/start`, `POST /api/v1/sessions/{id}/complete` | `/trainer/attendance` | `AC-04`, `AC-09`, `AC-20` | `TC-25` | Ph 6, 9 |
| `PT-13` Báo vắng mặt hội viên/buổi tập | `BR-M-05`, `OD-09` | `UC-ATT-04` | `POST /api/v1/sessions/{id}/no-show` | `/trainer/attendance` | `AC-20` | `TC-26` | Ph 6, 9 |
| `PT-14` Đề xuất buổi tập tiếp theo | `HC-01..14` | `UC-BKG-01` | `POST /api/v1/bookings/proposals` | `/trainer/members`, `/trainer/schedule` | `AC-21` | `TC-02` | Ph 4, 9 |
| `PT-15` Đăng ký giảng dạy lớp nhóm | `BR-T-06`, `HC-10` | `UC-PT-06` | `POST /api/v1/group-classes/{id}/assign-trainer` | `/trainer/schedule` | `AC-21` | `TC-05`, `TC-06` | Ph 4, 9 |
| `PT-16` Xem thống kê khối lượng công việc | `BR-T-03`, `SC-04` | `UC-PT-07` | `GET /api/v1/trainers/me/workload` | `/trainer/workload` | `AC-05`, `AC-21` | `TC-06` | Ph 7, 9 |
| `PT-17` Báo cáo sự cố vận hành | `NFR-06` | `UC-INC-01` | `POST /api/v1/incidents` | `/trainer/incidents` | `AC-21` | `TC-26` | Ph 6, 9 |

---

## 4. Yêu cầu Quản trị viên (`ADM-01`..`ADM-21`)

| Mã yêu cầu | Quy tắc Nghiệp vụ | Ca sử dụng (Use Case) | Endpoint API | Màn hình / Route | Tiêu chí Nghiệm thu | Ca kiểm thử | Giai đoạn Mục tiêu |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `ADM-01` Quản lý hội viên | `BR-M-07`, `BR-M-08` | `UC-ADM-01` | `GET/POST/PATCH /api/v1/admin/members` | `/admin/members` | `AC-03` | `TC-21`, `TC-30` | Ph 3, 9 |
| `ADM-02` Quản lý huấn luyện viên | `BR-T-06`, `BR-T-10` | `UC-ADM-02` | `GET/POST/PATCH /api/v1/admin/trainers` | `/admin/trainers` | `AC-05` | `TC-05`, `TC-06` | Ph 3, 9 |
| `ADM-03` Quản lý gói tập | `BR-M-02`, `BR-M-10` | `UC-ADM-03` | `GET/POST/PATCH /api/v1/plans` | `/admin/plans` | `AC-03` | `TC-04` | Ph 3, 9 |
| `ADM-04` Quản lý thanh toán & sổ cái buổi PT | `BR-M-09`, `BR-M-10` | `UC-ADM-04` | `GET /api/v1/admin/payments`, `GET /api/v1/admin/credit-transactions` | `/admin/plans`, `/admin/members` | `AC-03`, `AC-04` | `TC-32`, `TC-15` | Ph 3, 9 |
| `ADM-05` Quản lý phòng tập & lịch bảo trì | `HC-08`, `HC-14` | `UC-ADM-05` | `GET/POST/PATCH /api/v1/rooms`, `POST /api/v1/rooms/{id}/unavailability` | `/admin/resources` | `AC-06` | `TC-12`, `TC-13` | Ph 3, 9 |
| `ADM-06` Quản lý thiết bị | `HC-09` | `UC-ADM-05` | `GET/POST/PATCH /api/v1/equipment` | `/admin/resources` | `AC-06` | `TC-12` | Ph 3, 9 |
| `ADM-07` Cấu hình giờ mở cửa chi nhánh | `HC-03`, `NFR-08` | `UC-ADM-06` | `GET/PUT /api/v1/branches/{id}/opening-hours` | `/admin/settings`, `/admin/resources` | `AC-06` | `TC-33`, `TC-34` | Ph 3, 7, 9 |
| `ADM-08` Cấu hình quy tắc & trọng số xếp lịch | `SC-01..08`, `OD-04`, `OD-05` | `UC-ADM-07` | `GET/PUT /api/v1/settings/scheduling` | `/admin/algorithms`, `/admin/settings` | `AC-13` | `TC-06`, `TC-07` | Ph 5, 7, 9 |
| `ADM-09` Kích hoạt đợt chạy tối ưu hóa | `SYS-04`, `NFR-03`, `NFR-04` | `UC-OPT-01` | `POST /api/v1/optimization-runs`, `GET /api/v1/optimization-runs/{id}` | `/admin/optimization` | `AC-11`, `AC-12` | `TC-08`, `TC-09`, `FE-12` | Ph 5, 9, 10 |
| `ADM-10` Rà soát & duyệt/công bố lịch | `HC-01..20`, `NFR-07` | `UC-OPT-01` | `POST /api/v1/optimization-runs/{id}/publish` | `/admin/optimization` | `AC-14` | `TC-17` | Ph 5, 9 |
| `ADM-11` Điều chỉnh lịch thủ công | `HC-01..20`, `HC-15`, `NFR-05` | `UC-ADM-08` | `PATCH /api/v1/admin/sessions/{id}` | `/admin/schedule` | `AC-14` | `TC-11`, `TC-38` | Ph 4, 5, 9 |
| `ADM-12` Xử lý xung đột & sự cố | `SYS-05`, `HC-15` | `UC-RES-01` | `GET /api/v1/admin/conflicts`, `POST /api/v1/admin/conflicts/{id}/resolve` | `/admin/conflicts` | `AC-14`, `AC-15` | `TC-10`, `TC-11`, `TC-12` | Ph 5, 9 |
| `ADM-13` Duyệt/từ chối nghỉ phép PT (kèm mức ảnh hưởng) | `BR-T-05`, `BR-T-09` | `UC-PT-03` | `GET /api/v1/admin/leaves/{id}/impact`, `POST /api/v1/admin/leaves/{id}/decision` | `/admin/trainers`, `/admin/conflicts` | `AC-05`, `AC-15` | `TC-05`, `TC-10` | Ph 3, 5, 9 |
| `ADM-14` Quản lý thiết bị camera/kiosk | Xác thực thiết bị Ch. XVIII | `UC-ADM-09` | `GET/POST/PATCH /api/v1/admin/cameras` | `/admin/biometrics` | `AC-18` | `TC-24` | Ph 6, 9 |
| `ADM-15` Xử lý ngoại lệ điểm danh | `SYS-12` | `UC-ATT-05` | `GET /api/v1/admin/attendance/exceptions`, `POST /api/v1/admin/attendance/{id}/reconcile` | `/admin/attendance` | `AC-20` | `TC-26`, `TC-27` | Ph 6, 9 |
| `ADM-16` Giải quyết khiếu nại điểm danh | `MEM-20`, `NFR-06` | `UC-DSP-01` | `GET /api/v1/admin/disputes`, `POST /api/v1/admin/disputes/{id}/resolve` | `/admin/disputes` | `AC-20` | `TC-25`, `TC-26` | Ph 6, 9 |
| `ADM-17` Giám sát sức chứa & KPI | `SYS-16`, `SYS-17` | `UC-RPT-01` | `GET /api/v1/analytics/kpis`, `GET /api/v1/analytics/occupancy` | `/admin`, `/admin/analytics` | `AC-22` | `TC-40` | Ph 7, 9 |
| `ADM-18` So sánh hiệu năng thuật toán | Chỉ số Ch. XX | `UC-OPT-02` | `GET /api/v1/optimization-runs/compare` | `/admin/algorithms` | `AC-13` | `FE-15`, Bench Ph 10 | Ph 5, 10 |
| `ADM-19` Tra cứu nhật ký kiểm toán bất biến | `NFR-06`, `SYS-19` | `UC-AUD-01` | `GET /api/v1/admin/audit-logs` | `/admin/audit-logs` | `AC-22` | `TC-30` | Ph 7, 9 |
| `ADM-20` Quản lý vai trò & quyền hạn | RBAC Ch. XVIII | `UC-ADM-10` | `GET/PATCH /api/v1/admin/roles` | `/admin/settings` | `AC-02` | `TC-30` | Ph 2, 7, 9 |
| `ADM-21` Quản lý chính sách sinh trắc học & lưu trữ | `MEM-21`, `OD-08` | `UC-ADM-11` | `GET/PUT /api/v1/admin/biometrics/policy` | `/admin/biometrics`, `/admin/settings` | `AC-17`, `AC-18` | `TC-29`, `TC-37` | Ph 6, 7, 9 |

---

## 5. Yêu cầu Tự động hóa Hệ thống (`SYS-01`..`SYS-19`)

| Mã yêu cầu | Quy tắc Nghiệp vụ | Ca sử dụng (Use Case) | Endpoint API / Worker | Màn hình / Route | Tiêu chí Nghiệm thu | Ca kiểm thử | Giai đoạn Mục tiêu |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `SYS-01` Kiểm tra quyền lợi gói tập | `BR-M-01..08`, `HC-06` | `UC-BKG-01`, `UC-ATT-01` | Guard nội bộ NestJS + `POST /api/v1/bookings` | `/member/schedule`, `/kiosk` | `AC-03`, `AC-19` | `TC-04`, `TC-21` | Ph 4, 6, 9 |
| `SYS-02` Phát hiện xung đột tài nguyên/thời gian | `HC-01..05`, `HC-08..14` | `UC-BKG-01`, `UC-SCH-01` | Bộ kiểm tra nội bộ + `POST /api/v1/bookings` | `/member/schedule`, `/admin/conflicts` | `AC-08`, `AC-14` | `TC-01`, `TC-02`, `TC-38` | Ph 4, 9 |
| `SYS-03` Tính Điểm Phù hợp (Matching Score) | Công thức Ch. VI (`0.35..0.10`) | `UC-SCH-01` | `POST /api/v1/optimization-runs` | `/member/scheduling`, `/admin/optimization` | `AC-11` | `FE-12` | Ph 5, 10 |
| `SYS-04` Sinh lịch tối ưu (CP-SAT) | `HC-01..20`, `SC-01..08` | `UC-OPT-01` | BullMQ → Python `scheduling-solver` | `/admin/optimization` | `AC-11`, `AC-12` | `TC-05..09`, `TC-33`, `TC-34` | Ph 5 (UI), Ph 10 |
| `SYS-05` Tái tối ưu cục bộ động | Chi phí `C` Ch. IX, `HC-15` | `UC-RES-01` | BullMQ → Python `scheduling-solver` | `/admin/conflicts`, `/admin/optimization` | `AC-15` | `TC-10`, `TC-11`, `TC-12` | Ph 5 (UI), Ph 10 |
| `SYS-06` Phân bổ phòng & thiết bị đặt trước | `HC-08`, `HC-09`, `HC-14` | `UC-OPT-01`, `UC-BKG-01` | `POST /api/v1/bookings`, `POST /api/v1/optimization-runs` | `/admin/resources`, `/admin/schedule` | `AC-06` | `TC-12`, `TC-13`, `TC-14` | Ph 4, 5, 9, 10 |
| `SYS-07` Xử lý hàng đợi ưu tiên danh sách chờ | Công thức Ch. X `w1W+w2E+w3F+w4P` | `UC-WTL-01` | Worker waitlist BullMQ + `GET /api/v1/waitlist` | `/member/waitlist`, `/admin/optimization` | `AC-16` | `TC-08`, `TC-35` | Ph 5, 9 |
| `SYS-08` Suy luận nhận diện khuôn mặt | MVP 1:1 Ch. XI | `UC-FACE-01`, `UC-ATT-01` | NestJS → Python `face-recognition` | `/member/face-enrollment`, `/kiosk` | `AC-18`, `AC-19` | `TC-18`, `TC-19`, `TC-23`, `TC-28`, `TC-37` | Ph 6 (UI), Ph 10 |
| `SYS-09` Xác minh chống giả mạo (Liveness) | Ch. XI, XVIII | `UC-FACE-01`, `UC-ATT-01` | NestJS → Python `face-recognition` | `/member/face-enrollment`, `/kiosk` | `AC-18`, `AC-19` | `TC-20` | Ph 6 (UI), Ph 10 |
| `SYS-10` Tách biệt cấp quyền vào phòng tập | `BR-M-07..08`, Ch. XII | `UC-ATT-01` | `POST /api/v1/attendance/check-in` | `/kiosk` | `AC-19` | `TC-21` | Ph 6, 9 |
| `SYS-11` Ghi nhận điểm danh phòng tập & buổi tập | Tách 4 tầng Ch. XII | `UC-ATT-01`, `UC-ATT-02` | `POST /api/v1/attendance/check-in`, `/check-out` | `/kiosk`, `/member/attendance`, `/trainer/attendance` | `AC-19`, `AC-20` | `TC-22`, `TC-25`, `TC-26` | Ph 6, 9 |
| `SYS-12` Phát hiện bất thường điểm danh | Ch. XII | `UC-ATT-05` | Worker bất thường cuối ngày BullMQ | `/admin/attendance` | `AC-20` | `TC-22`, `TC-27` | Ph 6, 9 |
| `SYS-13` Gửi thông báo (mẫu Outbox) | Outbox Ch. XVII | `UC-NOT-01` | Worker thông báo BullMQ + `GET /api/v1/notifications` | `/member/notifications` | `AC-21` | `TC-31` | Ph 7, 9 |
| `SYS-14` Hết hạn giữ chỗ chưa xác nhận | Ch. VIII, X | `UC-SCH-01`, `UC-WTL-01` | Worker hết hạn TTL BullMQ | `/member/scheduling`, `/member/waitlist` | `AC-09`, `AC-16` | `TC-39` | Ph 4, 5, 9 |
| `SYS-15` Dự báo mật độ & vắng mặt (ML) | Chỉ tư vấn Ch. XV | `UC-ML-01` | Python `ml-forecasting` + `GET /api/v1/analytics/forecasts` | `/admin/analytics` | `AC-23` | `TC-36`, `TC-40` | Ph 7 (UI), Ph 11 |
| `SYS-16` Phát hiện cảnh báo quá tải phòng tập/PT | `HC-08`, `HC-12` | `UC-RPT-01` | `GET /api/v1/analytics/occupancy` | `/admin`, `/admin/analytics` | `AC-22` | `TC-40` | Ph 7, 9 |
| `SYS-17` Tính toán KPI vận hành & bộ giải | Công thức Ch. XX | `UC-RPT-01` | `GET /api/v1/analytics/kpis` | `/admin`, `/admin/analytics`, `/admin/algorithms` | `AC-22` | Ph 7, 10 | Ph 7, 9, 10 |
| `SYS-18` Chính sách đồng bộ ngoại tuyến/mất mạng | `OD-12` | `UC-ATT-01` | Dự phòng Kiosk + Worker đối soát | `/kiosk`, `/admin/attendance` | `AC-19` | `TC-24` | Ph 6 (UI), Ph 9 |
| `SYS-19` Ghi nối tiếp nhật ký kiểm toán bất biến | `NFR-06`, Ch. XVIII | `UC-AUD-01` | Audit interceptor NestJS + `GET /api/v1/admin/audit-logs` | `/admin/audit-logs` | `AC-22` | `TC-30` | Ph 7, 9 |

---

## 6. Ràng buộc Cứng (`HC-01`..`HC-20`) & Ràng buộc Mềm (`SC-01`..`SC-08`)

| Mã yêu cầu | Quy tắc Nghiệp vụ | Ca sử dụng (Use Case) | Endpoint API | Màn hình / Route | Tiêu chí Nghiệm thu | Ca kiểm thử | Giai đoạn Mục tiêu |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `HC-01` Không xếp trùng lịch hội viên | `SYS-02` | `UC-BKG-01`, `UC-OPT-01` | `POST /api/v1/bookings`, `/optimization-runs` | `/member/schedule`, `/admin/optimization` | `AC-08`, `AC-11` | `TC-02`, `TC-38` | Ph 4, 5, 9, 10 |
| `HC-02` Không xếp trùng lịch PT | `BR-T-01` | `UC-BKG-01`, `UC-OPT-01` | `POST /api/v1/bookings`, `/optimization-runs` | `/trainer/schedule`, `/admin/optimization` | `AC-08`, `AC-11` | `TC-01`, `TC-02`, `TC-38` | Ph 4, 5, 9, 10 |
| `HC-03` Trong giờ mở cửa chi nhánh | `ADM-07` | `UC-BKG-01`, `UC-OPT-01` | `GET /api/v1/branches/{id}/opening-hours` | `/admin/resources`, `/member/schedule` | `AC-06`, `AC-11` | `TC-33` | Ph 3, 4, 9, 10 |
| `HC-04` Trong khung giờ rảnh hội viên | `MEM-06` | `UC-SCH-01`, `UC-OPT-01` | `PUT /api/v1/members/me/availability` | `/member/availability`, `/member/scheduling` | `AC-07`, `AC-11` | `TC-08` | Ph 4, 5, 9, 10 |
| `HC-05` Trong ca làm việc của PT | `BR-T-02`, `PT-03`, `PT-04` | `UC-PT-02`, `UC-OPT-01` | `PUT /api/v1/trainers/me/shifts` | `/trainer/shifts`, `/admin/optimization` | `AC-05`, `AC-11` | `TC-05`, `TC-33` | Ph 3, 5, 9, 10 |
| `HC-06` Gói tập hợp lệ xuyên suốt cả buổi | `BR-M-01`, `BR-M-02`, `BR-M-07..08` | `UC-BKG-01`, `UC-OPT-01` | `POST /api/v1/bookings`, `/scheduling-requests` | `/member/membership`, `/member/schedule` | `AC-03`, `AC-11` | `TC-04` | Ph 3, 4, 9, 10 |
| `HC-07` Trong số buổi PT khả dụng | `BR-M-03`, `BR-M-04` | `UC-BKG-01`, `UC-OPT-01` | `POST /api/v1/bookings`, `/scheduling-requests` | `/member/membership`, `/member/scheduling` | `AC-04`, `AC-11` | `TC-03` | Ph 3, 4, 9, 10 |
| `HC-08` Trong sức chứa phòng/lớp/phòng tập | `ADM-05`, Ch. XIV | `UC-BKG-01`, `UC-ATT-01` | `POST /api/v1/bookings`, `/attendance/check-in` | `/admin/resources`, `/kiosk` | `AC-06`, `AC-08` | `TC-13`, `TC-14`, `TC-40` | Ph 3, 4, 9, 10 |
| `HC-09` Trong số lượng thiết bị đặt trước | `ADM-06`, Ch. XIV | `UC-OPT-01`, `UC-BKG-01` | `GET /api/v1/equipment`, `/optimization-runs` | `/admin/resources`, `/admin/optimization` | `AC-06`, `AC-11` | `TC-12` | Ph 3, 5, 9, 10 |
| `HC-10` Đúng chuyên môn & chứng chỉ còn hạn của PT | `BR-T-06`, `PT-02` | `UC-OPT-01`, `UC-BKG-01` | `GET /api/v1/trainers`, `/optimization-runs` | `/admin/trainers`, `/trainer/profile` | `AC-05`, `AC-11` | `TC-08` | Ph 3, 5, 9, 10 |
| `HC-11` Khoảng nghỉ tối thiểu giữa các buổi của PT | `BR-T-04`, `OD-04` | `UC-OPT-01`, `UC-BKG-01` | `POST /api/v1/optimization-runs` | `/admin/algorithms`, `/trainer/schedule` | `AC-05`, `AC-11` | `TC-07` | Ph 5, 9, 10 |
| `HC-12` Trần giờ dạy ngày/tuần & buổi liên tiếp của PT | `BR-T-03`, `OD-04` | `UC-OPT-01` | `POST /api/v1/optimization-runs` | `/trainer/workload`, `/admin/algorithms` | `AC-05`, `AC-11` | `TC-06` | Ph 5, 7, 9, 10 |
| `HC-13` Không xếp lịch khi PT nghỉ phép | `BR-T-05`, `BR-T-10` | `UC-PT-03`, `UC-OPT-01` | `POST /api/v1/trainers/me/leaves`, `/optimization-runs` | `/trainer/leaves`, `/admin/conflicts` | `AC-05`, `AC-15` | `TC-05`, `TC-10` | Ph 3, 5, 9, 10 |
| `HC-14` Không xếp lịch ở phòng đang bảo trì | `ADM-05` | `UC-ADM-05`, `UC-OPT-01` | `POST /api/v1/rooms/{id}/unavailability` | `/admin/resources`, `/admin/conflicts` | `AC-06`, `AC-15` | `TC-12` | Ph 3, 5, 9, 10 |
| `HC-15` Tuyệt đối không tự sửa buổi đã khóa | Khung khóa Ch. IX | `UC-RES-01` | `POST /api/v1/optimization-runs/reschedule` | `/admin/schedule`, `/admin/conflicts` | `AC-14`, `AC-15` | `TC-11` | Ph 5, 9, 10 |
| `HC-16` Thời gian di chuyển liên chi nhánh | `BR-T-07`, `OD-06` | `UC-OPT-01` | `POST /api/v1/optimization-runs` | `/admin/settings`, `/admin/optimization` | `AC-11` | `TC-34` | Ph 9, 10, 11 |
| `HC-17` Không xếp lịch trong quá khứ | `SYS-02` | `UC-BKG-01`, `UC-OPT-01` | `POST /api/v1/bookings`, `/optimization-runs` | `/member/schedule`, `/member/scheduling` | `AC-08`, `AC-11` | `FE-02` | Ph 4, 9, 10 |
| `HC-18` Thời lượng buổi tập tối thiểu | Ch. VI | `UC-BKG-01`, `UC-OPT-01` | `POST /api/v1/bookings`, `/scheduling-requests` | `/member/scheduling`, `/admin/settings` | `AC-11` | `FE-02` | Ph 4, 5, 9, 10 |
| `HC-19` Khoảng nghỉ hồi phục của hội viên | `MEM-06` | `UC-SCH-01`, `UC-OPT-01` | `POST /api/v1/scheduling-requests` | `/member/availability`, `/member/scheduling` | `AC-07`, `AC-11` | `TC-08` | Ph 5, 9, 10 |
| `HC-20` Không tự đổi PT khi chưa được đồng ý | `MEM-07`, Ch. IX | `UC-SCH-01`, `UC-RES-01` | `POST /api/v1/scheduling-requests`, `/reschedule` | `/member/scheduling`, `/admin/conflicts` | `AC-07`, `AC-15` | `TC-10` | Ph 5, 9, 10 |
| `SC-01` Khớp khung giờ ưu tiên (`25`) | `OD-05` | `UC-OPT-01` | `PUT /api/v1/settings/scheduling` | `/admin/algorithms`, `/member/scheduling` | `AC-13` | Bench Ph 10 | Ph 5, 10 |
| `SC-02` Khớp PT mong muốn (`20`) | `OD-05` | `UC-OPT-01` | `PUT /api/v1/settings/scheduling` | `/admin/algorithms`, `/member/scheduling` | `AC-13` | Bench Ph 10 | Ph 5, 10 |
| `SC-03` Khớp chuyên môn nâng cao (`20`) | `OD-05` | `UC-OPT-01` | `PUT /api/v1/settings/scheduling` | `/admin/algorithms`, `/admin/optimization` | `AC-13` | Bench Ph 10 | Ph 5, 10 |
| `SC-04` Cân bằng tải công việc PT (`10`) | `OD-05`, `OBJ-09` | `UC-OPT-01` | `PUT /api/v1/settings/scheduling` | `/admin/algorithms`, `/trainer/workload` | `AC-13`, `AC-22` | Bench Ph 10 | Ph 5, 7, 10 |
| `SC-05` Giảm khoảng trống chờ của PT (`5`) | `OD-05`, `OBJ-02` | `UC-OPT-01` | `PUT /api/v1/settings/scheduling` | `/admin/algorithms`, `/admin/optimization` | `AC-13` | Bench Ph 10 | Ph 5, 10 |
| `SC-06` Phân bổ buổi tập đều trong tuần (`5`) | `OD-05` | `UC-OPT-01` | `PUT /api/v1/settings/scheduling` | `/admin/algorithms`, `/member/scheduling` | `AC-13` | Bench Ph 10 | Ph 5, 10 |
| `SC-07` Tránh quá tải giờ cao điểm (`5`) | `OD-05`, `SYS-15` | `UC-OPT-01` | `PUT /api/v1/settings/scheduling` | `/admin/algorithms`, `/admin/analytics` | `AC-13`, `AC-23` | `TC-40` | Ph 5, 10, 11 |
| `SC-08` Giảm thiểu xáo trộn khi đổi lịch (`10`) | `OD-05`, `OD-07` | `UC-RES-01` | `POST /api/v1/optimization-runs/reschedule` | `/admin/algorithms`, `/admin/conflicts` | `AC-13`, `AC-15` | `TC-10` | Ph 5, 10 |

---

## 7. Yêu cầu Phi chức năng (`NFR-01`..`NFR-13`)

| Mã yêu cầu | Quy tắc Nghiệp vụ / Mục tiêu | Ca sử dụng (Use Case) | Phạm vi API / Hệ thống | Màn hình / Route | Tiêu chí Nghiệm thu | Ca kiểm thử | Giai đoạn Mục tiêu |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `NFR-01` Độ trễ API (`P95 < 500ms`) | Mục tiêu hiệu năng | Tất cả REST API | `/api/v1/*` | Tất cả route | `AC-01`, `AC-22` | Tải k6 Ph 9 | Ph 9 |
| `NFR-02` Độ trễ nhận diện (`P95 < 2s`) | Mục tiêu hiệu năng | `UC-ATT-01` | `POST /api/v1/biometrics/verify` | `/kiosk` | `AC-19` | Bench CV Ph 10 | Ph 10 |
| `NFR-03` Tối ưu hóa lịch tuần (`< 60s`) | Quy mô: 500 hội viên, 1.500 yêu cầu | `UC-OPT-01` | `POST /api/v1/optimization-runs` | `/admin/optimization` | `AC-13` | `TC-09`, Bench Ph 10 | Ph 10 |
| `NFR-04` Đổi lịch cục bộ (`< 10s`) | Phạm vi cục bộ | `UC-RES-01` | `POST /api/v1/optimization-runs/reschedule` | `/admin/conflicts` | `AC-13`, `AC-15` | `TC-09`, `TC-10` | Ph 10 |
| `NFR-05` Vi phạm ràng buộc cứng (`= 0`) | Bất biến tuyệt đối | Toàn bộ luồng đặt lịch/bộ giải | NestJS + CP-SAT | `/admin/optimization`, `/admin/schedule` | `AC-11`, `AC-14` | `TC-01..14`, `TC-38` | Ph 9, 10 |
| `NFR-06` Khả năng kiểm toán đầy đủ | `audit_logs` bất biến | Mọi thay đổi trọng yếu | `GET /api/v1/admin/audit-logs` | `/admin/audit-logs` | `AC-02`, `AC-09`, `AC-22` | `TC-30`, `TC-29` | Ph 7, 9 |
| `NFR-07` Đồng thời & nhất quán dữ liệu | ACID, GIST, idempotency | Đặt lịch, thanh toán, check-in | NestJS + PostgreSQL | Tất cả màn hình ghi dữ liệu | `AC-04`, `AC-08`, `AC-14` | `TC-01`, `TC-14..17`, `TC-22`, `TC-31`, `TC-32`, `TC-39` | Ph 9 |
| `NFR-08` Khả năng mở rộng đa chi nhánh | Phân vùng theo `branchId`, `OD-06` | Mọi thực thể nghiệp vụ | Tất cả `/api/v1/*` | `/admin/settings`, `/admin/resources` | `AC-06` | `TC-34` | Ph 3, 9, 11 |
| `NFR-09` Sao lưu & phục hồi sau sự cố | PG WAL + rollback | Mọi giao dịch | PostgreSQL + Docker | Không áp dụng (Vận hành) | `AC-04` | `TC-31` | Ph 9 |
| `NFR-10` Khả năng giải thích kết quả xếp lịch | `reasonCodes` có cấu trúc | `UC-SCH-01`, `UC-OPT-01` | `GET /api/v1/optimization-runs/{id}` | `/member/scheduling`, `/admin/optimization` | `AC-12` | `TC-08`, `FE-12` | Ph 5, 9, 10 |
| `NFR-11` Theo dõi tính công bằng | Thống kê tỷ lệ đáp ứng & tải công việc | `UC-OPT-01`, `UC-WTL-01` | `GET /api/v1/analytics/kpis` | `/admin/analytics`, `/member/waitlist` | `AC-16`, `AC-22` | `TC-35` | Ph 5, 7, 10 |
| `NFR-12` Khả năng sử dụng web responsive | `375px..1440px`, WCAG 2.2 AA | Mọi hành trình người dùng | Frontend SPA | Toàn bộ 37 route | `AC-01`, `AC-24` | `FE-05`, `FE-06`, `FE-07` | Ph 1–8 |
| `NFR-13` Tính mô-đun dễ bảo trì | Feature module + NestJS monolith | Toàn bộ kho mã | Frontend + NestJS + Python | Tất cả route | `AC-01` | CI lint/typecheck | Ph 1–11 |
