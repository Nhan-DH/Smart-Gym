# 04 — Đặc tả Ca sử dụng (Use Case Specifications)

> **Mục đích:** Đặc tả Ca sử dụng vận hành chi tiết bám sát [`source/business-specification.md`](source/business-specification.md) (`UC-SCH-01`, `UC-FACE-01`, `UC-ATT-01` cùng các ca sử dụng miền suy dẫn bao phủ mọi luồng trọng yếu) và ánh xạ với [`diagrams/use-case.mmd`](diagrams/use-case.mmd).  
> **Ghi chú kiến trúc `[Quyết định kỹ thuật đề xuất]`:** Toàn bộ kiểm tra giao dịch, khóa, giữ lượt PT và chuyển đổi trạng thái được thực thi trong **NestJS** (được mô phỏng trung thực bằng **MSW** ở Phases 1–8); các dịch vụ **Python** chỉ trả về đề xuất/suy luận không trạng thái.

---

## Mục lục Ca sử dụng

| Mã Ca sử dụng | Tên ca sử dụng | Tác nhân chính | Tác nhân phụ | Sơ đồ tham chiếu |
| --- | --- | --- | --- | --- |
| `UC-SCH-01` | Tự động xếp lịch tuần đa ràng buộc | `MEMBER` / `ADMIN` | `TRAINER`, `SYSTEM` | [`diagrams/optimization-flow.mmd`](diagrams/optimization-flow.mmd) |
| `UC-SCH-02` | Tái tối ưu động cục bộ khi phát sinh biến động | `ADMIN` / `SYSTEM` | `MEMBER`, `TRAINER` | [`diagrams/rescheduling-flow.mmd`](diagrams/rescheduling-flow.mmd) |
| `UC-BKG-01` | Đặt lịch buổi tập thủ công (PT / Lớp nhóm) | `MEMBER` | `TRAINER`, `SYSTEM` | [`diagrams/booking-flow.mmd`](diagrams/booking-flow.mmd) |
| `UC-BKG-02` | Hủy buổi tập & Hoàn lượt idempotent | `MEMBER` / `ADMIN` | `TRAINER`, `SYSTEM` | [`diagrams/booking-state.mmd`](diagrams/booking-state.mmd) |
| `UC-BKG-03` | Đổi lịch buổi tập an toàn nguyên tử | `MEMBER` / `TRAINER` | `ADMIN`, `SYSTEM` | [`diagrams/rescheduling-flow.mmd`](diagrams/rescheduling-flow.mmd) |
| `UC-WLT-01` | Thăng hạng danh sách chờ công bằng & Chuyển lượt khi hết hạn | `SYSTEM` | `MEMBER`, `ADMIN` | [`diagrams/booking-state.mmd`](diagrams/booking-state.mmd) |
| `UC-PT-01` | Xin nghỉ phép PT, Phân tích tác động & Phê duyệt | `TRAINER` | `ADMIN`, `SYSTEM`, `MEMBER` | [`diagrams/rescheduling-flow.mmd`](diagrams/rescheduling-flow.mmd) |
| `UC-FACE-01` | Đồng ý sinh trắc học & Đăng ký mẫu khuôn mặt | `MEMBER` | `SYSTEM` | [`diagrams/face-enrollment-flow.mmd`](diagrams/face-enrollment-flow.mmd) |
| `UC-FACE-02` | Rút đồng ý sinh trắc học & Thu hồi mẫu khuôn mặt | `MEMBER` | `SYSTEM`, `ADMIN` | [`diagrams/face-enrollment-flow.mmd`](diagrams/face-enrollment-flow.mmd) |
| `UC-ATT-01` | Điểm danh khuôn mặt 1:1 tại Kiosk & Điểm danh buổi tập độc lập | `MEMBER` | `SYSTEM`, `ADMIN`, `TRAINER` | [`diagrams/attendance-flow.mmd`](diagrams/attendance-flow.mmd) |
| `UC-ATT-02` | Gửi khiếu nại điểm danh & Giải quyết có kiểm toán | `MEMBER` | `ADMIN`, `TRAINER`, `SYSTEM` | [`diagrams/attendance-flow.mmd`](diagrams/attendance-flow.mmd) |

---

## `UC-SCH-01`: Tự động xếp lịch tuần đa ràng buộc `[Đặc tả gốc]`

- **Tác nhân:** Chính: `MEMBER` (gửi yêu cầu) & `ADMIN` (chạy tối ưu theo lô & phê duyệt); Phụ: `TRAINER`, `SYSTEM`.
- **Điều kiện tiên quyết:**
  1. Hội viên có `accountStatus == ACTIVE` và `membershipStatus == ACTIVE` kèm quyền lợi hợp lệ bao phủ khung thời gian xếp lịch mục tiêu (`BR-M-01`, `BR-M-02`) và đủ lượt PT (`BR-M-03`).
  2. Giờ mở cửa chi nhánh, ca làm việc PT, sức chứa phòng và quy tắc xếp lịch hiện hành đã được cấu hình.
