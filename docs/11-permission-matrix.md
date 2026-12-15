# 11 — Ma trận Phân quyền RBAC & Quyền Sở hữu Cấp Tài nguyên

**Trạng thái tài liệu:** Đặc tả Bảo mật & Kiểm soát Truy cập Chính thức  
**Tài liệu liên quan:** [09-api-contract.md](09-api-contract.md) · [10-route-map.md](10-route-map.md) · [business-specification.md](source/business-specification.md) (Chương II, XVIII, XXI `TC-30`)

---

## 1. Mô hình Tác nhân (Actor Model) & Ranh giới Truy cập

| Tác nhân | Truy cập Đăng nhập / Giao diện | Cơ chế Xác thực | Tóm tắt Phạm vi Quyền hạn |
| --- | --- | --- | --- |
| `MEMBER` | Cổng Hội viên (`/member/*`) | JWT Bearer (`role = MEMBER`) | Nghiêm ngặt **quyền tự sở hữu** (`memberId === auth.memberId`). Được đọc danh mục công khai (gói tập đang mở, HLV đang hoạt động, phòng tập). |
| `TRAINER` | Cổng Huấn luyện viên (`/trainer/*`) | JWT Bearer (`role = TRAINER`) | Nghiêm ngặt **bản thân + phạm vi được phân công** (`trainerId === auth.trainerId` hoặc hội viên/buổi tập được giao cho mình). Không được xóa lịch đã xác nhận (`BR-T-08`) hoặc ghi đè khóa phiên (`HC-15`). |
| `ADMIN` | Cổng Quản trị (`/admin/*`) & Kiosk (`/kiosk`) | JWT Bearer (`role = ADMIN`) | Quyền điều hành chi nhánh/hệ thống đối với tài nguyên, lịch tập, tối ưu hóa, phê duyệt nghỉ phép, khiếu nại, nhật ký kiểm toán và siêu dữ liệu chính sách sinh trắc học (nhưng **không bao giờ** nhận vector đặc trưng khuôn mặt thô). |
| `SYSTEM` | **Không có tài khoản đăng nhập, không có giao diện quản trị, không có JWT công khai** | Ngữ cảnh worker nội bộ NestJS BullMQ / service | Thực thi các luồng nền tự động: hết hạn giữ chỗ (`SYS-14`), điều phối solver (`SYS-04`), tái tối ưu động (`SYS-05`), đôn danh sách chờ (`SYS-07`), gửi thông báo (`SYS-13`), tổng hợp KPI (`SYS-17`) và ghi nhật ký kiểm toán (`SYS-19`). |
| `KIOSK_DEVICE` | Giao diện Kiosk (`/kiosk`) | `X-Kiosk-Device-Key` (+ phiên thiết lập của Admin) | Giới hạn độc quyền cho xác thực khuôn mặt 1:1 (`POST /biometrics/verify`), check-in/check-out phòng gym và điểm danh buổi tập hợp lệ tại `branchId` đã đăng ký. |

---

## 2. Ma trận Phân quyền Chi tiết theo Tài nguyên & Hành động

**Chú giải:** `OWN` = chỉ bản ghi thuộc sở hữu của người gọi | `ASSIGNED` = chỉ hội viên/buổi tập được phân công cho HLV | `ALL` = toàn bộ bản ghi trong chi nhánh/hệ thống được cấp quyền | `READ_PUBLIC` = chỉ đọc danh mục đang hoạt động | `INTERNAL` = chỉ worker backend nội bộ | `DENY` = nghiêm cấm tuyệt đối (`403 Forbidden`, bắt buộc ghi vào `audit_logs` theo `TC-30`).

