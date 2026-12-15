# 02 — Danh mục Yêu cầu Nghiệp vụ (Business Requirements Catalog)

> **Mục đích:** Danh mục chuẩn bảo toàn 100% mọi mã định danh yêu cầu từ [`source/business-specification.md`](source/business-specification.md): `OBJ-01`..`OBJ-10`, `MEM-01`..`MEM-21`, `PT-01`..`PT-17`, `ADM-01`..`ADM-21`, `SYS-01`..`SYS-19` và `NFR-01`..`NFR-13` (**tổng cộng 101 yêu cầu**).  
> **Quy tắc:** Tuyệt đối không lược bỏ, đổi tên hoặc tự ý thay đổi mã yêu cầu gốc. Mọi điểm mờ chính sách đều gắn thẻ `[Quyết định mở: OD-xx]` và theo dõi tại [`25-open-decisions.md`](25-open-decisions.md).

---

## 1. Mục tiêu Nghiệp vụ (`OBJ-01`..`OBJ-10`)

| Mã ID | Nguyên văn tiếng Việt | Yêu cầu vận hành chi tiết | Nguồn gốc | Mức ưu tiên | Giai đoạn mục tiêu | Quy tắc / Quyết định liên kết |
| --- | --- | --- | --- | --- | --- | --- |
| `OBJ-01` | Giảm trùng lịch | Loại bỏ xung đột xếp lịch giữa hội viên, huấn luyện viên, phòng tập và thiết bị đặt trước (`0` vi phạm cứng). | `[Đặc tả gốc]` | MVP | 4, 5, 9, 10 | `HC-01`, `HC-02`, `HC-08`, `HC-09`, `NFR-05` |
| `OBJ-02` | Tối ưu thời gian PT | Tối đa hóa hiệu suất làm việc của PT trong phạm vi ca làm, giới hạn giờ và thời gian nghỉ giữa buổi đồng thời giảm khoảng chờ trống. | `[Đặc tả gốc]` | MVP | 5, 6, 10 | `BR-T-02`..`BR-T-04`, `SC-04`, `SC-05`, `[Quyết định mở: OD-04]` |
| `OBJ-03` | Tăng tỷ lệ đáp ứng nguyện vọng | Nâng cao tỷ lệ đáp ứng yêu cầu và mức hài lòng về khung giờ ưu tiên, PT yêu thích và mức khớp chuyên môn. | `[Đặc tả gốc]` | MVP | 4, 5, 10 | `SC-01`..`SC-03`, `SC-06`, `[Quyết định mở: OD-05]` |
| `OBJ-04` | Hạn chế quá tải | Ngăn quá tải tại phòng tập, khung giờ cao điểm và công suất vào cửa cơ sở. | `[Đặc tả gốc]` | MVP | 3, 5, 7, 9 | `HC-08`, `SC-07`, `SYS-16`, `TC-13`, `TC-40` |
| `OBJ-05` | Tự động xử lý thay đổi và hủy lịch | Tự động hóa tái tối ưu động, đổi lịch nguyên tử an toàn, thăng hạng danh sách chờ và quy tắc hoàn lượt khi xảy ra biến động. | `[Đặc tả gốc]` | MVP | 4, 5, 9, 10 | `SYS-05`, `SYS-07`, `SC-08`, `[Quyết định mở: OD-02]`, `[Quyết định mở: OD-07]` |
| `OBJ-06` | Điểm danh khuôn mặt | Hỗ trợ check-in nhận diện khuôn mặt 1:1 nhanh, dựa trên đồng thuận, kèm dự phòng QR/thủ công. | `[Đặc tả gốc]` | MVP | 7, 9, 10 | `MEM-04`, `MEM-15`, `MEM-21`, `[Quyết định mở: OD-08]` |
| `OBJ-07` | Hạn chế gian lận | Hạn chế vào cửa trái phép và giả mạo thông qua kiểm tra liveness, kiểm tra quyền vào cửa và xác thực buổi tập riêng biệt. | `[Đặc tả gốc]` | MVP | 7, 9, 10 | `SYS-09`, `SYS-10`, `TC-20`, `TC-21` |
| `OBJ-08` | Dự báo nhu cầu | Dự báo mật độ phòng tập và rủi ro vắng mặt buổi tập bằng mô hình ML đóng vai trò tín hiệu mềm tư vấn. | `[Đặc tả gốc]` | Nâng cao | 8 (mock UI), 11 (ML) | `SYS-15`, `TC-36`, `TC-40` `[Mở rộng tương lai]` |
| `OBJ-09` | Đảm bảo công bằng | Đảm bảo cân bằng tải công việc PT và công bằng tiếp cận/ưu tiên danh sách chờ hội viên qua các chu kỳ luân chuyển. | `[Đặc tả gốc]` | MVP | 5, 8, 10 | `SC-04`, `NFR-11`, `TC-35`, `[Quyết định mở: OD-11]` |
| `OBJ-10` | Giảm thao tác thủ công của admin | Giảm khối lượng xếp lịch, xử lý xung đột và đối soát thủ công của quản trị viên nhờ tự động hóa và dashboard điều khiển. | `[Đặc tả gốc]` | MVP | 5, 8, 9, 10 | `ADM-09`..`ADM-13`, `SYS-04`, `SYS-14` |

---

## 2. Yêu cầu phía Hội viên (`MEM-01`..`MEM-21`)