- **Luồng chính:**
  1. Hội viên khai báo mục tiêu tập, số buổi/tuần, thời lượng, các khoảng rảnh bắt buộc `[start, end)`, giờ ưu tiên mềm, PT yêu thích, tùy chọn cho phép đổi PT (`HC-20`) và khoảng nghỉ hồi phục tối thiểu (`HC-19`) (`MEM-05`..`MEM-08`), gửi `scheduling_request` idempotent.
  2. NestJS kiểm tra điều kiện hội viên, số lượt PT khả dụng và định dạng đầu vào (`SYS-01`), tạo yêu cầu ở trạng thái `REQUESTED`.
  3. Admin khởi chạy phiên tối ưu tại Trung tâm Điều khiển Xếp lịch (`ADM-09`), chọn `CP_SAT` (hoặc `GREEDY` baseline để so sánh) và phạm vi thời gian mục tiêu.
  4. NestJS chụp snapshot bất biến có `inputVersion` và đưa job vào hàng đợi (`solverJobStatus = QUEUED`), trả về `202 Accepted`.
  5. Worker `SYSTEM` đánh dấu `solverJobStatus = RUNNING` và gửi snapshot tới dịch vụ Python Scheduling không trạng thái.
  6. Python sinh các ứng viên thỏa ràng buộc cứng `(q, p, t, r)` tuân thủ `HC-01`..`HC-20`, tính Matching Score `0–100` (`SYS-03`), chạy CP-SAT theo hàm mục tiêu thứ tự từ điển trong giới hạn thời gian (`NFR-03`) và trả về `solverResultStatus` (`OPTIMAL` hoặc `FEASIBLE`), danh sách gán lịch đề xuất, phân rã điểm mục tiêu và mã lý do cho các yêu cầu chưa xếp được (`NFR-10`).
  7. Admin kiểm tra đề xuất tại Trung tâm Điều khiển Xếp lịch (`ADM-10`) và nhấn **Công bố (Publish)**.
  8. NestJS tái kiểm tra `inputVersion` (`TC-17`), `HC-01`..`HC-20`, lịch khóa (`HC-15`) và số lượt PT khả dụng trong một transaction; commit các buổi `PROPOSED` kèm `booking_hold` có thời hạn (`BR-M-04`), gửi thông báo (`SYS-13`) và ghi nhật ký kiểm toán (`SYS-19`).
  9. Hội viên (và PT nếu bật xác nhận hai phía theo `[Quyết định mở: OD-03]`) xác nhận đề xuất (`MEM-11`, `PT-07`) trước khi hết hạn giữ chỗ; NestJS kiểm tra lần cuối và chuyển `PROPOSED -> CONFIRMED`.
- **Luồng thay thế / Ngoại lệ:**
  - **A1 (Đáp ứng một phần, ví dụ 2/3 buổi):** Bộ giải trả về 2 buổi đề xuất và 1 mục chưa xếp kèm mã lý do rõ ràng (ví dụ `NO_PT_SHIFT_OVERLAP`) + lựa chọn vào danh sách chờ (`TC-08`).
  - **A2 (Không có PT/Giờ yêu thích):** Nếu `allowPtSubstitution = true`, bộ giải phân bổ PT thay thế có điểm cao nhất; nếu cho phép ngoài giờ ưu tiên trong khung rảnh, bộ giải đề xuất khung giờ rảnh tốt nhất.
  - **A3 (Bộ giải hết thời gian / `UNKNOWN`):** Nếu chạm giới hạn thời gian nhưng đã có nghiệm incumbent thì trả về `FEASIBLE`; nếu chưa có nghiệm nào thì trả về `solverResultStatus = UNKNOWN`—**tuyệt đối không** gắn nhãn `INFEASIBLE` (`TC-09`)—và giữ nguyên lịch hiện hành.
  - **A4 (Snapshot cũ khi công bố):** Ca làm/nghỉ phép/booking nền đã thay đổi trong lúc bộ giải chạy (lệch `version`); NestJS từ chối công bố với `409 STALE_SNAPSHOT` (`TC-17`) và nhắc Admin chạy lại.
  - **A5 (Hết hạn giữ chỗ / Từ chối):** Nếu hội viên/PT từ chối hoặc hết hold TTL (`TC-39`), `SYSTEM` giải phóng khóa PT/phòng/lượt (`PROPOSED -> EXPIRED` hoặc `CANCELLED`, `SYS-14`) và tìm phương án thay thế hoặc thăng hạng danh sách chờ.
  - **A6 (Gửi trùng yêu cầu):** Trùng `Idempotency-Key` trả về `scheduling_request` đã tạo mà không tạo bản ghi lặp.
- **Hậu điều kiện:** Các buổi đã xác nhận chiếm giữ tài nguyên với `0` vi phạm cứng (`NFR-05`), các yêu cầu chưa xếp mang mã lý do giải thích được và đầy đủ chỉ số được lưu vào `optimization_runs`.
- **Yêu cầu & Ca kiểm thử ánh xạ:** `OBJ-01`..`OBJ-03`, `OBJ-09`, `OBJ-10`, `MEM-05`..`MEM-11`, `PT-06`..`PT-08`, `ADM-08`..`ADM-10`, `ADM-18`, `SYS-01`..`SYS-04`, `SYS-13`, `SYS-14`, `HC-01`..`HC-20`, `SC-01`..`SC-08`, `TC-05`..`TC-09`, `TC-11`, `TC-17`, `TC-35`, `TC-39`.

