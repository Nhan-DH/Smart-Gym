# 05 — Luồng Người dùng Vận hành Đầu-Cuối (End-to-End Operational User Flows)

> **Mục đích:** Hành trình từng bước xuyên suốt nhiều tác nhân gồm **Hội viên**, **Huấn luyện viên**, **Quản trị viên**, **Kiosk** và **`SYSTEM`**, đồng bộ với bản đồ tuyến đường chuẩn ([`10-route-map.md`](10-route-map.md)), quy tắc trạng thái ([`03-business-rules.md`](03-business-rules.md)) và các sơ đồ Mermaid tại [`diagrams/`](diagrams/booking-flow.mmd).  
> **Lưu ý ngôn ngữ giao diện:** Toàn bộ màn hình người dùng mặc định là **Tiếng Việt (`vi-VN`)**, trong khi đường dẫn route và trạng thái kỹ thuật sử dụng định danh tiếng Anh chuẩn.

---

## Luồng 1: Tiếp nhận Hội viên & Kích hoạt Gói tập

**Tác nhân:** `MEMBER`, `ADMIN`, `SYSTEM` · **Đường dẫn:** `/register` → `/login` → `/member` → `/member/membership` → `/member/availability`

1. **Đăng ký tài khoản (`/register`):** Hội viên đăng ký bằng email/số điện thoại và mật khẩu (`MEM-01`); backend băm mật khẩu với Argon2id/bcrypt, tạo `accountStatus = ACTIVE` và đăng nhập qua `/login`.
2. **Chọn gói & Thanh toán (`/member/membership`):** Hội viên xem các gói (`Free Training`, `Personal Training`, `Group Training`), chọn gói (`MEM-03`) và gửi thanh toán kèm `Idempotency-Key` do client sinh.
   - *Bảo vệ rớt mạng (`TC-32`):* Thử lại cùng yêu cầu thanh toán sẽ trả về bản ghi thanh toán/gói đã tạo mà không thu tiền hai lần.
3. **Kích hoạt (`SYSTEM` / `ADMIN`):** Khi thanh toán hoàn tất và `now() >= startDate`, `membershipStatus` chuyển `PENDING -> ACTIVE` kèm `price_snapshot` bất biến (`BR-M-10`) và cộng số dư lượt PT (`[Quyết định mở: OD-01]`).
4. **Hồ sơ, Mục tiêu & Thời gian rảnh (`/member/profile`, `/member/availability`):** Hội viên khai báo mục tiêu tập (`MEM-05`), các khoảng rảnh bắt buộc theo tuần `[start, end)`, giờ ưu tiên mềm (`MEM-06`), PT yêu thích và bật/tắt cho phép đổi PT (`MEM-07`).
5. **Trạng thái sẵn sàng (`/member`):** Bảng điều khiển Hội viên hiển thị hiệu lực gói hiện tại, lượt PT còn lại/đang giữ và danh sách kiểm tra sẵn sàng (đã cài lịch rảnh, tùy chọn đăng ký sinh trắc học).

---

## Luồng 2: Tự động Xếp lịch & Xác nhận Hai phía

**Tác nhân:** `MEMBER`, `ADMIN`, `TRAINER`, `SYSTEM` · **Sơ đồ:** [`diagrams/optimization-flow.mmd`](diagrams/optimization-flow.mmd) · **Đường dẫn:** `/member/scheduling` → `/admin/optimization` → `/trainer/confirmations` → `/member/schedule`

1. **Gửi yêu cầu (`/member/scheduling`):** Hội viên tạo yêu cầu tự động xếp lịch tuần (`MEM-08`: ví dụ 3 buổi PT/tuần, 60 phút, mục tiêu tăng cơ, nghỉ hồi phục 24h). Yêu cầu vào trạng thái `REQUESTED`.
2. **Admin khởi chạy tối ưu (`/admin/optimization`):** Admin mở **Trung tâm Điều khiển Xếp lịch**, xem các yêu cầu đang chờ, chọn `CP_SAT` (hoặc chạy song song `GREEDY` trên `/admin/algorithms` để đối chiếu) và nhấn **Chạy tối ưu** (`ADM-09`).
3. **Thực thi bộ giải bất đồng bộ (`SYSTEM`):** NestJS chụp snapshot dữ liệu hiện tại (`inputVersion`), trả về `202 Accepted` (`solverJobStatus = QUEUED`), BullMQ gọi dịch vụ Python CP-SAT (`solverJobStatus = RUNNING -> COMPLETED`).
   - *Công khai chế độ mô phỏng (Phases 1–8):* Giao diện hiển thị banner rõ ràng cho biết đầu ra tối ưu đang được MSW mô phỏng.