| Mã ID | Nguyên văn tiếng Việt | Yêu cầu vận hành chi tiết | Nguồn gốc | Mức ưu tiên | Giai đoạn mục tiêu | Quy tắc / Quyết định liên kết |
| --- | --- | --- | --- | --- | --- | --- |
| `MEM-01` | Đăng ký, đăng nhập | Hội viên có thể đăng ký tài khoản, đăng nhập an toàn và làm mới/thu hồi phiên đăng nhập. | `[Đặc tả gốc]` | MVP | 2, 9 | `accountStatus`, RBAC (`TC-30`) |
| `MEM-02` | Quản lý hồ sơ | Hội viên có thể xem và cập nhật thông tin hồ sơ cá nhân (họ tên, liên hệ, thông tin khẩn cấp, chi nhánh ưu tiên). | `[Đặc tả gốc]` | MVP | 3, 9 | `BR-M-08` (hạn chế khi bị đình chỉ) |
| `MEM-03` | Đăng ký và gia hạn gói | Hội viên có thể duyệt gói tập, đăng ký mới, gia hạn, yêu cầu bảo lưu và xem số lượt PT còn lại cùng thời hạn hiệu lực. | `[Đặc tả gốc]` | MVP | 3, 9 | `BR-M-01`..`BR-M-10`, `TC-32`, `[Quyết định mở: OD-01]` |
| `MEM-04` | Đăng ký khuôn mặt | Hội viên có thể xem thông báo quyền riêng tư sinh trắc học, cấp đồng ý theo phiên bản chính sách, chụp khung hình khuôn mặt và kích hoạt/đăng ký lại template khuôn mặt. | `[Đặc tả gốc]` | MVP | 7, 9, 10 | `UC-FACE-01`, `consentStatus`, `[Quyết định mở: OD-08]` |
| `MEM-05` | Khai báo mục tiêu | Hội viên có thể khai báo mục tiêu tập luyện (ví dụ: tăng cơ, giảm mỡ, phục hồi, sức bền) phục vụ ghép cặp PT. | `[Đặc tả gốc]` | MVP | 3, 4, 9 | `HC-10`, `SC-03`, Matching Score |
| `MEM-06` | Khai báo thời gian rảnh | Hội viên có thể khai báo các khung giờ rảnh bắt buộc theo tuần (`[start, end)`), giờ ưu tiên (mềm), thời lượng buổi, tần suất tuần và khoảng nghỉ giữa các buổi. | `[Đặc tả gốc]` | MVP | 4, 9 | `HC-04`, `HC-18`, `HC-19`, `SC-01`, `SC-06` |
| `MEM-07` | Chọn PT yêu thích | Hội viên có thể chọn PT yêu thích và bật/tắt rõ ràng việc cho phép đổi PT thay thế và xếp vào giờ ngoài khung ưu tiên (nhưng vẫn thuộc giờ rảnh). | `[Đặc tả gốc]` | MVP | 4, 9 | `HC-20`, `SC-02` |
| `MEM-08` | Yêu cầu tự động xếp lịch | Hội viên có thể gửi yêu cầu tự động xếp lịch tuần đa ràng buộc nêu rõ số buổi/tuần, loại hình tập, thời lượng, mục tiêu và tùy chọn ưu tiên. | `[Đặc tả gốc]` | MVP | 4, 9, 10 | `UC-SCH-01`, `HC-01`..`HC-20`, `SC-01`..`SC-08` |
| `MEM-09` | Đặt lịch thủ công | Hội viên có thể tìm kiếm và đặt thủ công khung giờ PT hoặc Lớp nhóm khả dụng kèm kiểm tra thời gian thực ràng buộc cứng và lượt PT. | `[Đặc tả gốc]` | MVP | 4, 9 | `BR-M-01`..`BR-M-04`, `TC-01`..`TC-04`, `TC-13`, `TC-14` |
| `MEM-10` | Xem lịch đề xuất | Hội viên có thể xem chi tiết lịch đề xuất (`PROPOSED`), thời gian đếm ngược giữ chỗ, phân rã Matching Score và lý do cho các yêu cầu chưa xếp được. | `[Đặc tả gốc]` | MVP | 4, 9 | `NFR-10`, `TC-08`, `TC-39` |
| `MEM-11` | Xác nhận hoặc từ chối | Hội viên có thể xác nhận hoặc từ chối buổi đề xuất trước khi hết hạn hold TTL (đảm bảo idempotent). | `[Đặc tả gốc]` | MVP | 4, 9 | `bookingStatus`, `TC-39`, `[Quyết định mở: OD-03]` |
| `MEM-12` | Yêu cầu đổi lịch | Hội viên có thể yêu cầu đổi lịch nguyên tử cho buổi đã xác nhận trong khi vẫn giữ lịch gốc cho đến khi lịch mới được xác nhận. | `[Đặc tả gốc]` | MVP | 4, 9 | `RESCHEDULE_PENDING`, `TC-16`, `[Quyết định mở: OD-07]` |
| `MEM-13` | Hủy lịch | Hội viên có thể hủy buổi ở trạng thái yêu cầu, đề xuất hoặc đã xác nhận theo ma trận hoàn lượt/phạt theo mốc thời gian. | `[Đặc tả gốc]` | MVP | 4, 9 | `BR-M-06`, `BR-M-09`, `TC-15`, `[Quyết định mở: OD-02]` |
| `MEM-14` | Tham gia danh sách chờ | Hội viên có thể đăng ký vào danh sách chờ, xem vị trí/trạng thái ưu tiên, chấp nhận/từ chối lời mời hoặc rời danh sách chờ. | `[Đặc tả gốc]` | MVP | 4, 9 | `SYS-07`, `TC-08`, `TC-35`, `[Quyết định mở: OD-11]` |
| `MEM-15` | Check-in khuôn mặt | Hội viên có thể check-in tại kiosk/lễ tân qua xác thực khuôn mặt 1:1 + liveness, hoặc dùng QR/thủ công khi sinh trắc học không khả dụng hoặc không đồng ý sử dụng. | `[Đặc tả gốc]` | MVP | 7, 9, 10 | `UC-ATT-01`, `TC-18`..`TC-24`, `TC-28` |
| `MEM-16` | Check-out | Hội viên có thể ghi nhận check-out khi rời phòng gym qua kiosk hoặc lễ tân để đóng lượt tập đang mở. | `[Đặc tả gốc]` | MVP | 7, 9 | `gymAttendanceStatus`, `TC-27` |
| `MEM-17` | Xem lịch sử tập | Hội viên có thể xem lịch sử vào/ra phòng gym, trạng thái điểm danh buổi tập (`PRESENT`, `LATE`, `ABSENT`, `EXCUSED`) và các buổi đã hoàn thành. | `[Đặc tả gốc]` | MVP | 7, 9 | Tách bạch `gym_attendances` và `session_attendances` |
| `MEM-18` | Đánh giá PT | Hội viên có thể chấm điểm và đánh giá PT sau buổi tập hoàn thành; điểm đánh giá cập nhật vào tính toán Matching Score tương lai. | `[Đặc tả gốc]` | MVP | 4, 6, 9 | Matching Score (trọng số đánh giá `0.10`) |
| `MEM-19` | Nhận thông báo | Hội viên nhận thông báo kịp thời về lịch đề xuất, nhắc hết hạn giữ chỗ, xác nhận, đổi lịch, lời mời danh sách chờ, hủy lịch và khiếu nại. | `[Đặc tả gốc]` | MVP | 4, 7, 9 | `SYS-13` (transactional outbox) |
| `MEM-20` | Khiếu nại điểm danh | Hội viên có thể gửi khiếu nại điểm danh (nhận diện sai, kiosk lỗi, PT vắng mặt, trừ nhầm lượt PT) và theo dõi tiến độ giải quyết. | `[Đặc tả gốc]` | MVP | 7, 9 | `ADM-16`, `TC-26` |
| `MEM-21` | Rút đồng ý sinh trắc học | Hội viên có thể rút đồng ý sinh trắc học bất kỳ lúc nào, vô hiệu hóa ngay lập tức template khuôn mặt đang hoạt động và chuyển sang điểm danh QR/thủ công. | `[Đặc tả gốc]` | MVP | 7, 9 | `consentStatus`, `TC-29`, `[Quyết định mở: OD-08]` |