---

## `UC-SCH-02`: Tái tối ưu động cục bộ khi phát sinh biến động `[Đặc tả gốc]`

- **Tác nhân:** Chính: `ADMIN` / `SYSTEM`; Phụ: `MEMBER`, `TRAINER`.
- **Điều kiện tiên quyết:** Phát sinh biến động (PT nghỉ ốm/khẩn cấp được duyệt, bảo trì/đóng phòng, hỏng thiết bị, đổi giờ mở cửa chi nhánh hoặc quá tải nghiêm trọng) ảnh hưởng đến một hoặc nhiều buổi tương lai.
- **Luồng chính:**
  1. Hệ thống xác định đồ thị con các buổi bị ảnh hưởng và tính khoảng thời gian còn lại trước `start_time` của từng buổi.
  2. Các buổi `IN_PROGRESS` bị loại khỏi tái xếp lịch; các buổi `< 2h` (`is_locked = true`) được kiểm tra mức độ an toàn (`HC-15`, `TC-11`).
  3. Với các buổi bị tác động có thể dời (`>= 2h`), NestJS chụp snapshot phạm vi cục bộ và gọi Python CP-SAT cục bộ (`NFR-04`, `< 10s`) tối thiểu hóa chi phí xáo trộn $C = w_1 N_{\text{time}} + w_2 N_{\text{PT}} + w_3 N_{\text{room}} + w_4 N_{\text{cancel}}$ theo bậc thang: Giữ nguyên → Đổi phòng → Đổi PT (nếu `HC-20` cho phép) → Giờ gần nhất → Ngày kế tiếp.
  4. Python trả về các đề xuất tái phân bổ cục bộ (ví dụ Chương IX: M01→PT B 08h, M02→PT C 09h, M03→PT B 11h, M04→ngày hôm sau, M05→danh sách chờ).
  5. NestJS kiểm tra phiên bản snapshot, tạo giữ chỗ thay thế tạm thời (`RESCHEDULE_PENDING` / `PROPOSED`) mà không âm thầm vượt qua đồng ý của hội viên, và gửi thông báo tới Hội viên và PT bị ảnh hưởng (`SYS-13`).
  6. Khi nhận đủ phê duyệt yêu cầu, NestJS hoán đổi nguyên tử các buổi đã xác nhận và ghi `schedule_changes` + nhật ký kiểm toán.
- **Luồng thay thế / Ngoại lệ:**
  - **A1 (Buổi khóa mất an toàn/bất khả thi):** Nếu buổi khóa `< 2h` không thể tiếp diễn an toàn (ví dụ PT vắng hoặc đóng phòng), hệ thống **không** giả định buổi vẫn hợp lệ; chuyển sang Xử lý Xung đột/Sự cố, hủy không phạt, hoàn lượt PT (`BR-M-06`) và thông báo hội viên.
  - **A2 (Không tìm thấy phương án thay thế khả thi):** Buổi bị ảnh hưởng (ví dụ M05) được ưu tiên đưa vào `waiting_list` + hoàn đủ lượt nếu hủy.
- **Hậu điều kiện:** Biến động được xử lý với mức xáo trộn tối thiểu, `0` vi phạm ràng buộc cứng và bảo toàn quyền đồng ý của hội viên.
- **Yêu cầu & Ca kiểm thử ánh xạ:** `OBJ-05`, `ADM-12`, `SYS-05`, `SYS-13`, `SC-08`, `HC-15`, `HC-20`, `NFR-04`, `TC-10`, `TC-11`, `TC-12`, `[Quyết định mở: OD-07]`.

---

## `UC-BKG-01`: Đặt lịch buổi tập thủ công (PT / Lớp nhóm)

- **Tác nhân:** Chính: `MEMBER`; Phụ: `TRAINER`, `SYSTEM`.
- **Điều kiện tiên quyết:** Hội viên đã xác thực (`accountStatus == ACTIVE`), có gói tập đang hoạt động hỗ trợ loại hình yêu cầu (`BR-M-01`, `BR-M-02`) và có đủ lượt khả dụng (`BR-M-03` cho PT).
- **Luồng chính:**
  1. Hội viên chọn loại hình tập (`PERSONAL_TRAINING` hoặc `GROUP_TRAINING`), ngày, khung giờ `[start, end)`, PT tùy chọn và phòng/lớp tại `/member/scheduling`, gửi `POST /api/v1/bookings` kèm `Idempotency-Key`.
  2. NestJS kiểm tra idempotency, hiệu lực tài khoản/gói bao phủ toàn bộ khoảng `[start, end)` (bao gồm vắt qua nửa đêm `TC-33`) và quyền loại hình tập.
  3. Trong một PostgreSQL transaction, NestJS khóa dòng PT/phòng/sức chứa lớp mục tiêu và dòng gói đang hoạt động của hội viên (ưu tiên gói hợp lệ sắp hết hạn sớm nhất).
  4. NestJS kiểm tra mọi ràng buộc cứng áp dụng (`HC-01`..`HC-20`), tạo booking (`PROPOSED` nếu cần xác nhận theo `OD-03`, hoặc `CONFIRMED` cho lớp nhóm trực tiếp/một phía), giữ `1` lượt PT (`BR-M-04`) và ghi audit log.
  5. API trả về `201 Created` kèm trạng thái booking, `holdExpiresAt` và `version`.