4. **Rà soát có giải thích & Công bố an toàn (`/admin/optimization`):** Admin kiểm tra:
   - `solverResultStatus` (`OPTIMAL` / `FEASIBLE` / `INFEASIBLE` / `UNKNOWN` — tuyệt đối không đánh đồng `UNKNOWN` với `INFEASIBLE`, `TC-09`).
   - KPI tóm tắt (số yêu cầu xếp được so với chưa xếp, `0` vi phạm cứng, thời gian chạy, optimality gap, Matching Scores).
   - Mã lý do chưa xếp được (`NFR-10`, `TC-08`).
   - Admin nhấn **Công bố lịch** (`ADM-10`). NestJS tái kiểm tra `inputVersion` (`TC-17`), lịch khóa (`HC-15`) và lượt PT, tạo các buổi `PROPOSED` kèm `booking_hold` và thông báo tới Hội viên & PT (`SYS-13`).
5. **Xác nhận hai phía (`/member/schedule` & `/trainer/confirmations`):**
   - Hội viên xem lịch đề xuất kèm phân rã Matching Score và bộ đếm ngược giữ chỗ, rồi nhấn **Xác nhận** (`MEM-11`).
   - PT xem các phân công chờ duyệt tại `/trainer/confirmations` và nhấn **Xác nhận** (`PT-07`) (hoặc **Từ chối** kèm lý do bắt buộc `PT-08`).
   - Khi đủ các xác nhận yêu cầu (`[Quyết định mở: OD-03]`) trước `holdExpiresAt`, NestJS kiểm tra lần cuối và chuyển `PROPOSED -> CONFIRMED`.
   - Nếu hết hạn giữ chỗ mà chưa xác nhận (`TC-39`), `SYSTEM` (`SYS-14`) chuyển `PROPOSED -> EXPIRED` và tự động giải phóng khóa PT, phòng và lượt PT.

---

## Luồng 3: Đặt lịch Thủ công & Phục hồi khi Xung đột Đồng thời

**Tác nhân:** `MEMBER`, `TRAINER`, `SYSTEM` · **Sơ đồ:** [`diagrams/booking-flow.mmd`](diagrams/booking-flow.mmd) · **Đường dẫn:** `/member/scheduling` → `/member/schedule` / `/member/waitlist`

1. **Tìm khung giờ (`/member/scheduling`):** Hội viên lọc khung giờ PT hoặc Lớp nhóm trống theo ngày, chi nhánh, loại hình và huấn luyện viên. UI hiển thị sĩ số trực tiếp (ví dụ `19/20 chỗ`) và số lượt PT khả dụng của hội viên.
2. **Kiểm tra sớm tại client:** Schema Zod kiểm tra khung giờ tương lai (`HC-17`), độ bao phủ gói (`BR-M-01`) và đủ lượt trước khi gửi `POST /api/v1/bookings` kèm `Idempotency-Key`.
3. **Kiểm tra đồng thời chủ quản (`SYSTEM`):** NestJS khóa các dòng PT/phòng/lớp và sổ cái lượt trong transaction.
   - **Luồng thành công:** Trả về `201 Created` (`PROPOSED` hoặc `CONFIRMED`), cập nhật sổ cái lượt (`HOLD`) và đưa buổi tập lên `/member/schedule`.
   - **Thua tranh chấp đồng thời (`TC-01` / `TC-14`):** Hai hội viên bấm đặt cùng khung PT/chỗ cuối cùng lúc. Người thứ hai nhận `409 SLOT_CONFLICT` hoặc `409 CAPACITY_FULL`.
4. **Phục hồi UX mượt mà:** Thay vì hiện thông báo lỗi cụt đường, UI hiển thị ngay:
   - Top 3 khung giờ thay thế gần nhất thỏa ràng buộc cứng (kèm Matching Score), **và**
   - Nút một chạm **Tham gia danh sách chờ** dẫn sang `/member/waitlist` (`MEM-14`).

---

## Luồng 4: Tái tối ưu Biến động Động (PT Nghỉ phép / Bảo trì Phòng / Đổi lịch)

**Tác nhân:** `TRAINER`, `ADMIN`, `MEMBER`, `SYSTEM` · **Sơ đồ:** [`diagrams/rescheduling-flow.mmd`](diagrams/rescheduling-flow.mmd) · **Đường dẫn:** `/trainer/leaves` → `/admin/conflicts` → `/admin/optimization` → `/member/schedule`