| Tài nguyên Miền | Hành động / Năng lực | `MEMBER` | `TRAINER` | `ADMIN` | `SYSTEM` |
| --- | --- | --- | --- | --- | --- |
| **Account / Auth** | Đăng ký hội viên / Đăng nhập / Làm mới token / Xem `/auth/me` | `OWN` | `OWN` *(không tự đăng ký)* | `OWN` | `DENY` |
| | Đình chỉ / đóng tài khoản hoặc quản lý vai trò (`ADM-20`) | `DENY` | `DENY` | `ALL` | `DENY` |
| **Members** | Xem hồ sơ hội viên (`MEM-02`, `PT-10`, `ADM-01`) | `OWN` | `ASSIGNED` *(chỉ thông tin thể chất & lịch tập)* | `ALL` | `INTERNAL` |
| | Cập nhật thông tin liên hệ hồ sơ | `OWN` | `DENY` | `ALL` | `DENY` |
| | Cập nhật `accountStatus` (`ACTIVE` / `SUSPENDED` / `CLOSED`) | `DENY` | `DENY` | `ALL` | `DENY` |
| | Xem/cập nhật mục tiêu tập luyện, sở thích, thời gian rảnh (`MEM-05`..`07`) | `OWN` | `ASSIGNED` *(chỉ đọc)* | `ALL` | `INTERNAL` |
| **Membership Plans & Subscriptions** | Xem các gói tập đang mở bán | `READ_PUBLIC` | `READ_PUBLIC` | `ALL` | `INTERNAL` |
| | Tạo / chỉnh sửa gói tập (`ADM-03`) | `DENY` | `DENY` | `ALL` | `DENY` |
| | Xem đăng ký gói tập & số dư lượt PT | `OWN` | `DENY` | `ALL` | `INTERNAL` |
| | Mua / gia hạn / đóng băng gói tập (`MEM-03`) | `OWN` | `DENY` | `ALL` | `INTERNAL` *(tự động hết hạn)* |
| | Điều chỉnh thủ công lượt PT (`ADMIN_ADJUST`) | `DENY` | `DENY` | `ALL` *(có kiểm toán)* | `INTERNAL` *(tạm giữ/khấu trừ/hoàn)* |
| **Trainers** | Xem danh bạ HLV đang hoạt động & chuyên môn | `READ_PUBLIC` | `ALL` | `ALL` | `INTERNAL` |
| | Tạo HLV / ngưng hoạt động HLV / sửa giới hạn tải công việc (`ADM-02`, `BR-T-10`) | `DENY` | `DENY` | `ALL` | `DENY` |
| | Sửa tiểu sử bản thân / đề xuất chuyên môn (`PT-02`) | `DENY` | `OWN` *(Admin xác minh)* | `ALL` | `DENY` |
| | Khai báo/cập nhật ca làm việc & giờ nghỉ giữa ca (`PT-03`, `PT-04`) | `DENY` | `OWN` *(có kiểm tra tác động)* | `ALL` | `INTERNAL` |
| | Gửi đơn xin nghỉ phép (`PT-05`) | `DENY` | `OWN` | `ALL` | `DENY` |
| | Phê duyệt / từ chối đơn nghỉ phép (`ADM-13`) | `DENY` | `DENY` | `ALL` | `DENY` |
| | Xem tải công việc & mức sử dụng giờ của HLV (`PT-16`) | `DENY` | `OWN` | `ALL` | `INTERNAL` |
| **Rooms & Equipment** | Xem phòng tập đang hoạt động / giờ mở cửa chi nhánh | `READ_PUBLIC` | `READ_PUBLIC` | `ALL` | `INTERNAL` |
| | Tạo/cập nhật phòng, sức chứa, thiết bị, lịch bảo trì (`ADM-05`..`07`) | `DENY` | `DENY` | `ALL` | `INTERNAL` |
| **Scheduling Requests & Optimization** | Gửi / xem / hủy yêu cầu xếp lịch thông minh (`MEM-08`) | `OWN` | `DENY` | `ALL` | `INTERNAL` |
| | Kích hoạt phiên chạy tối ưu (`POST /optimization/runs`, `ADM-09`) | `DENY` | `DENY` | `ALL` | `INTERNAL` *(tái tối ưu động)* |
| | Xem thông số tối ưu, phương án đề xuất, so sánh Greedy vs. CP-SAT (`ADM-18`) | `DENY` | `DENY` | `ALL` | `INTERNAL` |
| | Công bố lịch tối ưu (`ADM-10`, `TC-17`) | `DENY` | `DENY` | `ALL` | `DENY` |
| **Bookings & Sessions** | Xem lịch đặt / buổi tập | `OWN` | `ASSIGNED` | `ALL` | `INTERNAL` |
| | Tạo lịch đặt thủ công (`MEM-09`, `PT-15`) | `OWN` | `OWN` *(đăng ký lớp nhóm / đề xuất buổi tiếp theo)* | `ALL` | `INTERNAL` |
| | Xác nhận lịch `PROPOSED` (`MEM-11`, `PT-07`) | `OWN` *(phía hội viên)* | `ASSIGNED` *(phía HLV)* | `ALL` | `DENY` |
| | Hủy / từ chối lịch đặt (`MEM-13`, `PT-08`) | `OWN` *(áp dụng chính sách phạt)* | `ASSIGNED` *(chỉ từ chối `PROPOSED` kèm lý do; cấm xóa `CONFIRMED` theo `BR-T-08`)* | `ALL` *(có thể miễn phạt kèm kiểm toán)* | `INTERNAL` *(hết hạn giữ chỗ `SYS-14`)* |
| | Yêu cầu đổi lịch (`MEM-12`, `PT-09`) | `OWN` | `ASSIGNED` | `ALL` | `INTERNAL` |
| | Khóa / mở khóa buổi tập hoặc ghi đè khóa (`HC-15`, `ADM-11`) | `DENY` | `DENY` | `ALL` *(có kiểm toán)* | `INTERNAL` *(tự động khóa `<2h`)* |
| | Đánh dấu buổi tập `COMPLETED` hoặc báo `NO_SHOW` (`PT-12`, `PT-13`) | `DENY` | `ASSIGNED` | `ALL` | `INTERNAL` |
| | Gửi đánh giá HLV (`MEM-18`) | `OWN` *(chỉ buổi `COMPLETED`)* | `DENY` | `ALL` *(đọc/kiểm duyệt)* | `DENY` |
| **Waiting List** | Tham gia / xem / rời danh sách chờ / chấp nhận suất đề nghị (`MEM-14`) | `OWN` | `DENY` | `ALL` | `INTERNAL` *(chấm điểm & đề xuất)* |
| **Biometrics** | Xem / cấp / rút đồng ý sinh trắc học (`MEM-21`, `TC-29`) | `OWN` | `DENY` | `ALL` *(đọc & quản trị chính sách)* | `INTERNAL` *(thu hồi template)* |
| | Đăng ký / đăng ký lại khuôn mặt cá nhân (`MEM-04`) | `OWN` *(yêu cầu đồng ý `GRANTED`)* | `DENY` | `ALL` *(hỗ trợ đăng ký khi có đồng ý của hội viên)* | `DENY` |
| | Xem **siêu dữ liệu** mẫu khuôn mặt (`modelVersion`, `qualityScore`, `status`) | `OWN` | `DENY` | `ALL` | `INTERNAL` |
| | Truy cập **embedding khuôn mặt thô** hoặc ảnh đăng ký gốc | **`DENY`** | **`DENY`** | **`DENY`** | `INTERNAL` *(chỉ xác thực tạm thời có mã hóa)* |
| | Thực hiện xác thực khuôn mặt 1:1 (`POST /biometrics/verify`) | `DENY` *(thực hiện tại Kiosk)* | `DENY` | `ALL` *(qua Kiosk)* | `INTERNAL` *(qua khóa thiết bị Kiosk)* |
| **Attendance & Disputes** | Check-in / check-out phòng gym (`MEM-15`, `MEM-16`) | Qua Kiosk | `DENY` | `ALL` *(ghi đè thủ công / Kiosk)* | `INTERNAL` *(tự động gắn cờ thiếu check-out)* |
| | Điểm danh buổi tập (`SYS-11`) | Qua Kiosk | `ASSIGNED` *(xác nhận thủ công)* | `ALL` | `INTERNAL` |
| | Xem lịch sử ra/vào gym & điểm danh buổi tập (`MEM-17`) | `OWN` | `ASSIGNED` *(chỉ điểm danh buổi tập)* | `ALL` | `INTERNAL` |
| | Gửi khiếu nại điểm danh (`MEM-20`) / báo cáo sự cố (`PT-17`) | `OWN` | `ASSIGNED` *(sự cố)* | `ALL` | `DENY` |
| | Giải quyết khiếu nại điểm danh & hoàn lượt PT (`ADM-16`) | `DENY` | `DENY` | `ALL` *(có kiểm toán)* | `DENY` |
| **System, Audit & Settings** | Xem / đánh dấu đã đọc thông báo cá nhân (`MEM-19`) | `OWN` | `OWN` | `OWN` | `INTERNAL` *(tạo mới)* |
| | Xem `/dashboard/summary` theo phạm vi vai trò | `OWN` | `OWN` | `ALL` | `INTERNAL` |
| | Truy vấn `/audit-logs` bất biến (`ADM-19`) | `DENY` | `DENY` | `ALL` *(chỉ đọc, không bao giờ sửa/xóa)* | `INTERNAL` *(chỉ nối thêm)* |
| | Xem/cập nhật `/settings/scheduling` & ngưỡng sinh trắc học (`ADM-08`, `ADM-21`) | `DENY` | `DENY` | `ALL` *(có kiểm toán)* | `INTERNAL` |