- **Luồng thay thế / Ngoại lệ:**
  - **A1 (Tranh chấp đồng thời cùng PT/Chỗ cuối):** Yêu cầu đồng thời thứ hai thất bại bởi khóa DB/exclusion constraint (`TC-01`, `TC-14`); NestJS rollback sạch và trả về `409 SLOT_CONFLICT` hoặc `409 CAPACITY_FULL` kèm các khung giờ thay thế và nút Tham gia danh sách chờ.
  - **A2 (Gói hết hạn vào ngày tập / giữa buổi):** Trả về `422 MEMBERSHIP_EXPIRED_FOR_SLOT` (`TC-04`).
  - **A3 (Không đủ lượt PT / Tranh chấp 1 lượt cuối đồng thời):** Trả về `422 INSUFFICIENT_PT_CREDITS` (`TC-03`).
- **Hậu điều kiện:** Tồn tại đúng một booking/giữ chỗ hợp lệ với sổ cái lượt nhất quán và `0` chồng lấn tài nguyên.
- **Yêu cầu & Ca kiểm thử ánh xạ:** `MEM-09`, `BR-M-01`..`BR-M-04`, `BR-T-01`..`BR-T-07`, `HC-01`..`HC-20`, `TC-01`..`TC-07`, `TC-12`..`TC-14`, `TC-33`.

---

## `UC-BKG-02`: Hủy buổi tập & Hoàn lượt idempotent

- **Tác nhân:** Chính: `MEMBER` hoặc `ADMIN`; Phụ: `TRAINER`, `SYSTEM`.
- **Điều kiện tiên quyết:** Booking ở trạng thái `REQUESTED`, `PROPOSED`, `WAITLISTED` hoặc `CONFIRMED` (chưa `IN_PROGRESS` hay `COMPLETED`).
- **Luồng chính:**
  1. Tác nhân mở chi tiết booking, xem trước chính sách hoàn/phạt tương ứng thời điểm hủy hiện tại (`>24h`, `2–24h`, `<2h`, `[Quyết định mở: OD-02]`), nhập lý do hủy và gửi `POST /api/v1/bookings/{id}/cancel` kèm `version` và `Idempotency-Key`.
  2. NestJS khóa dòng booking và sổ cái lượt, kiểm tra quyền vai trò (`BR-T-08` chặn PT xóa tùy tiện) và đối chiếu ma trận hoàn lượt Chương XIII.
  3. Trong một transaction duy nhất: chuyển booking sang `CANCELLED`, tất toán sổ cái lượt đúng một lần (`RELEASE`/`REFUND` hoặc `DEDUCT` theo chính sách, bảo vệ bằng ràng buộc duy nhất `BR-M-09`), giải phóng khóa PT/phòng/thiết bị, ghi sự kiện kiểm toán và đẩy tác vụ thăng hạng danh sách chờ (`SYS-07`) + thông báo (`SYS-13`).
- **Luồng thay thế / Ngoại lệ:**
  - **A1 (Yêu cầu hủy lặp / Hội viên & PT hủy đồng thời):** Lời gọi thứ hai gặp idempotency hoặc trạng thái đã hủy; không hoàn lượt lần hai (`TC-15`); nếu hai bên hủy đồng thời, hệ thống ghi kiểm toán cả hai sự kiện và áp dụng quy tắc hoàn toàn bộ lượt có lợi cho hội viên.
  - **A2 (Hủy khi đang Check-in / Đã hoàn thành):** Hệ thống chặn hủy trực tiếp; yêu cầu xác minh trạng thái (nếu `CHECKED_IN`) hoặc chuyển sang khiếu nại (`MEM-20`) nếu đã `COMPLETED`.
- **Hậu điều kiện:** Booking chuyển về trạng thái kết thúc `CANCELLED`, lượt được tất toán đúng một lần, chỗ trống vừa giải phóng kích hoạt danh sách chờ.
- **Yêu cầu & Ca kiểm thử ánh xạ:** `MEM-13`, `BR-M-05`, `BR-M-06`, `BR-M-09`, `BR-T-08`, `SYS-07`, `TC-15`, `[Quyết định mở: OD-02]`.

---

## `UC-BKG-03`: Đổi lịch buổi tập an toàn nguyên tử