1. **Kích hoạt biến động:**
   - **Nhánh A (PT nghỉ phép):** PT mở `/trainer/leaves`, nhập ngày nghỉ (`PT-05`), xem trước các buổi đã xác nhận bị ảnh hưởng và gửi đơn. Admin xem bảng tác động (`ADM-13`) và phê duyệt.
   - **Nhánh B (Sự cố tài nguyên):** Admin đánh dấu phòng `MAINTENANCE` hoặc thiết bị hỏng tại `/admin/resources` (`ADM-05`, `ADM-06`).
   - **Nhánh C (Đổi lịch bởi Hội viên/PT):** Hội viên hoặc PT khởi tạo đổi lịch nguyên tử từ `/member/schedule` hoặc `/trainer/schedule` (`MEM-12`, `PT-09`).
2. **Phân loại theo thời gian trước buổi tập (`SYSTEM`):**
   - Buổi `IN_PROGRESS` giữ nguyên (chuyển xử lý sự cố nếu mất an toàn).
   - Buổi khóa `< 2h` (`HC-15`, `TC-11`): bảo toàn nếu an toàn; nếu bất khả thi (PT ốm / phòng không an toàn), chuyển `/admin/conflicts` kèm hoàn lượt tự động.
   - Buổi bị tác động `>= 2h` đi vào tái tối ưu động cục bộ (`SYS-05`, mục tiêu `< 10s`) nhằm tối thiểu hóa chi phí xáo trộn $C$.
3. **Hoán đổi nguyên tử an toàn:**
   - Lịch gốc đã xác nhận vẫn giữ nguyên (`RESCHEDULE_PENDING`) trong khi tạo giữ chỗ tạm cho phương án thay thế **mà không** giữ thêm lượt PT mới.
   - Hội viên & PT bị tác động nhận thông báo (`MEM-19`) kèm bảng đối chiếu rõ ràng (*Lịch cũ* so với *Lịch đề xuất mới*).
   - **Khi đồng ý:** Một transaction duy nhất xác nhận lịch mới, giải phóng lịch cũ, ghi `schedule_changes` và kích hoạt danh sách chờ cho lịch cũ vừa trống.
   - **Khi từ chối / Hết hạn / Xung đột (`TC-16`):** Giải phóng giữ chỗ thay thế; lịch gốc đã xác nhận được giữ nguyên nếu vẫn hợp lệ (hoặc hoàn lượt + danh sách chờ nếu lịch gốc mất hiệu lực).

---

## Luồng 5: Chấp nhận Lời mời Danh sách chờ & Chuyển lượt khi Hết hạn

**Tác nhân:** `MEMBER`, `SYSTEM`, `ADMIN` · **Sơ đồ:** [`diagrams/booking-state.mmd`](diagrams/booking-state.mmd) · **Đường dẫn:** `/member/waitlist` → `/member/notifications` → `/member/schedule`

1. **Vào hàng chờ (`/member/waitlist`):** Hội viên tham gia danh sách chờ sau yêu cầu tự động chưa xếp được (`TC-08`) hoặc lớp đầy (`TC-14`). UI hiển thị trạng thái hiện tại (`WAITLISTED`), các yếu tố ưu tiên/công bằng ($W, E, F, P$) và chỉ báo điều kiện gói tập.
2. **Phát sinh chỗ trống (`SYSTEM`):** Một booking bị hủy hoặc hết hạn giữ chỗ. Worker danh sách chờ `SYSTEM` (`SYS-07`) lọc các hội viên chờ hợp lệ (gói hoạt động, lượt `>= 1`, không trùng lịch, chưa vượt trần lời mời đồng thời `[Quyết định mở: OD-11]`) và xếp hạng theo $w_1 W + w_2 E + w_3 F + w_4 P$.
3. **Phát hành lời mời:** Mục xếp hạng cao nhất chuyển `WAITLISTED -> PROPOSED` kèm `booking_hold` có thời hạn (ví dụ 30 phút `[Giả định]`) và nhận thông báo ưu tiên cao (`/member/notifications`).
4. **Quyết định của Hội viên (`/member/waitlist`):**
   - **Chấp nhận trước khi hết hạn:** Vượt qua kiểm tra cuối `HC-01`..`HC-20` + lượt → `CONFIRMED`; buổi tập xuất hiện trên `/member/schedule`.
   - **Từ chối hoặc Bỏ qua quá TTL (`SYS-14`):** `PROPOSED -> EXPIRED`, giải phóng giữ lượt & chỗ ngay lập tức và worker chuyển lời mời sang ứng viên hợp lệ tiếp theo.