---

## 3. Yêu cầu phía Huấn luyện viên (`PT-01`..`PT-17`)

| Mã ID | Nguyên văn tiếng Việt | Yêu cầu vận hành chi tiết | Nguồn gốc | Mức ưu tiên | Giai đoạn mục tiêu | Quy tắc / Quyết định liên kết |
| --- | --- | --- | --- | --- | --- | --- |
| `PT-01` | Đăng nhập | Huấn luyện viên có thể xác thực an toàn và truy cập Cổng Huấn luyện viên (`/trainer/*`). | `[Đặc tả gốc]` | MVP | 2, 9 | RBAC (`TC-30`) |
| `PT-02` | Quản lý hồ sơ chuyên môn | PT có thể quản lý chuyên môn, kinh nghiệm, chứng chỉ (kèm ngày hết hạn), mục tiêu hỗ trợ và chi nhánh phụ trách. | `[Đặc tả gốc]` | MVP | 3, 6, 9 | `BR-T-06`, `HC-10` |
| `PT-03` | Khai báo ca làm | PT có thể khai báo ca làm định kỳ và ca gãy (khoảng `[start, end)`); hệ thống kiểm tra tác động lên các buổi đã xếp. | `[Đặc tả gốc]` | MVP | 6, 9 | `BR-T-02`, `BR-T-09`, `HC-05` |
| `PT-04` | Khai báo thời gian bận | PT có thể đánh dấu khung giờ bận / nghỉ giữa ca để chặn xếp lịch trong khoảng đó. | `[Đặc tả gốc]` | MVP | 6, 9 | `BR-T-01`, `BR-T-02`, `HC-05` |
| `PT-05` | Xin nghỉ phép | PT có thể gửi đơn xin nghỉ phép (ốm/cá nhân/kế hoạch); hệ thống hiển thị trước toàn bộ buổi tương lai bị ảnh hưởng trước khi gửi/duyệt. | `[Đặc tả gốc]` | MVP | 6, 9 | `BR-T-05`, `HC-13`, `TC-05`, `TC-10` |
| `PT-06` | Xem lịch phân công | PT có thể xem lịch phân công PT và Lớp nhóm theo ngày/tuần kèm trạng thái, phòng, thiết bị và thông tin hội viên. | `[Đặc tả gốc]` | MVP | 6, 9 | Chế độ xem lịch FullCalendar |
| `PT-07` | Xác nhận lịch | PT có thể xác nhận buổi tập đề xuất (`PROPOSED`) trong thời hạn giữ chỗ. | `[Đặc tả gốc]` | MVP | 6, 9 | `bookingStatus`, `[Quyết định mở: OD-03]` |
| `PT-08` | Từ chối có lý do | PT có thể từ chối buổi tập đề xuất bằng cách cung cấp lý do chuẩn bắt buộc; từ chối nhiều lần sẽ cảnh báo Admin. | `[Đặc tả gốc]` | MVP | 6, 9 | Ngoại lệ Chương V, `SYS-12` |
| `PT-09` | Yêu cầu đổi lịch | PT có thể gửi yêu cầu đổi lịch một buổi đã xác nhận mà không được phép tự ý xóa trực tiếp (`BR-T-08`), kích hoạt luồng đổi lịch/tái tối ưu an toàn. | `[Đặc tả gốc]` | MVP | 6, 9 | `BR-T-08`, `SYS-05`, `[Quyết định mở: OD-07]` |
| `PT-10` | Xem hội viên phụ trách | PT có thể xem danh sách hội viên được phân công, mục tiêu tập, lịch sử buổi tập và các buổi còn lại. | `[Đặc tả gốc]` | MVP | 6, 9 | Phân quyền cấp đối tượng (`TC-30`) |
| `PT-11` | Theo dõi tiến độ | PT có thể ghi nhận và xem lại ghi chú tiến độ tập luyện, chỉ số và nhận xét sau mỗi buổi cho từng hội viên. | `[Đặc tả gốc]` | MVP | 6, 9 | Liên tục huấn luyện Hội viên–PT |
| `PT-12` | Xác nhận hoàn thành | PT có thể bắt đầu buổi tập đã check-in (`IN_PROGRESS`) và đánh dấu `COMPLETED`, kích hoạt trừ lượt PT idempotent. | `[Đặc tả gốc]` | MVP | 6, 9 | `BR-M-05`, `BR-M-09`, `bookingStatus` |
| `PT-13` | Báo cáo vắng mặt | PT có thể báo cáo hội viên vắng mặt (`NO_SHOW`) sau hết thời gian ân hạn kèm xác minh, hoặc báo vắng khẩn cấp của chính PT (`TC-26`). | `[Đặc tả gốc]` | MVP | 6, 9 | `TC-25`, `TC-26`, `[Quyết định mở: OD-09]` |
| `PT-14` | Đề xuất lịch tiếp theo | PT có thể gợi ý khung giờ/nhịp độ tập tiếp theo cho hội viên đang phụ trách. | `[Đặc tả gốc]` | MVP | 6, 9 | Tín hiệu mềm cho xếp lịch |
| `PT-15` | Đăng ký dạy lớp nhóm | PT có thể đăng ký hoặc quản lý các lớp tập nhóm phù hợp với chứng chỉ bắt buộc. | `[Đặc tả gốc]` | MVP | 6, 9 | `BR-T-06`, `HC-08`, `[Quyết định mở: OD-10]` |
| `PT-16` | Xem tải công việc | PT có thể xem số giờ dạy ngày/tuần so với hạn mức, chuỗi buổi liên tiếp, tỷ lệ sử dụng và mức tuân thủ nghỉ giữa buổi. | `[Đặc tả gốc]` | MVP | 6, 9 | `BR-T-03`, `BR-T-04`, `[Quyết định mở: OD-04]` |
| `PT-17` | Báo cáo sự cố | PT có thể ghi nhận sự cố vận hành (đi muộn, hỏng thiết bị, đóng phòng khẩn cấp, chấn thương hội viên) để Admin xử lý. | `[Đặc tả gốc]` | MVP | 6, 9 | Ngoại lệ Chương V & XIV, `ADM-12` |