- **Tác nhân:** Chính: `MEMBER` hoặc `TRAINER`; Phụ: `ADMIN`, `SYSTEM`.
- **Điều kiện tiên quyết:** Booking ở trạng thái `CONFIRMED`, nằm ngoài vùng khóa `< 2h` (trừ ghi đè của Admin) và người yêu cầu chưa vượt quá giới hạn số lần đổi lịch theo chính sách (`[Quyết định mở: OD-07]`).
- **Luồng chính:**
  1. Tác nhân chọn khung giờ thay thế mục tiêu trên `/member/schedule` hoặc `/trainer/schedule` và gửi `POST /api/v1/bookings/{id}/reschedule` kèm `version` và `Idempotency-Key`.
  2. NestJS kiểm tra gói tập bao phủ toàn bộ khoảng `[start, end)` của khung giờ **mới** (`BR-M-01`) và kiểm tra `HC-01`..`HC-20` cho khung ứng viên.
  3. NestJS tạo bản ghi `schedule_changes` riêng, chuyển booking gốc sang `RESCHEDULE_PENDING` (**giữ nguyên lịch gốc khóa chặt và không xóa**), đồng thời tạo giữ chỗ tạm cho khung mới **mà không** trừ/giữ thêm lượt PT mới.
  4. Khi nhận đủ xác nhận yêu cầu, NestJS thực thi **một ACID transaction duy nhất**: xác nhận khung mới, giải phóng khung cũ, tăng `version`, đánh dấu `schedule_changes = COMPLETED`, ghi audit log và kích hoạt danh sách chờ cho khung cũ vừa trống.
- **Luồng thay thế / Ngoại lệ:**
  - **A1 (Khung mới bị từ chối, hết hạn hoặc đụng đơn nghỉ phép PT đồng thời):** NestJS giải phóng giữ chỗ tạm khung mới, đánh dấu `schedule_changes = FAILED/REJECTED` và khôi phục booking gốc về `CONFIRMED` nếu vẫn hợp lệ (`TC-16`).
  - **A2 (Khung gốc mất hiệu lực giữa chừng):** Hệ thống chuyển sang xử lý sự cố, hủy an toàn, hoàn lượt PT và thông báo hội viên.
- **Hậu điều kiện:** Hội viên không bao giờ mất trắng cả hai lịch; không phát sinh giữ trùng lượt PT.
- **Yêu cầu & Ca kiểm thử ánh xạ:** `MEM-12`, `PT-09`, `BR-M-01`, `BR-M-09`, `TC-16`, `[Quyết định mở: OD-07]`.

---

## `UC-WLT-01`: Thăng hạng danh sách chờ công bằng & Chuyển lượt khi hết hạn

- **Tác nhân:** Chính: `SYSTEM`; Phụ: `MEMBER`, `ADMIN`.
- **Điều kiện tiên quyết:** Một khung giờ trước đó có người đặt trở nên trống (do hủy lịch, hết hạn giữ chỗ hoặc bổ sung sức chứa) và có các mục `waiting_list` phù hợp.
- **Luồng chính:**
  1. Worker danh sách chờ `SYSTEM` (`SYS-07`) truy vấn các yêu cầu `WAITLISTED` khớp chi nhánh, loại hình tập và khung thời gian của chỗ vừa trống.
  2. Lọc loại ứng viên không hợp lệ: gói hết hạn/bảo lưu/đình chỉ, không đủ lượt, trùng lịch khác (`HC-01`) hoặc vượt trần lời mời danh sách chờ đồng thời (`[Quyết định mở: OD-11]`).
  3. Tính điểm ưu tiên $w_1 W + w_2 E + w_3 F + w_4 P$ (phá hòa: thời gian chờ $W$ dài hơn, sau đó `id` tăng dần).
  4. Trong một transaction, chuyển ứng viên hợp lệ đứng đầu từ `WAITLISTED -> PROPOSED`, tạo `booking_hold` có thời hạn (giữ `1` lượt PT) và gửi thông báo mời khẩn (`SYS-13`).
  5. Hội viên chấp nhận qua `/member/waitlist` trước khi hết TTL → `PROPOSED -> CONFIRMED`.
- **Luồng thay thế / Ngoại lệ:**
  - **A1 (Không phản hồi / Lời mời hết hạn):** Hết hạn giữ chỗ (`SYS-14`, `PROPOSED -> EXPIRED`), giải phóng giữ lượt & chỗ, worker tự động chuyển lời mời cho ứng viên xếp hạng kế tiếp.
  - **A2 (Nhiều chỗ trống đồng thời):** Worker chạy ghép cặp đồng thời nhiều chỗ (joint matching) thay vì gán tham lam từng chỗ đơn lẻ nhằm tối đa hóa tổng số lượt ghép được.
  - **A3 (Admin cố đặt trực tiếp vào chỗ đang giữ cho danh sách chờ):** Hệ thống từ chối ghi đè trực tiếp hoặc yêu cầu quy trình thu hồi giữ chỗ có kiểm toán rõ ràng.
- **Hậu điều kiện:** Chỗ trống được phân bổ lại công bằng, minh bạch và không vi phạm ràng buộc cứng.
- **Yêu cầu & Ca kiểm thử ánh xạ:** `OBJ-09`, `MEM-14`, `SYS-07`, `SYS-14`, `NFR-11`, `TC-08`, `TC-35`, `[Quyết định mở: OD-11]`.

---

## `UC-PT-01`: Xin nghỉ phép PT, Phân tích tác động & Phê duyệt