---

## Luồng 6: Đồng ý Sinh trắc học & Đăng ký Khuôn mặt

**Tác nhân:** `MEMBER`, `SYSTEM` · **Sơ đồ:** [`diagrams/face-enrollment-flow.mmd`](diagrams/face-enrollment-flow.mmd) · **Đường dẫn:** `/member/face-enrollment`

1. **Thông báo Quyền riêng tư & Cổng Đồng ý (`/member/face-enrollment`):** Màn hình mở ra với nội dung công bố quyền riêng tư tiếng Việt rõ ràng, `policyVersion` hiện tại, mục đích xử lý, quyền rút đồng ý và nhắc nhở dễ thấy rằng check-in QR/thủ công luôn khả dụng.
   - Hội viên phải chủ động đánh dấu đồng ý và gửi (`POST /api/v1/biometrics/consents` → `consentStatus = GRANTED`).
2. **Chủ động kích hoạt Camera:** Hội viên nhấn **Bật camera để đăng ký** (`getUserMedia({ video })`).
   - *Từ chối quyền / Không có camera / Ngữ cảnh HTTP không an toàn:* UI bắt lỗi trình duyệt êm ái, hướng dẫn cấp lại quyền hoặc chuyển sang check-in QR và không bao giờ crash.
3. **Chụp theo hướng dẫn & Kiểm định:** Hội viên căn chỉnh khuôn mặt trong khung và chụp khung hình mẫu. Frontend gửi tạm thời khung hình qua HTTPS tới NestJS → dịch vụ Python Biometric.
   - Bộ kiểm tra chất lượng từ chối `NO_FACE`, `MULTIPLE_FACES`, ảnh mờ/tối (`POOR_QUALITY`), che mặt hoặc trượt liveness (`TC-20`, `TC-23`) kèm hướng dẫn tiếng Việt cụ thể.
   - Độ tương đồng gần trùng với tài khoản khác kích hoạt `409 MANUAL_VERIFICATION_REQUIRED` (không tự động gộp tài khoản).
4. **Kích hoạt & Dọn tài nguyên:** NestJS mã hóa và lưu `face_templates` (thu hồi template cũ nếu đăng ký lại), xóa ảnh gốc mặc định, chỉ trả về siêu dữ liệu (`templateId`, `modelVersion`, `status: ACTIVE` — **tuyệt đối không có embedding gốc**) và React lập tức dừng mọi `MediaStreamTrack` khi thành công, hủy bỏ hoặc unmount.
5. **Luồng rút đồng ý (`MEM-21`, `TC-29`):** Bất cứ lúc nào tại `/member/face-enrollment`, nhấn **Rút đồng ý sinh trắc học** sẽ chuyển `consentStatus = WITHDRAWN` và lập tức thu hồi mọi template đang hoạt động.

---

## Luồng 7: Check-in Khuôn mặt 1:1 tại Kiosk + Điểm danh Buổi tập Độc lập + Dự phòng QR

**Tác nhân:** `MEMBER`, `ADMIN` (Vận hành Kiosk), `TRAINER`, `SYSTEM` · **Sơ đồ:** [`diagrams/attendance-flow.mmd`](diagrams/attendance-flow.mmd) · **Đường dẫn:** `/kiosk` → `/trainer/attendance` → `/admin/attendance`

1. **Khai báo danh tính (`/kiosk`):** Hội viên quét Mã QR Hội viên cá nhân hoặc nhập Mã Hội viên (chế độ MVP 1:1).
   - Nếu `consentStatus != GRANTED` hoặc camera/dịch vụ thị giác ngoại tuyến (`TC-24`, `TC-29`), Kiosk tự động chuyển ngay sang **QR / Xác minh thủ công (Fallback)** mà không cản trở lượt vào hợp lệ.
2. **Xác thực Sinh trắc học & Liveness (`SYS-08`, `SYS-09`):**
   - Kiosk chụp khung hình trực tiếp và gửi tới NestJS → dịch vụ Python Vision.
   - `livenessStatus == FAIL` (`TC-20`): Màn hình đỏ từ chối, ghi bất thường bảo mật (`ADM-15`), thông báo Admin.
   - `recognitionStatus == AMBIGUOUS` (`0.55–0.75`, `TC-28`): Nhắc xác minh tăng cường (mã PIN hội viên hoặc lễ tân xác nhận).
   - `recognitionStatus == VERIFIED` (`>= 0.75`): Tiếp tục bước phân quyền vào cửa độc lập.