---

## 4. Yêu cầu phía Quản trị viên (`ADM-01`..`ADM-21`)

| Mã ID | Nguyên văn tiếng Việt | Yêu cầu vận hành chi tiết | Nguồn gốc | Mức ưu tiên | Giai đoạn mục tiêu | Quy tắc / Quyết định liên kết |
| --- | --- | --- | --- | --- | --- | --- |
| `ADM-01` | Quản lý hội viên | Admin có thể tạo, xem, cập nhật, bảo lưu, đình chỉ, kích hoạt lại hoặc đóng tài khoản/gói hội viên kèm kiểm tra nghĩa vụ trước khi đóng. | `[Đặc tả gốc]` | MVP | 3, 9 | `accountStatus`, `membershipStatus`, `BR-M-07`, `BR-M-08` |
| `ADM-02` | Quản lý PT | Admin có thể tiếp nhận, cập nhật, xác thực chứng chỉ, thiết lập giới hạn tải công việc hoặc ngừng hoạt động PT (loại PT nghỉ việc khỏi lần xếp sau). | `[Đặc tả gốc]` | MVP | 3, 9 | `BR-T-01`..`BR-T-10`, `[Quyết định mở: OD-04]` |
| `ADM-03` | Quản lý gói | Admin có thể tạo/tạo phiên bản gói hội viên (thời hạn, loại hình cho phép, số lượt PT, giá) mà không ảnh hưởng giao dịch cũ. | `[Đặc tả gốc]` | MVP | 3, 9 | `BR-M-10`, `[Quyết định mở: OD-01]` |
| `ADM-04` | Quản lý giao dịch | Admin có thể tra cứu thanh toán, bút toán sổ cái lượt PT, hoàn tiền và đối soát sự cố rớt mạng thanh toán không tạo bản ghi trùng. | `[Đặc tả gốc]` | MVP | 3, 9 | `BR-M-09`, `TC-15`, `TC-32` |
| `ADM-05` | Quản lý phòng | Admin có thể quản lý phòng tập, loại phòng, sức chứa, giờ mở phòng và khung bảo trì (`HC-14`), đánh giá tác động khi giảm sức chứa. | `[Đặc tả gốc]` | MVP | 3, 9 | `HC-08`, `HC-14`, `TC-12`, Chương XIV |
| `ADM-06` | Quản lý thiết bị | Admin có thể quản lý thiết bị đặt trước so với dùng chung, trạng thái (hoạt động/hỏng/bảo trì) và phân bổ theo chi nhánh. | `[Đặc tả gốc]` | MVP | 3, 9 | `HC-09`, Chương XIV |
| `ADM-07` | Cấu hình giờ mở cửa | Admin có thể cấu hình giờ mở cửa chi nhánh và ngày nghỉ lễ; mọi thay đổi kích hoạt đánh giá tác động lên lịch hiện có. | `[Đặc tả gốc]` | MVP | 3, 9 | `HC-03`, `SYS-05` |
| `ADM-08` | Cấu hình quy tắc xếp lịch | Admin có thể cấu hình trọng số ràng buộc mềm (`SC-01`..`SC-08`), trọng số Matching Score, vùng khóa lịch, thời gian nghỉ giữa buổi và thời hạn chạy bộ giải. | `[Đặc tả gốc]` | MVP | 5, 9 | `[Quyết định mở: OD-04]`, `[Quyết định mở: OD-05]`, `[Quyết định mở: OD-07]` |
| `ADM-09` | Khởi chạy tối ưu | Admin có thể khởi chạy phiên tối ưu tuần hoặc cục bộ, chọn thuật toán (`CP_SAT` hoặc `GREEDY`), khung thời gian và chi nhánh. | `[Đặc tả gốc]` | MVP | 5, 9, 10 | `SYS-04`, `SYS-05`, `solverJobStatus`, `solverResultStatus` |
| `ADM-10` | Phê duyệt lịch | Admin có thể rà soát phiên bản lịch đề xuất, chỉ số bộ giải và lý do chưa xếp, sau đó công bố nguyên tử (kèm kiểm tra phiên bản snapshot). | `[Đặc tả gốc]` | MVP | 5, 9 | `TC-09`, `TC-11`, `TC-17`, `NFR-10` |
| `ADM-11` | Điều chỉnh lịch | Admin có thể chỉnh sửa thủ công hoặc khóa/mở khóa buổi tập; hệ thống từ chối mọi chỉnh sửa tạo vi phạm ràng buộc cứng (`TC-38`). | `[Đặc tả gốc]` | MVP | 5, 9 | `HC-01`..`HC-20`, `HC-15`, `TC-38` |
| `ADM-12` | Xử lý xung đột | Admin có thể phân loại và xử lý xung đột lịch, đề xuất bị từ chối, yêu cầu không xếp được và sự cố an toàn trên lịch khóa qua Trung tâm Xung đột. | `[Đặc tả gốc]` | MVP | 5, 9 | `HC-15`, Chương IX & XIV |
| `ADM-13` | Duyệt nghỉ phép | Admin có thể xem trước tác động các buổi bị ảnh hưởng và phê duyệt/từ chối đơn nghỉ phép PT, tùy chọn kích hoạt tái tối ưu cục bộ. | `[Đặc tả gốc]` | MVP | 6, 9 | `PT-05`, `TC-05`, `TC-10` |
| `ADM-14` | Quản lý camera | Admin có thể đăng ký, xác thực, giám sát trạng thái/đồng bộ thời gian và vô hiệu hóa thiết bị camera kiosk. | `[Đặc tả gốc]` | MVP | 7, 9 | Chương XVIII, `TC-24` |
| `ADM-15` | Xử lý điểm danh bất thường | Admin có thể kiểm tra các nỗ lực giả mạo sinh trắc học, điểm mơ hồ, thiếu check-out và các lượt vào cửa bị từ chối. | `[Đặc tả gốc]` | MVP | 7, 9 | `SYS-12`, `TC-20`, `TC-27`, `TC-28` |
| `ADM-16` | Giải quyết khiếu nại | Admin có thể điều tra khiếu nại điểm danh của hội viên, điều chỉnh bản ghi điểm danh/lượt PT kèm lý do bắt buộc và vết kiểm toán. | `[Đặc tả gốc]` | MVP | 7, 9 | `MEM-20`, `NFR-06` |
| `ADM-17` | Theo dõi công suất | Admin có thể theo dõi mật độ phòng & phòng gym trực tiếp/lịch sử, tải cao điểm và (Phase 11) dự báo công suất/no-show bằng ML. | `[Đặc tả gốc]` | MVP + Nâng cao | 8, 9, 11 | `OBJ-04`, `OBJ-08`, `SYS-15`, `SYS-16` |
| `ADM-18` | Theo dõi hiệu suất thuật toán | Admin có thể so sánh Greedy vs. CP-SAT (và Genetic tương lai) theo tỷ lệ thành công, mức hài lòng, phương sai sử dụng, thời gian chạy và optimality gap. | `[Đặc tả gốc]` | MVP | 5, 8, 10 | Chỉ số Chương XX |
| `ADM-19` | Quản lý nhật ký | Admin có thể tìm kiếm, lọc và xuất nhật ký kiểm toán bất biến (không bao giờ lộ vector đặc trưng khuôn mặt gốc). | `[Đặc tả gốc]` | MVP | 8, 9 | `NFR-06`, `SYS-19` |
| `ADM-20` | Quản lý quyền | Admin có thể kiểm tra và quản lý phân quyền vai trò (RBAC) cũng như theo dõi các nỗ lực gọi API trái phép (`TC-30`). | `[Đặc tả gốc]` | MVP | 8, 9 | `11-permission-matrix.md`, `TC-30` |
| `ADM-21` | Quản lý chính sách sinh trắc học | Admin có thể cấu hình phiên bản chính sách sinh trắc học, thời hạn lưu trữ, ngưỡng xác thực và thông báo di trú khi nâng cấp mô hình (`TC-37`). | `[Đặc tả gốc]` | MVP | 7, 9 | `TC-29`, `TC-37`, `[Quyết định mở: OD-08]` |