---

## 3. Quy tắc Thực thi: `401 Unauthorized` so với `403 Forbidden` (`TC-30`)

1. **Backend & MSW là Nguồn Thẩm quyền Quyết định:** Việc ẩn nút bấm hoặc mục menu trong React chỉ mang tính hỗ trợ trải nghiệm người dùng (UX) — **mọi** API handler (cả MSW trong Giai đoạn 1–8 và NestJS Guards từ Giai đoạn 9 trở đi) đều phải tự thực thi kiểm tra xác thực, RBAC và quyền sở hữu cấp tài nguyên (`[Original Spec: Ch. XVIII]`).
2. **`401 Unauthorized` (`AUTH_REQUIRED` / `TOKEN_EXPIRED`):** Trả về khi header `Authorization` bị thiếu, sai định dạng, đã hết hạn hoặc bị thu hồi (hoặc `X-Kiosk-Device-Key` không hợp lệ trên các endpoint Kiosk). Frontend kích hoạt luồng làm mới token đơn luồng (single-flight refresh retry); nếu làm mới thất bại sẽ chuyển hướng về `/login`.
3. **`403 Forbidden` (`FORBIDDEN_ROLE` / `FORBIDDEN_RESOURCE_OWNERSHIP` / `ACCOUNT_SUSPENDED`):** Trả về khi:
   - JWT của người gọi hợp lệ nhưng vai trò không được phép gọi endpoint đó (ví dụ: `MEMBER` gọi `POST /optimization/runs` hoặc `GET /audit-logs`).
   - Người gọi thực hiện truy cập trái phép tài nguyên của người khác (**IDOR / cross-owner access**, ví dụ: `MEMBER A` gọi `GET /members/{memberB}/preferences` hoặc `POST /bookings/{memberB_booking}/cancel`).
   - `TRAINER` tìm cách sửa đổi lịch đặt không được phân công cho mình, hoặc tìm cách xóa buổi tập `CONFIRMED` (`BR-T-08`).
   - `accountStatus` của người gọi là `SUSPENDED` hoặc `CLOSED` (`BR-M-08`).
4. **Ghi Nhật ký Kiểm toán Bảo mật Bắt buộc (`TC-30`):** Mọi vi phạm `403` đều được ghi vào `audit_logs` với `action = 'ACCESS_DENIED'`, `actorId`, `actorRole`, `entityType`/`entityId` mục tiêu và `traceId` (`NFR-06`).
5. **Cấm Can thiệp Trực tiếp Trạng thái (`[Original Spec: Ch. VIII]`):** Không một vai trò nào — kể cả `ADMIN` — được phép gửi tùy tiện `PATCH /bookings/{id} { bookingStatus: "COMPLETED" }`. Mọi chuyển đổi vòng đời đều phải đi qua endpoint hành động miền chuyên biệt (`/confirm`, `/cancel`, `/reschedule`, `/complete`, `/no-show`) để đảm bảo nhất quán nghiệp vụ, sổ cái lượt PT và nhật ký kiểm toán.