3. **Phân quyền vào cửa độc lập (`SYS-10`, `TC-21`):**
   - NestJS kiểm tra `accountStatus`, `membershipStatus`, quyền chi nhánh, giờ mở cửa và mật độ hiện tại `< capacity`.
   - Nếu trượt bất kỳ điều kiện nào (gói hết hạn/đình chỉ hoặc gym đầy), Kiosk hiển thị rõ lý do từ chối bằng tiếng Việt (`gymAttendanceStatus = DENIED`) dù khuôn mặt đã khớp.
4. **Check-in / Check-out Phòng gym (`SYS-11`):**
   - Quét lặp liên tiếp trong thời gian cooldown (`TC-22`) trả về idempotent bản ghi check-in hiện có.
   - Nếu hội viên đã có lượt tập đang mở và chạm **Check-out** (`MEM-16`), đóng lượt (`CHECKED_OUT`).
   - Ngược lại tạo mới `gym_attendances` (`CHECKED_IN`, dấu thời gian máy chủ).
5. **Đánh giá Điểm danh Buổi tập Độc lập:**
   - Hệ thống kiểm tra các buổi PT/Lớp nhóm đã xác nhận tại chi nhánh hiện tại:
     - **Đến quá sớm (ví dụ `16:00` cho buổi PT `18:00`) hoặc Tự tập:** Hiển thị *"Đã điểm danh vào phòng gym — Chưa đến giờ điểm danh buổi PT"*.
     - **Trong cửa sổ `-15m`..`+5m`:** Đánh dấu `sessionAttendanceStatus = PRESENT`, chuyển booking `CONFIRMED -> CHECKED_IN`.
     - **Trong cửa sổ `+5m`..`+15m` (`TC-25`):** Đánh dấu `sessionAttendanceStatus = LATE`, chuyển booking `CONFIRMED -> CHECKED_IN`.
     - **Quá `+15m`:** Đánh dấu `PENDING_VERIFICATION` để PT/Admin rà soát trên `/trainer/attendance` hoặc `/admin/attendance`.
6. **Thực hiện buổi tập (`/trainer/attendance`):** PT bắt đầu buổi tập (`CHECKED_IN -> IN_PROGRESS`) và xác nhận hoàn thành (`IN_PROGRESS -> COMPLETED`, `PT-12`), tất toán lượt PT đúng một lần (`BR-M-05`, `BR-M-09`).

---

## Luồng 8: Gửi & Giải quyết Khiếu nại Điểm danh

**Tác nhân:** `MEMBER`, `ADMIN`, `TRAINER`, `SYSTEM` · **Đường dẫn:** `/member/attendance` → `/member/disputes` → `/admin/disputes` → `/admin/audit-logs`

1. **Phát hiện sai lệch (`/member/attendance`):** Hội viên thấy trạng thái `ABSENT` / `LATE` / `OPEN_MISSING_CHECKOUT` bất thường hoặc bị trừ sai lượt (ví dụ PT vắng mặt `TC-26`, hoặc kiosk nhận diện sai).
2. **Gửi khiếu nại (`/member/disputes`):** Hội viên nhấn **Khiếu nại** (`MEM-20`), chọn phân loại, nhập mô tả và gửi phiếu (`OPEN`).
3. **Admin điều tra (`/admin/disputes`):** Admin mở hàng đợi khiếu nại (`ADM-16`) và đối chiếu các bằng chứng liên kết:
   - Dấu thời gian `gym_attendances`,
   - Log cửa sổ `session_attendances`,
   - Trạng thái/điểm `recognition_events` (tuyệt đối không có ảnh gốc/embedding),
   - Ghi chú sự cố/vắng mặt của PT (`/trainer/incidents`, `PT-17`).
4. **Giải quyết có kiểm toán:** Admin duyệt hoặc từ chối kèm lý do bắt buộc:
   - **Chấp nhận (Approved):** Transaction cập nhật `session_attendances` (ví dụ `EXCUSED` / `PRESENT`), hoàn lượt idempotent (`REFUND`) nếu bị trừ dư (`BR-M-09`), ghi đầy đủ diff trước/sau vào `/admin/audit-logs` (`ADM-19`) và gửi thông báo cho Hội viên (`/member/notifications`).
   - **Từ chối (Rejected):** Ghi lý do vào nhật ký kiểm toán và thông báo giải thích tới Hội viên.