---

## 5. Yêu cầu Hệ thống tự động (`SYS-01`..`SYS-19`)

> **Nhắc lại:** `SYSTEM` là tác nhân backend/worker phi nhân sự (các dịch vụ miền NestJS + BullMQ workers + worker Python không trạng thái), **không có tài khoản đăng nhập và không có dashboard người dùng**.

| Mã ID | Nguyên văn tiếng Việt | Yêu cầu vận hành chi tiết | Nguồn gốc | Mức ưu tiên | Giai đoạn mục tiêu | Quy tắc / Quyết định liên kết |
| --- | --- | --- | --- | --- | --- | --- |
| `SYS-01` | Kiểm tra hiệu lực gói | Tự động kiểm tra trạng thái gói, độ bao phủ toàn buổi `[start, end)`, quyền loại hình tập và số lượt PT khả dụng trước khi đặt lịch/vào cửa. | `[Đặc tả gốc]` | MVP | 4, 9 | `BR-M-01`..`BR-M-08`, `HC-06`, `HC-07`, `TC-03`, `TC-04` |
| `SYS-02` | Kiểm tra xung đột | Tự động phát hiện giao cắt giữa hội viên, PT, phòng, sức chứa và thiết bị đặt trước theo khoảng nửa mở `[start, end)` + thời gian nghỉ giữa buổi. | `[Đặc tả gốc]` | MVP | 4, 9 | `HC-01`..`HC-20`, `TC-01`, `TC-02`, `TC-33`, `TC-38` |
| `SYS-03` | Tính điểm phù hợp | Tính toán tất định Matching Score thang `0–100` (`0.35` chuyên môn + `0.30` thời gian + `0.15` PT yêu thích + `0.10` đánh giá + `0.10` khả năng đáp ứng) chỉ trên tập ứng viên thỏa mãn ràng buộc cứng. | `[Đặc tả gốc]` | MVP | 5, 10 | Matching Score Chương VI, `[Quyết định mở: OD-05]` |
| `SYS-04` | Tạo lịch tối ưu | Chạy CP-SAT hoặc Greedy baseline trên snapshot bất biến có phiên bản để tạo đề xuất lịch tối ưu/khả thi kèm siêu dữ liệu giải thích. | `[Đặc tả gốc]` | MVP | 5, 10 | `HC-01`..`HC-20`, `SC-01`..`SC-08`, `TC-09`, `TC-17` |
| `SYS-05` | Tái tối ưu | Chạy tái tối ưu động cục bộ nhằm tối thiểu hóa chi phí xáo trộn $C$ trên các buổi bị ảnh hưởng đồng thời bảo vệ buổi khóa/đang diễn ra. | `[Đặc tả gốc]` | MVP | 5, 10 | Chương IX, `HC-15`, `TC-10`, `TC-11`, `[Quyết định mở: OD-07]` |
| `SYS-06` | Phân bổ tài nguyên | Phân bổ phòng tập và thiết bị đặt trước trong giới hạn sức chứa và lịch bảo trì khi đặt lịch và tối ưu. | `[Đặc tả gốc]` | MVP | 4, 5, 9, 10 | `HC-08`, `HC-09`, `HC-14`, `TC-12`..`TC-14` |
| `SYS-07` | Xử lý danh sách chờ | Xếp hạng yêu cầu chờ theo $w_1 W + w_2 E + w_3 F + w_4 P$, lọc theo ràng buộc cứng, tạo giữ chỗ có thời hạn và chuyển lượt khi hết hạn. | `[Đặc tả gốc]` | MVP | 4, 9 | Chương X, `TC-08`, `TC-35`, `[Quyết định mở: OD-11]` |
| `SYS-08` | Nhận diện khuôn mặt | Thực hiện phát hiện khuôn mặt, kiểm tra chất lượng, căn chỉnh, trích xuất embedding và xác thực độ tương đồng cosine 1:1 (1:N có kiểm soát ở tương lai). | `[Đặc tả gốc]` | MVP | 7, 10 | `UC-FACE-01`, `TC-18`, `TC-19`, `TC-23`, `TC-28` |
| `SYS-09` | Kiểm tra giả mạo | Chạy kiểm tra chống giả mạo thực thể sống thụ động/chủ động trên mọi lượt đăng ký và xác thực sinh trắc học. | `[Đặc tả gốc]` | MVP | 7, 10 | `livenessStatus`, `TC-20` |
| `SYS-10` | Kiểm tra quyền vào | Đánh giá độc lập điều kiện vào phòng gym (tài khoản hoạt động, gói hợp lệ, đúng chi nhánh, giờ mở cửa, sức chứa cơ sở) sau khi xác thực danh tính. | `[Đặc tả gốc]` | MVP | 7, 9 | `TC-21`, `gymAttendanceStatus` |
| `SYS-11` | Ghi điểm danh | Ghi nhận sự kiện check-in/out phòng gym idempotent và đánh giá riêng cửa sổ điểm danh buổi tập (`PRESENT`, `LATE`, `PENDING_VERIFICATION`). | `[Đặc tả gốc]` | MVP | 7, 9 | `TC-22`, `TC-25`, `TC-27`, `[Quyết định mở: OD-09]` |
| `SYS-12` | Phát hiện bất thường | Gắn cờ các lượt giả mạo, chuỗi quét trùng liên tiếp, lượt thiếu check-out, PT từ chối lặp lại nhiều lần và truy cập API trái phép. | `[Đặc tả gốc]` | MVP | 7, 8, 9 | `ADM-15`, `TC-20`, `TC-27`, `TC-30` |
| `SYS-13` | Gửi thông báo | Gửi thông báo idempotent qua transactional outbox có số lần thử lại giới hạn cho các sự kiện lịch tập, danh sách chờ, sinh trắc học và khiếu nại. | `[Đặc tả gốc]` | MVP | 4, 9 | `MEM-19`, Chương XVII |
| `SYS-14` | Hết hạn đề xuất | Tự động chuyển trạng thái giữ chỗ `PROPOSED` chưa xác nhận sau khi hết TTL (`PROPOSED -> EXPIRED`), giải phóng khóa PT, phòng, thiết bị và lượt PT. | `[Đặc tả gốc]` | MVP | 4, 9 | `bookingStatus`, `TC-39`, `[Quyết định mở: OD-03]` |
| `SYS-15` | Dự báo nhu cầu | Chạy dự báo công suất ML, ước lượng rủi ro no-show và gợi ý PT lai (lùi về quy tắc nếu thiếu dữ liệu). | `[Đặc tả gốc]` | Nâng cao | 8 (mock), 11 (ML) | Chương XV, `TC-36`, `TC-40` `[Mở rộng tương lai]` |
| `SYS-16` | Phát hiện quá tải | Giám sát mật độ phòng gym thời gian thực và ùn tắc giờ cao điểm; cảnh báo Admin và áp dụng xếp hàng vào cửa khi đầy sức chứa. | `[Đặc tả gốc]` | MVP | 7, 8, 9 | `OBJ-04`, Chương XIV |
| `SYS-17` | Tính KPI | Tổng hợp tỷ lệ xếp lịch thành công, hiệu suất & độ lệch tải PT, chỉ số công bằng, chỉ số bộ giải và KPI độ chính xác sinh trắc học. | `[Đặc tả gốc]` | MVP | 8, 9, 10 | Chương XX, `NFR-11` |
| `SYS-18` | Đồng bộ khi mất mạng | Đối soát các sự kiện dự phòng được xếp hàng cục bộ tại kiosk sau khi khôi phục mạng mà không tạo bản ghi trùng hoặc cấp quyền vào cửa chưa kiểm chứng. | `[Đặc tả gốc]` | MVP / Có điều kiện | 7, 9 | **Xem Mục 7.2 & `[Quyết định mở: OD-12]`** |
| `SYS-19` | Ghi nhật ký | Ghi nhật ký kiểm toán bất biến cho mọi lỗi xác thực, chuyển trạng thái, biến động lượt PT, ghi đè thủ công và vòng đời sinh trắc học (không chứa embedding gốc). | `[Đặc tả gốc]` | MVP | 2, 9 | `NFR-06`, `ADM-19`, `TC-30` |