- **Tác nhân:** Chính: `TRAINER`; Phụ: `ADMIN`, `SYSTEM`, `MEMBER`.
- **Điều kiện tiên quyết:** PT có `accountStatus == ACTIVE` và hồ sơ PT đang hoạt động.
- **Luồng chính:**
  1. PT mở `/trainer/leaves` (`PT-05`), chọn khoảng nghỉ `[start, end)` và lý do (ốm/cá nhân/kế hoạch).
  2. Trước khi gửi chính thức, hệ thống truy vấn toàn bộ buổi `PROPOSED` và `CONFIRMED` bị giao cắt (ví dụ 10 buổi) và hiển thị **Xem trước tác động (Impact Preview)** liệt kê hội viên bị ảnh hưởng cùng thời gian còn lại.
  3. PT gửi đơn nghỉ phép (`PENDING_APPROVAL`); Admin nhận thông báo (`ADM-13`).
  4. Admin xem bảng tác động tại `/admin/trainers` / `/admin/conflicts`, phê duyệt đơn và kích hoạt tái tối ưu động cục bộ (`UC-SCH-02`) cho các buổi bị ảnh hưởng.
  5. Đơn nghỉ phép đã duyệt lập tức chặn mọi xếp lịch/đặt lịch thủ công mới trong khoảng đó (`HC-13`, `BR-T-05`, `TC-05`).
- **Luồng thay thế / Ngoại lệ:**
  - **A1 (Nghỉ ốm đột xuất trong ngày `< 2h`):** Admin duyệt nhanh; các buổi khóa `< 2h` vào quy trình ngoại lệ (đổi PT thay thế khi hội viên đồng ý hoặc hủy + hoàn đủ lượt không phạt hội viên, `TC-10`, `TC-26`).
  - **A2 (Hội viên đổi lịch đồng thời lúc duyệt nghỉ phép):** Kiểm tra `version` bắt được race condition; yêu cầu đổi lịch xung đột thất bại sạch sẽ không làm hỏng dữ liệu.
- **Hậu điều kiện:** Đơn nghỉ phép PT được lưu, lịch tương lai tuân thủ `HC-13` và các hội viên bị tác động nhận phương án tối ưu lại hoặc hoàn lượt.
- **Yêu cầu & Ca kiểm thử ánh xạ:** `PT-05`, `ADM-13`, `BR-T-05`, `BR-T-09`, `HC-13`, `TC-05`, `TC-10`.

---

## `UC-FACE-01`: Đồng ý sinh trắc học & Đăng ký mẫu khuôn mặt `[Đặc tả gốc]`

- **Tác nhân:** Chính: `MEMBER`; Phụ: `SYSTEM`.
- **Điều kiện tiên quyết:** Hội viên đã đăng nhập (`accountStatus == ACTIVE`) và truy cập `/member/face-enrollment` qua HTTPS (ngữ cảnh trình duyệt an toàn).
- **Luồng chính:**
  1. Hệ thống hiển thị thông báo quyền riêng tư sinh trắc học tiếng Việt, mục đích xử lý dữ liệu, tóm tắt thời hạn lưu trữ, phiên bản chính sách (`policyVersion`) và phương án thay thế QR/thủ công ngang hàng.
  2. Hội viên đồng ý rõ ràng; NestJS lưu `biometric_consents` (`consentStatus = GRANTED`, dấu thời gian, phiên bản chính sách) và ghi bản ghi kiểm toán.
  3. Hội viên chủ động kích hoạt camera (`getUserMedia({ video })`) và chụp (các) khung hình khuôn mặt theo hướng dẫn.
  4. NestJS chuyển tiếp tạm thời khung hình tới dịch vụ Python Biometric không trạng thái (OpenCV + RetinaFace/MTCNN + Liveness + ArcFace/FaceNet ONNX).
  5. Python kiểm tra đúng một khuôn mặt (`!= 0`, `== 1`), chất lượng ánh sáng/độ nét/che khuất và liveness thụ động/thử thách (`SYS-09`); trích xuất vector embedding chuẩn hóa và trả về `{ embedding, qualityScore, modelVersion, duplicateCheckResult }`.
  6. NestJS mã hóa embedding khi lưu vào `face_templates`, gắn `consentId` và `modelVersion`, loại bỏ ảnh gốc mặc định, kích hoạt template (đồng thời thu hồi template hoạt động cũ nếu đăng ký lại), ghi sự kiện kiểm toán (không chứa embedding gốc) và dừng toàn bộ `MediaStreamTrack` của trình duyệt khi hoàn tất/unmount.
- **Luồng thay thế / Ngoại lệ:**
  - **A1 (Hội viên từ chối đồng ý):** Không mở chụp camera; hội viên tiếp tục dùng điểm danh QR/thủ công bình thường.
  - **A2 (Từ chối quyền camera / Không có camera / Ngữ cảnh không an toàn):** UI xử lý êm ái và hiển thị phương án QR/thủ công không cản trở việc tập luyện.
  - **A3 (Không có mặt / Nhiều mặt / Kém chất lượng / Che mặt / Giả mạo):** Python từ chối kèm mã lý do máy đọc (`NO_FACE`, `MULTIPLE_FACES`, `POOR_QUALITY`, `LIVENESS_FAIL`); UI hướng dẫn chụp lại rõ ràng; tuyệt đối không kích hoạt template chưa hoàn chỉnh.
  - **A4 (Khuôn mặt gần trùng khớp tài khoản khác):** Hệ thống trả cờ `409 MANUAL_VERIFICATION_REQUIRED` để Admin kiểm tra thủ công—**không bao giờ** tự động gộp tài khoản.
  - **A5 (Rớt mạng giữa chừng khi đăng ký):** Giao dịch đăng ký chưa hoàn tất được rollback và không bao giờ được kích hoạt.