---

## 6. Yêu cầu Phi chức năng (`NFR-01`..`NFR-13`)

| Mã ID | Nguyên văn tiếng Việt | Mục tiêu thiết kế đề xuất `[Đặc tả gốc]` | Yêu cầu vận hành chi tiết | Giai đoạn mục tiêu | Kiểm chứng |
| --- | --- | --- | --- | --- | --- |
| `NFR-01` | API | `P95 < 500 ms` | Các endpoint REST nghiệp vụ lõi đạt thời gian phản hồi P95 `< 500 ms` dưới tải bình thường (mục tiêu chưa benchmark). | 9 | Benchmark hiệu năng API / k6 |
| `NFR-02` | Nhận diện | `P95 < 2 giây` | Pipeline xác thực khuôn mặt 1:1 + liveness đầu-cuối hoàn tất trong `P95 < 2 s` (mục tiêu chưa benchmark). | 10 | Benchmark dịch vụ thị giác |
| `NFR-03` | Tối ưu tuần | `< 60 giây` trên bộ dữ liệu mục tiêu | Tối ưu CP-SAT theo tuần hoàn tất `< 60 s` trên bộ dữ liệu mục tiêu (500 hội viên, 20 PT, 5 phòng, 1.500 yêu cầu/tuần; chưa benchmark). | 10 | Bộ đo chuẩn solver |
| `NFR-04` | Tái tối ưu cục bộ | `< 10 giây` | Tái tối ưu cục bộ khi phát sinh biến động hoàn tất `< 10 s` (mục tiêu chưa benchmark). | 10 | Benchmark solver cục bộ |
| `NFR-05` | Vi phạm cứng | `0` | Mọi lịch đã công bố tuyệt đối chỉ có `0` vi phạm `HC-01`..`HC-20`. | 4, 5, 9, 10 | Bộ kiểm chứng bất biến tự động |
| `NFR-06` | Truy vết | Mọi thay đổi quan trọng | Mọi chuyển đổi trạng thái, biến động lượt, ghi đè của admin và thao tác đồng ý/template sinh trắc học đều ghi bản ghi kiểm toán bất biến. | 9 | Test tích hợp độ phủ audit |
| `NFR-07` | Nhất quán | Không trùng tài nguyên | Toàn vẹn giao dịch chặt chẽ ngăn chồng lấn phân bổ PT/phòng/chỗ hoặc giao dịch lượt PT lặp. | 9 | Race test đồng thời (`TC-01`, `TC-14`, `TC-15`) |
| `NFR-08` | Mở rộng | Nhiều chi nhánh | Mô hình dữ liệu, API và ràng buộc đều gắn `branch_id` để mở rộng đa chi nhánh không cần viết lại schema. | 3, 9 | Kiểm toán schema & hợp đồng (`[Quyết định mở: OD-06]`) |
| `NFR-09` | Khôi phục | Backup và phục hồi | Quy trình backup/restore PostgreSQL tự động và cơ chế rollback ACID chống sập nguồn/rớt mạng giữa giao dịch (`TC-31`). | 9 | Kiểm thử backup/restore & crash |
| `NFR-10` | Giải thích | Lý do xếp/không xếp | Mọi buổi xếp được cung cấp Matching Score / các nhân tố mục tiêu; mọi yêu cầu chưa xếp cung cấp mã lý do có cấu trúc. | 4, 5, 10 | Kiểm thử hợp đồng & UI (`TC-08`) |
| `NFR-11` | Công bằng | Theo dõi mức đáp ứng | Hệ thống theo dõi công bằng tỷ lệ đáp ứng theo hội viên và cân bằng tải theo PT qua các kỳ luân chuyển (`TC-35`). | 5, 8, 10 | Phân tích KPI công bằng |
| `NFR-12` | Sử dụng | Responsive web | Ứng dụng web responsive (desktop/tablet/mobile), mặc định tiếng Việt (`vi-VN`), sẵn sàng i18n, đạt tiếp cận WCAG 2.2 AA. | 1–8 | Kiểm tra responsive Playwright & axe-core |
| `NFR-13` | Bảo trì | Tách module | Ranh giới module rõ ràng giữa feature React, module miền NestJS và các dịch vụ tính toán Python không trạng thái. | 1–11 | Strict TS, lint, kiểm tra ranh giới phụ thuộc |

---

## 7. Ghi đè kiến trúc & Các điểm mờ trong đặc tả

### 7.1 Ghi đè kiến trúc chính thức (NestJS thay thế FastAPI) `[Quyết định kỹ thuật đề xuất]`

- **Đặc tả gốc (Chương XXII):** Đề xuất **FastAPI + SQLAlchemy + Alembic + Celery** làm backend chính.
- **Quyết định dự án đã phê duyệt ([`ADR-004`](decisions/ADR-004-nestjs-backend.md) & [`ADR-005`](decisions/ADR-005-python-ai-services.md)):**
  - **NestJS Modular Monolith + TypeScript + PostgreSQL + Prisma ORM + Redis + BullMQ** là backend nghiệp vụ chủ quản bắt đầu từ Phase 9, chia sẻ liền mạch kiểu TypeScript và hợp đồng OpenAPI với frontend React.
  - **Python** được giữ lại chuyên biệt cho **các dịch vụ tính toán không trạng thái** (tối ưu OR-Tools CP-SAT / Greedy, OpenCV + ArcFace/FaceNet + ONNX Runtime + Liveness và dự báo ML Scikit-learn/XGBoost ở Phase 11).
  - **Bất biến:** Các dịch vụ Python không bao giờ ghi trực tiếp vào bảng booking, gói hội viên, sổ cái lượt PT hoặc điểm danh.