- **Hậu điều kiện:** Hội viên có đúng một `face_template` hoạt động đã mã hóa gắn với `consentId` và `modelVersion` hợp lệ.
- **Yêu cầu & Ca kiểm thử ánh xạ:** `MEM-04`, `ADM-21`, `SYS-08`, `SYS-09`, `SYS-19`, `TC-20`, `TC-23`, `TC-37`, `[Quyết định mở: OD-08]`.

---

## `UC-FACE-02`: Rút đồng ý sinh trắc học & Thu hồi mẫu khuôn mặt

- **Tác nhân:** Chính: `MEMBER`; Phụ: `SYSTEM`, `ADMIN`.
- **Điều kiện tiên quyết:** Hội viên hiện đang có `consentStatus == GRANTED` (có hoặc chưa có `face_template` hoạt động).
- **Luồng chính:**
  1. Hội viên mở `/member/face-enrollment` hoặc `/member/profile` và chọn **Rút đồng ý sinh trắc học** (`MEM-21`).
  2. Hệ thống xác nhận tác động (điểm danh khuôn mặt dừng ngay lập tức; điểm danh QR/thủ công vẫn hoạt động bình thường) và tiếp nhận yêu cầu kèm `Idempotency-Key`.
  3. Trong một transaction, NestJS cập nhật `biometric_consents` (`consentStatus = WITHDRAWN`, `withdrawnAt`), lập tức thu hồi/vô hiệu hóa mọi `face_templates` đang hoạt động (và lập lịch xóa theo chính sách tại `[Quyết định mở: OD-08]`) và ghi nhật ký kiểm toán bất biến.
  4. Mọi lượt quét khuôn mặt tại kiosk sau đó cho hội viên này bị chặn ngay trước khi so khớp sinh trắc học (`TC-29`).
- **Luồng thay thế / Ngoại lệ:**
  - **A1 (Hội viên đăng ký lại về sau):** Hội viên phải tạo bản ghi `biometric_consents` mới theo `policyVersion` hiện hành và chạy lại `UC-FACE-01`.
- **Hậu điều kiện:** Mẫu sinh trắc học đang hoạt động bị vô hiệu hóa ngay lập tức; hội viên vẫn ra vào phòng tập liên tục qua QR/thủ công.
- **Yêu cầu & Ca kiểm thử ánh xạ:** `MEM-21`, `ADM-21`, `SYS-19`, `TC-29`, `[Quyết định mở: OD-08]`.

---

## `UC-ATT-01`: Điểm danh khuôn mặt 1:1 tại Kiosk & Điểm danh buổi tập độc lập `[Đặc tả gốc]`

- **Tác nhân:** Chính: `MEMBER`; Phụ: `SYSTEM`, `ADMIN` (kiosk/lễ tân), `TRAINER`.
- **Điều kiện tiên quyết:** Thiết bị camera kiosk đã được xác thực (`ADM-14`) và đồng bộ thời gian NTP/máy chủ.
- **Luồng chính:**
  1. Tại `/kiosk`, Hội viên quét Mã/QR Hội viên để khai báo danh tính (chế độ MVP 1:1).
  2. NestJS kiểm tra `consentStatus == GRANTED` và có `face_template` hoạt động tương thích (`modelVersion` khớp, `TC-37`).
  3. Kiosk chụp khung hình trực tiếp và gọi dịch vụ Python Biometric: kiểm tra chất lượng (`1` khuôn mặt rõ) → kiểm tra thực thể sống chống giả mạo (`livenessStatus == PASS`, `SYS-09`) → tính độ tương đồng cosine 1:1 với template hội viên (`SYS-08`).
  4. Độ tương đồng `>= highThreshold` (`0.75` minh họa, `[Quyết định mở: OD-08]`) cho ra `recognitionStatus = VERIFIED`.
  5. **Phân quyền vào cửa độc lập (`SYS-10`):** NestJS kiểm tra `accountStatus == ACTIVE`, `membershipStatus == ACTIVE`, quyền truy cập chi nhánh, giờ mở cửa chi nhánh và mật độ cơ sở hiện tại `< branchCapacity`.
  6. **Chống lặp & Điểm danh phòng gym (`SYS-11`):** Nếu không có lượt quét trùng trong thời gian cooldown (`TC-22`) và chưa có lượt tập đang mở, NestJS ghi `gym_attendances` (`CHECKED_IN`, dấu thời gian máy chủ). (Nếu đã có lượt đang mở và hội viên chọn check-out, ghi `CHECKED_OUT`, `MEM-16`.)
  7. **Đánh giá điểm danh buổi tập độc lập:** NestJS truy vấn các buổi PT/Lớp nhóm đã xác nhận của hội viên tại chi nhánh này:
     - Nếu đến trong khoảng `-15m` đến `+5m` quanh `start_time`: ghi `session_attendances = PRESENT` và chuyển booking `CONFIRMED -> CHECKED_IN`.
     - Nếu đến trong khoảng `+5m` đến `+15m`: ghi `session_attendances = LATE` (`TC-25`) và chuyển booking `CONFIRMED -> CHECKED_IN`.
     - Nếu không có buổi tập hoặc đến quá sớm (ví dụ `16:00` cho buổi PT `18:00`): chỉ ghi **Điểm danh phòng gym**; giữ nguyên buổi PT chưa điểm danh.