### 7.2 Các mâu thuẫn đặc tả & Điểm mờ chính sách cần phê duyệt

| Chủ đề | Mâu thuẫn / Điểm mờ trong đặc tả gốc | Cách xử lý trong đặc tả này | Quyết định mở |
| --- | --- | --- | --- |
| **Đồng bộ Kiosk offline (`SYS-18`) vs. Kiểm tra quyền vào trực tiếp (`SYS-10`, `TC-21`, Chương XIV)** | `SYS-18` yêu cầu "Đồng bộ khi mất mạng", nhưng `SYS-10`, `TC-21` và Chương XIV cấm tuyệt đối cho vào cửa khi gói hết hạn/đình chỉ hoặc cơ sở đầy sức chứa—điều không thể đảm bảo ngoại tuyến nếu bộ nhớ đệm bị cũ. | Khi mất mạng, Kiosk **không được** tự động mở cửa khi chưa xác minh hoặc kích hoạt hồ sơ sinh trắc học chưa hoàn tất (Chương XI). Chính sách an toàn mặc định: chuyển sang dự phòng QR/thủ công tại lễ tân kèm log offline gắn dấu thời gian + đối soát sau khi kết nối lại, chờ quyết định chính thức giữa fail-closed và cached-grace. | `[Quyết định mở: OD-12]` |
| **Xác nhận hai phía vs. Đặt lịch tức thì** | Chương VII/VIII nêu `PROPOSED -> CONFIRMED` cần "xác nhận các bên", trong khi Chương XXVI ghi rõ cơ chế xác nhận hai phía chưa chốt. | Hỗ trợ chế độ xác nhận cấu hình được theo loại booking (`MEMBER_ONLY` vs. `DUAL_PARTY`) kèm hold TTL có giới hạn. | `[Quyết định mở: OD-03]` |
| **Mô hình lượt PT vs. Gói không giới hạn** | Chương IV thực thi chặt cơ chế giữ/trừ lượt PT (`BR-M-03`..`BR-M-06`), còn Chương I & XXVI lưu ý mô hình gói theo buổi hay lai chưa chốt cuối. | Thiết kế gói với `accessType`, `includedTrainingTypes` và `ptCreditAllocation` tùy chọn để cả mô hình theo buổi và mô hình lai đều vận hành không cần đổi schema. | `[Quyết định mở: OD-01]` |
| **Mức phạt hủy lịch & Ngưỡng miễn phạt** | Chương XIII ghi `2–24h: Theo chính sách` và `<2h: Có thể mất lượt` nhưng chưa ấn định tỷ lệ hoàn hay số lần miễn phạt. | Tham số hóa quy tắc phạt/miễn phạt trong `system_settings` và hiển thị rõ chính sách hiện hành trước khi người dùng xác nhận hủy. | `[Quyết định mở: OD-02]` |
| **Ngưỡng sinh trắc học & Tuân thủ pháp lý** | Chương XI nêu ngưỡng cosine `0.55` / `0.75` chỉ mang tính minh họa, còn Chương XVIII cảnh báo chưa hoàn tất kiểm chứng pháp lý Việt Nam. | Coi ngưỡng là tham số cấu hình theo phiên bản mô hình; chặn triển khai sinh trắc học thật cho tới khi hiệu chuẩn thực nghiệm và rà soát pháp lý (Nghị định 13/2023/NĐ-CP) hoàn tất. | `[Quyết định mở: OD-08]` |
| **Các tham số số học chưa chốt** | Giới hạn giờ/nghỉ PT (`8h/day`, `40h/wk`, `15m` nghỉ, `3` buổi liên tiếp), trọng số mềm (`SC-01`..`SC-08`), trọng số Matching Score, trọng số xáo trộn (`w1..w4`), cửa sổ điểm danh (`-15m/+5m/+15m`), sĩ số lớp tối thiểu, trọng số danh sách chờ (`w1..w4`) và quy mô/lộ trình đa chi nhánh đều được đánh dấu là đề xuất. | Toàn bộ được tham số hóa trong `system_settings` với giá trị mặc định đề xuất gắn nhãn `[Giả định]` và theo dõi tại `OD-04`, `OD-05`, `OD-06`, `OD-07`, `OD-09`, `OD-10`, `OD-11`. | `OD-04`..`OD-11` |