- **Luồng thay thế / Ngoại lệ:**
  - **A1 (Giả mạo / Ảnh in / Phát lại trên màn hình):** `livenessStatus = FAIL` → từ chối cứng, ghi bất thường bảo mật vào `recognition_events`, cảnh báo Admin (`TC-20`).
  - **A2 (Khớp mặt nhưng gói không hợp lệ / Đình chỉ / Sai chi nhánh / Gym đầy):** `recognitionStatus = VERIFIED` nhưng Phân quyền vào cửa thất bại → `gymAttendanceStatus = DENIED` kèm lý do chính xác (`TC-21`, hàng đợi vào cửa Chương XIV).
  - **A3 (Điểm mơ hồ `0.55–0.75` / Song sinh):** `recognitionStatus = AMBIGUOUS` → yêu cầu xác minh bổ sung (mã PIN/lễ tân xác nhận, `TC-28`).
  - **A4 (Không khớp `< 0.55` / Không có mặt / Nhiều mặt):** Từ chối xác thực (`TC-19`, `TC-23`), nhắc thử lại hoặc dùng dự phòng.
  - **A5 (Camera ngoại tuyến / Đã rút đồng ý / Dịch vụ sinh trắc lỗi):** Tự động chuyển sang **Dự phòng QR hoặc Thủ công có phân quyền** (`TC-24`, `TC-29`).
  - **A6 (Quét lặp trong thời gian cooldown):** Trả về idempotent bản ghi check-in hiện có mà không tạo bản ghi trùng (`TC-22`).
  - **A7 (Đến muộn `> +15m`):** Đánh dấu `PENDING_VERIFICATION` để PT/Admin rà soát (`[Quyết định mở: OD-09]`).
- **Hậu điều kiện:** Trạng thái điểm danh chính xác, truy vết được, không trùng lặp và duy trì tách biệt nghiêm ngặt giữa danh tính, quyền vào, lượt phòng gym và buổi tập.
- **Yêu cầu & Ca kiểm thử ánh xạ:** `OBJ-06`, `OBJ-07`, `MEM-15`, `MEM-16`, `SYS-08`..`SYS-12`, `TC-18`..`TC-28`, `TC-37`, `[Quyết định mở: OD-08]`, `[Quyết định mở: OD-09]`, `[Quyết định mở: OD-12]`.

---

## `UC-ATT-02`: Gửi khiếu nại điểm danh & Giải quyết có kiểm toán

- **Tác nhân:** Chính: `MEMBER`; Phụ: `ADMIN`, `TRAINER`, `SYSTEM`.
- **Điều kiện tiên quyết:** Phát sinh bản ghi điểm danh, thiếu check-out (`TC-27`), đánh nhầm `NO_SHOW`, PT vắng mặt (`TC-26`) hoặc nhận diện nhầm.
- **Luồng chính:**
  1. Hội viên mở `/member/disputes` (`MEM-20`), chọn bản ghi `gym_attendance` hoặc `session_attendance` liên quan, chọn nhóm khiếu nại (nhận diện nhầm, PT vắng mặt, lỗi kiosk, trừ sai lượt) và gửi giải trình.
  2. Hệ thống tạo phiếu `attendance_disputes` (`OPEN`) và thông báo Admin (`ADM-16`) (và PT nếu liên quan buổi tập).
  3. Admin rà soát tại `/admin/disputes`, đối chiếu `recognition_events` liên quan (điểm số, liveness, dấu thời gian—không có ảnh gốc), `gym_attendances`, `session_attendances` và ghi chú sự cố của PT.
  4. Admin phê duyệt hoặc từ chối khiếu nại kèm ghi chú giải quyết bắt buộc.
  5. Trong một transaction, NestJS cập nhật `attendance_disputes` (`RESOLVED_APPROVED` hoặc `RESOLVED_REJECTED`), điều chỉnh `session_attendance` (ví dụ `ABSENT -> EXCUSED`) và hoàn lượt idempotent (`REFUND`) nếu phù hợp (`BR-M-09`), ghi nhật ký kiểm toán bất biến (`NFR-06`) và thông báo hội viên.
- **Luồng thay thế / Ngoại lệ:**
  - **A1 (Xác nhận PT vắng mặt):** Hệ thống đánh dấu hội viên `EXCUSED`, không trừ lượt (hoặc hoàn lại nếu đã trừ) và ghi sự cố vắng mặt của PT (`TC-26`).
  - **A2 (Hội viên muốn hủy buổi đã hoàn thành):** Chuyển hướng sang luồng gửi khiếu nại `UC-ATT-02`.
- **Hậu điều kiện:** Khiếu nại được giải quyết minh bạch kèm đầy đủ vết kiểm toán và không phát sinh điều chỉnh lượt trùng lặp.
- **Yêu cầu & Ca kiểm thử ánh xạ:** `MEM-20`, `PT-13`, `PT-17`, `ADM-15`, `ADM-16`, `BR-M-09`, `NFR-06`, `TC-26`, `TC-27`.
