# 01 — Tài liệu Yêu cầu Sản phẩm (PRD)

> **Tên sản phẩm:** Smart Gym Management System (Hệ thống Quản lý Phòng Gym Thông minh)  
> **Cơ sở đặc tả:** [`source/business-specification.md`](source/business-specification.md) (v1.0, Chương I–XXVI)  
> **Chú giải nguồn gốc:** `[Đặc tả gốc]` giữ nguyên/bám sát đặc tả 26 chương · `[Quyết định kỹ thuật đề xuất]` quyết định kiến trúc/triển khai · `[Giả định]` mức nền làm việc rõ ràng · `[Quyết định mở: OD-xx]` chờ các bên liên quan chốt (xem [`25-open-decisions.md`](25-open-decisions.md)) · `[Mở rộng tương lai]` lộ trình hậu MVP.

---

## 1. Tầm nhìn sản phẩm

Xây dựng nền tảng vận hành phòng gym thông minh, công bằng và tôn trọng quyền riêng tư nhằm thay thế quy trình xếp lịch thủ công dễ sai sót và điểm danh thủ công dễ gian lận bằng **tối ưu hóa lịch tập đa ràng buộc có khả năng giải thích** và **điểm danh sinh trắc học 1:1 dựa trên đồng thuận** `[Đặc tả gốc]`. Mọi quyết định xếp lịch phải có thể kiểm toán, không xung đột và minh bạch với hội viên, huấn luyện viên và nhân sự vận hành.

---

## 2. Đặt vấn đề (Problem Statement)

Các trung tâm thể hình truyền thống vận hành đồng thời Tự tập (Free Training), Tập cá nhân 1-1 (PT) và Lớp nhóm (Group Training) thường gặp năm thất bại vận hành mang tính hệ thống `[Đặc tả gốc]`:

1. **Xung đột lịch & sử dụng thiếu hiệu quả:** Đặt lịch thủ công gây trùng lịch PT, quá tải phòng, chênh lệch tải công việc giữa các PT và bỏ lỡ nguyện vọng hội viên—đặc biệt trong khung giờ cao điểm buổi tối (17:00–21:00).
2. **Xử lý biến động mong manh:** Khi PT nghỉ ốm, phòng phải bảo trì hoặc hội viên hủy sát giờ, nhân viên mất nhiều giờ gọi điện sắp xếp lại thủ công, dễ gây xung đột dây chuyền hoặc sai lệch lượt PT âm thầm.
3. **Danh sách chờ thiếu công bằng:** Danh sách chờ tự phát không xét đến thời gian hội viên đã chờ, gói tập sắp hết hạn hay việc hội viên liên tục không được xếp lịch ở các tuần trước.
4. **Gian lận điểm danh & nhầm lẫn trạng thái buổi tập:** Dùng chung thẻ hội viên cho phép ra vào trái phép, trong khi check-in vào sảnh phòng gym thường bị đánh đồng với việc thực sự tham gia buổi tập PT có trả phí.
5. **Thiếu minh bạch & khả năng kiểm toán:** Hội viên không nhận được lý do vì sao khung giờ mong muốn không khả dụng, còn quản trị viên thiếu chỉ số khách quan để so sánh chất lượng xếp lịch, tính công bằng của PT hay độ chính xác sinh trắc học.

---

## 3. Mục tiêu sản phẩm (`OBJ-01`..`OBJ-10`)

Toàn bộ mười mục tiêu nghiệp vụ gốc được bảo toàn nguyên vẹn ý nghĩa `[Đặc tả gốc]`:

| Mã ID | Mục tiêu tiếng Việt | Mục tiêu vận hành chi tiết | Phân hệ chính |
| --- | --- | --- | --- |
| `OBJ-01` | Giảm trùng lịch | Loại bỏ xung đột lịch giữa hội viên, huấn luyện viên, phòng tập và thiết bị đặt trước (`0` vi phạm ràng buộc cứng) | 05, 07 |
| `OBJ-02` | Tối ưu thời gian PT | Tối đa hóa hiệu suất sử dụng thời gian PT trong khi tuân thủ ca làm, giới hạn giờ ngày/tuần, thời gian nghỉ giữa buổi và giảm khoảng trống rảnh | 03, 05 |
| `OBJ-03` | Tăng tỷ lệ đáp ứng nguyện vọng | Nâng cao tỷ lệ xếp lịch thành công và mức hài lòng về khung giờ ưu tiên, PT yêu thích và độ phù hợp chuyên môn | 05 |
| `OBJ-04` | Hạn chế quá tải | Ngăn ngừa quá tải phòng tập, thiết bị và khung giờ cao điểm cơ sở thông qua giới hạn sức chứa và dàn tải cao điểm | 04, 05, 08, 09 |
| `OBJ-05` | Tự động xử lý thay đổi và hủy lịch | Tự động hóa tái tối ưu động cục bộ, đổi lịch nguyên tử, thăng hạng danh sách chờ và hoàn lượt khi có biến động | 07 |
| `OBJ-06` | Điểm danh khuôn mặt | Cung cấp điểm danh nhận diện khuôn mặt 1:1 nhanh, dựa trên đồng thuận, kèm đường dự phòng rõ ràng (QR/thủ công) | 06, 08 |
| `OBJ-07` | Hạn chế gian lận | Ngăn chặn điểm danh hộ và giả mạo thông qua kiểm tra thực thể sống (liveness), kiểm tra quyền vào độc lập và xác thực buổi tập riêng biệt | 06, 08 |
| `OBJ-08` | Dự báo nhu cầu | Dự báo mật độ phòng tập và rủi ro vắng mặt bằng ML để hỗ trợ hoạch định công suất và cung cấp tín hiệu mềm cho bộ tối ưu `[Mở rộng tương lai]` | 09 |
| `OBJ-09` | Đảm bảo công bằng | Đảm bảo cân bằng tải công việc PT (`SC-04`) và công bằng trong đáp ứng yêu cầu/danh sách chờ hội viên theo thời gian (`NFR-11`, `TC-35`) | 05, 07, 10 |
| `OBJ-10` | Giảm thao tác thủ công của admin | Giảm can thiệp thủ công của quản trị viên nhờ tối ưu lịch tuần tự động, phân tích tác động, hết hạn giữ chỗ tự động và quy trình xử lý khiếu nại | 05, 07, 10 |

---

## 4. Chân dung người dùng mục tiêu (Personas)

| Chân dung | Vai trò tác nhân | Hồ sơ & Bối cảnh `[Giả định]` | Mục tiêu | Điểm đau chính |
| --- | --- | --- | --- | --- |
| **Nguyễn Minh Anh (28 tuổi, Product Designer)** | `MEMBER` | Làm việc 09:00–18:00 tại TP.HCM; mua gói 12 buổi PT tăng cơ; rảnh Thứ 2/4/6 khung 17:30–21:00 | Muốn có 3 buổi PT ổn định/tuần với PT yêu thích, quy định hủy lịch rõ ràng, check-in kiosk nhanh và toàn quyền kiểm soát đồng ý sinh trắc học khuôn mặt | Khung giờ 18:00 yêu thích thường xuyên biến mất; khó chịu khi bị từ chối không rõ lý do và lo mất lượt PT khi PT hủy buổi |
| **Trần Quốc Bảo (31 tuổi, Senior Strength PT)** | `TRAINER` | PT có chứng chỉ Hypertrophy & Phục hồi; làm ca gãy (07:00–11:00, 16:00–20:00); phụ trách 15 hội viên hoạt động và 2 lớp nhóm | Muốn giờ dạy hằng ngày cân bằng (`≤ 8h/day`), nghỉ tối thiểu 15 phút giữa các buổi, hàng đợi xác nhận rõ ràng và xử lý nghỉ phép an toàn không làm khách bức xúc | Lịch nối tiếp liên tục gây quá sức; nghỉ ốm 1 ngày phải tự điều phối thủ công 6–10 buổi tập |
| **Lê Thu Hà (36 tuổi, Quản lý vận hành Gym)** | `ADMIN` | Quản lý một chi nhánh chủ lực (500 hội viên, 20 PT, 5 phòng); có kế hoạch mở rộng đa chi nhánh | Muốn chạy tối ưu lịch tuần chỉ bằng một cú nhấp chuột và công bố không xung đột, có giải thích kết quả bộ giải rõ ràng, duyệt nghỉ phép kèm phân tích tác động nhanh và giải quyết khiếu nại điểm danh truy vết được | Tốn tối Chủ nhật đối chiếu lịch trên bảng tính; khó kiểm toán các lần chỉnh lượt thủ công hoặc giải quyết khiếu nại sinh trắc học |
| **Smart Gym Automation Workers** | `SYSTEM` | Các tác vụ nền phi nhân sự (BullMQ workers + Python CP-SAT/Biometric/ML services) | Thực thi hết hạn giữ chỗ (`SYS-14`), chạy bộ giải (`SYS-04`/`SYS-05`), thăng hạng danh sách chờ (`SYS-07`), gửi thông báo (`SYS-13`), tính KPI (`SYS-17`) và ghi nhật ký bất biến (`SYS-19`) | **Không có tài khoản đăng nhập và không có UI dashboard.** Phải đảm bảo idempotency nghiêm ngặt và không bao giờ làm sai lệch trạng thái giao dịch âm thầm |

---

## 5. Tóm tắt bốn tác nhân

- **`MEMBER` (`MEM-01`..`MEM-21`):** Cổng tự phục vụ (`/member/*`) cho gói tập, sở thích, thời gian rảnh, xếp lịch, danh sách chờ, đồng ý/đăng ký sinh trắc học, lịch sử điểm danh, đánh giá PT và khiếu nại.
- **`TRAINER` (`PT-01`..`PT-17`):** Cổng vận hành (`/trainer/*`) cho hồ sơ chuyên môn, ca làm việc, khung bận, xin nghỉ phép, xác nhận buổi tập, tiến độ hội viên, xác nhận hoàn thành/vắng mặt, lớp nhóm, thống kê tải công việc và báo cáo sự cố.
- **`ADMIN` (`ADM-01`..`ADM-21`):** Cổng quản trị (`/admin/*`) và Kiosk (`/kiosk`) cho quản trị dữ liệu danh mục, Trung tâm Điều khiển Xếp lịch, so sánh thuật toán, xử lý xung đột, duyệt nghỉ phép kèm phân tích tác động, thiết bị camera, bất thường/khiếu nại điểm danh, phân tích, RBAC, nhật ký kiểm toán và chính sách sinh trắc học.
- **`SYSTEM` (`SYS-01`..`SYS-19`):** Tác nhân backend/worker tự động chịu trách nhiệm kiểm tra hợp lệ, tối ưu hóa, tính điểm phù hợp, tái tối ưu, xử lý danh sách chờ, chạy pipeline khuôn mặt/liveness, kiểm tra quyền vào, gửi thông báo, hết hạn giữ chỗ, phát hiện bất thường, tổng hợp KPI và ghi nhật ký kiểm toán.

---

## 6. Tổng quan yêu cầu chức năng (theo phân hệ)

Bảng chi tiết từng yêu cầu kèm nguyên văn tiếng Việt nằm tại [`02-business-requirements.md`](02-business-requirements.md).

1. **Phân hệ 01 — Tài khoản & RBAC (`MEM-01`, `PT-01`, `ADM-20`, `SYS-19`):** Đăng nhập/đăng ký an toàn, băm mật khẩu Argon2id/bcrypt, xác thực JWT/session, RBAC + kiểm tra quyền sở hữu cấp đối tượng (`TC-30`), ghi nhật ký truy cập trái phép.
2. **Phân hệ 02 — Hội viên & Gói tập (`MEM-02`, `MEM-03`, `MEM-05`..`MEM-07`, `ADM-01`, `ADM-03`, `ADM-04`, `SYS-01`):** Hồ sơ hội viên, mục tiêu tập luyện, thời gian rảnh tuần so với giờ ưu tiên, PT yêu thích & tùy chọn cho phép đổi PT, vòng đời gói (`PENDING`..`TERMINATED`), giữ/trừ/hoàn lượt PT (`BR-M-01`..`BR-M-10`), giá giao dịch bất biến.
3. **Phân hệ 03 — Vận hành PT (`PT-02`..`PT-05`, `PT-10`, `PT-11`, `PT-14`..`PT-17`, `ADM-02`, `ADM-13`):** Hồ sơ PT, chuyên môn, chứng chỉ có hạn hiệu lực, ca gãy, khung bận, xin nghỉ phép kèm xem trước buổi bị ảnh hưởng, giới hạn tải công việc (`BR-T-01`..`BR-T-10`), nhật ký tiến độ hội viên, báo cáo sự cố.
4. **Phân hệ 04 — Tài nguyên cơ sở (`ADM-05`..`ADM-07`, `SYS-06`, `SYS-16`):** Giờ mở cửa chi nhánh, phòng tập kèm sức chứa và lịch bảo trì (`HC-14`), thiết bị đặt trước so với thiết bị dùng chung (`HC-09`), giám sát công suất.
5. **Phân hệ 05 — Xếp lịch thông minh (`MEM-08`..`MEM-11`, `PT-06`..`PT-08`, `ADM-08`..`ADM-12`, `ADM-18`, `SYS-02`..`SYS-04`, `SYS-14`):** Đặt lịch thủ công + yêu cầu tự động xếp lịch tuần, 20 ràng buộc cứng, 8 ràng buộc mềm, Matching Score, so sánh Greedy vs. CP-SAT, Trung tâm Điều khiển Xếp lịch, xác thực phiên bản snapshot trước khi công bố (`TC-17`), khả năng giải thích chuẩn máy đọc (`NFR-10`).
6. **Phân hệ 06 — Nhận diện khuôn mặt & Sinh trắc học (`MEM-04`, `MEM-21`, `ADM-14`, `ADM-21`, `SYS-08`, `SYS-09`):** Đồng ý rõ ràng theo phiên bản chính sách, rút đồng ý & thu hồi template ngay lập tức (`TC-29`), chụp đa góc, kiểm tra chất lượng & liveness thụ động/thử thách (`TC-20`), vector mã hóa (không lưu ảnh gốc mặc định), xác thực 1:1 MVP (ngưỡng minh họa `0.55` / `0.75` `[Quyết định mở: OD-08]`), tương thích phiên bản mô hình (`TC-37`).
7. **Phân hệ 07 — Biến động lịch (`MEM-12`..`MEM-14`, `PT-09`, `ADM-12`, `SYS-05`, `SYS-07`, `SYS-13`):** Máy trạng thái booking nghiêm ngặt, ma trận hoàn/phạt khi hủy, đổi lịch nguyên tử (giữ lịch cũ cho đến khi lịch mới được xác nhận trong một transaction duy nhất, `TC-16`), tái tối ưu động cục bộ (`>48h`, `24–48h`, `2–24h`, `<2h`, `in-progress`), danh sách chờ ưu tiên đa nhân tố kèm giữ chỗ tạm thời.
8. **Phân hệ 08 — Điểm danh & Kiosk (`MEM-15`..`MEM-17`, `MEM-20`, `PT-12`, `PT-13`, `ADM-15`, `ADM-16`, `SYS-10`..`SYS-12`, `SYS-18`):** Tách bạch Quyền vào gym (`TC-21`), Điểm danh vào/ra phòng gym (`TC-22`, `TC-27`) và Cửa sổ điểm danh buổi tập (`-15m` đến `+15m`, `TC-25`, `TC-26`), dự phòng QR/thủ công (`TC-24`), cảnh báo bất thường, xử lý khiếu nại có kiểm toán.
9. **Phân hệ 09 — Dự báo ML `[Mở rộng tương lai]` (`SYS-15`, `ADM-17`):** Dự báo mật độ, dự báo rủi ro vắng mặt và gợi ý PT lai chỉ đóng vai trò tín hiệu mềm tư vấn (`TC-36`, `TC-40`).
10. **Phân hệ 10 — Báo cáo, KPI & Kiểm toán (`MEM-18`, `MEM-19`, `PT-16`, `ADM-17`..`ADM-19`, `SYS-17`, `SYS-19`):** Tỷ lệ xếp lịch thành công, hiệu suất & độ lệch tải PT, chỉ số hài lòng & công bằng, benchmark so sánh thuật toán, dashboard độ chính xác sinh trắc học, nhật ký kiểm toán bất biến.

---

## 7. Tóm tắt Yêu cầu Phi chức năng (`NFR-01`..`NFR-13`)

> **Công bố quan trọng `[Đặc tả gốc]`:** Mọi chỉ số độ trễ và quy mô bằng số dưới đây là **mục tiêu thiết kế đề xuất** từ Chương XIX, chưa được benchmark thực nghiệm trên môi trường production.

| Mã ID | Nhóm | Mục tiêu thiết kế `[Đặc tả gốc]` | Phương pháp kiểm chứng |
| --- | --- | --- | --- |
| `NFR-01` | Độ trễ API | `P95 < 500 ms` cho các yêu cầu API nghiệp vụ tiêu chuẩn | Bộ kiểm thử tải & hiệu năng API (Phase 9) |
| `NFR-02` | Độ trễ sinh trắc học | `P95 < 2 s` đầu-cuối cho xác thực 1:1 + liveness | Benchmark dịch vụ sinh trắc học (Phase 10) |
| `NFR-03` | Tối ưu lịch tuần | `< 60 s` trên bộ dữ liệu mô phỏng mục tiêu (500 hội viên, 20 PT, 5 phòng, 1.500 yêu cầu/tuần) | Bộ đo chuẩn CP-SAT (Phase 10) |
| `NFR-04` | Tái tối ưu cục bộ | `< 10 s` cho tái tối ưu theo phạm vi biến động | Benchmark bộ giải cục bộ (Phase 10) |
| `NFR-05` | Toàn vẹn ràng buộc cứng | `0` vi phạm ràng buộc cứng trên mọi lịch đã công bố | Bộ kiểm tra bất biến tự động + test bộ giải |
| `NFR-06` | Truy vết kiểm toán | Mọi thay đổi trạng thái trọng yếu, biến động lượt PT, ghi đè và hành động sinh trắc học đều được ghi log | Test độ phủ audit log (không log embedding gốc) |
| `NFR-07` | Nhất quán tài nguyên | Không trùng PT, phòng, chỗ hoặc lượt PT dưới tải đồng thời | PostgreSQL exclusion constraints + race tests (`TC-01`, `TC-14`, `TC-15`) |
| `NFR-08` | Khả năng mở rộng | Kiến trúc hỗ trợ mở rộng đa chi nhánh (gắn phạm vi `branch_id` xuyên suốt) | Rà soát mô hình dữ liệu & hợp đồng API |
| `NFR-09` | Khả năng khôi phục | Backup/restore & tính nguyên tử transaction khi sập nguồn/mất kết nối (`TC-31`) | Test WAL/backup & rollback PostgreSQL |
| `NFR-10` | Khả năng giải thích | Mọi kết quả xếp được/không xếp được đều cung cấp mã lý do & điểm số có cấu trúc | Kiểm thử hợp đồng API + kiểm tra UI |
| `NFR-11` | Tính công bằng | Theo dõi tỷ lệ đáp ứng theo hội viên & công bằng danh sách chờ qua các kỳ luân chuyển (`TC-35`) | Dashboard KPI phân tích & kiểm thử công bằng |
| `NFR-12` | Khả năng sử dụng | Giao diện web responsive (desktop/tablet/mobile), mặc định tiếng Việt (`vi-VN`), đạt WCAG 2.2 AA | Kiểm toán responsive Playwright & axe-core |
| `NFR-13` | Khả năng bảo trì | Tách module rõ ràng (React theo feature, NestJS module, dịch vụ Python không trạng thái) | Lint, strict TypeScript, kiểm thử ranh giới kiến trúc |

---

## 8. Câu chuyện người dùng chính & Điểm nhấn nghiệm thu

| Mã Story | Câu chuyện người dùng (User Story) | Điểm nhấn nghiệm thu | Yêu cầu liên kết |
| --- | --- | --- | --- |
| `US-01` | Là **Hội viên**, tôi muốn khai báo thời gian rảnh tuần, giờ ưu tiên, mục tiêu tập và PT yêu thích để hệ thống tự động đề xuất lịch tập PT tối ưu theo tuần. | Thời gian rảnh lưu dạng khoảng `[start, end)`; tự động xếp lịch trả về lịch đề xuất kèm phân rã Matching Score hoặc mã lý do không xếp được + nút vào danh sách chờ; hiển thị bộ đếm ngược hết hạn giữ chỗ. | `MEM-05`..`MEM-11`, `HC-04`, `NFR-10` |
| `US-02` | Là **Hội viên**, tôi muốn tự đặt lịch buổi PT hoặc Lớp nhóm thủ công và biết ngay nếu hết chỗ hoặc không đủ lượt. | Đặt lịch an toàn đồng thời (`TC-01`, `TC-14`); gói hết hạn/bảo lưu/đình chỉ bị chặn kèm thông báo tiếng Việt rõ hướng xử lý; giữ 1 lượt PT nguyên tử (`BR-M-04`). | `MEM-09`, `BR-M-01`..`BR-M-08`, `TC-01`..`TC-04` |
| `US-03` | Là **Hội viên**, tôi muốn đổi lịch một buổi đã xác nhận một cách an toàn mà không bị mất lịch cũ nếu yêu cầu mới thất bại. | Yêu cầu đổi lịch tạo thực thể riêng đồng thời giữ nguyên lịch cũ; hoán đổi nguyên tử khi xác nhận; đổi lịch thất bại/hết hạn giữ lại lịch cũ hợp lệ (`TC-16`) và không giữ trùng lượt PT. | `MEM-12`, `TC-16`, `BR-M-09` |
| `US-04` | Là **Hội viên**, tôi muốn bật hoặc rút đồng ý sinh trắc học khuôn mặt bất cứ lúc nào và vẫn check-in được bằng QR/thủ công. | Bắt buộc đồng ý theo phiên bản chính sách trước khi mở camera; rút đồng ý thu hồi ngay template đang hoạt động (`TC-29`); check-in QR/thủ công hoạt động đầy đủ. | `MEM-04`, `MEM-21`, `TC-24`, `TC-29` |
| `US-05` | Là **Huấn luyện viên**, tôi muốn gửi đơn xin nghỉ phép và xem trước các buổi đã xác nhận bị ảnh hưởng trước khi Admin duyệt. | Biểu mẫu nghỉ phép hiển thị toàn bộ buổi bị tác động; Admin thấy các phương án tái tối ưu cục bộ trước khi duyệt; đơn đã duyệt loại PT khỏi mọi lần xếp lịch tương lai (`HC-13`, `TC-05`, `TC-10`). | `PT-05`, `ADM-13`, `BR-T-05`, `TC-05`, `TC-10` |
| `US-06` | Là **Huấn luyện viên**, tôi muốn xác nhận/từ chối buổi được phân công, bắt đầu buổi tập, đánh dấu hoàn thành hoặc vắng mặt và theo dõi tải công việc ngày/tuần. | Từ chối bắt buộc chọn mã lý do chuẩn; hoàn thành kích hoạt trừ 1 lượt PT idempotent (`BR-M-05`, `BR-M-09`); thẻ tải công việc đối chiếu giờ dạy với giới hạn (`BR-T-03`). | `PT-06`..`PT-08`, `PT-12`, `PT-13`, `PT-16` |
| `US-07` | Là **Quản trị viên**, tôi muốn chạy so sánh CP-SAT và Greedy tại Trung tâm Điều khiển Xếp lịch, xem trạng thái bộ giải cùng lý do chưa xếp và công bố lịch an toàn. | Phân biệt rõ `jobStatus` và `solverResultStatus` (không bao giờ hiển thị `UNKNOWN` thành `INFEASIBLE`, `TC-09`); công bố tái kiểm tra phiên bản snapshot (`TC-17`) và lịch khóa (`TC-11`). | `ADM-09`, `ADM-10`, `ADM-18`, `TC-09`, `TC-11`, `TC-17` |
| `US-08` | Là **Quản trị viên / Nhân viên Kiosk**, tôi muốn xác thực khuôn mặt 1:1 kèm liveness phân quyền vào gym tách biệt khỏi điểm danh buổi tập PT. | Ảnh giả mạo thất bại liveness (`TC-20`); khuôn mặt khớp nhưng gói hết hạn bị từ chối vào cửa (`TC-21`); đến sớm (`16:00` cho buổi PT `18:00`) chỉ ghi Điểm danh phòng gym; chống quét lặp liên tiếp (`TC-22`). | `MEM-15`, `ADM-15`, `SYS-08`..`SYS-12`, `TC-18`..`TC-28` |

---

## 9. Định nghĩa phạm vi: MVP và Mở rộng tương lai (Chương XXV)

| Nhóm năng lực | Phạm vi MVP (Phases 1–10) `[Đặc tả gốc]` | Phạm vi Tương lai / Nâng cao (Phase 11+) `[Mở rộng tương lai]` |
| --- | --- | --- |
| **Mô hình chi nhánh** | Một chi nhánh chủ lực (`branch_id` đã thiết kế sẵn trong DB/API để mở rộng) | Vận hành đa chi nhánh với gói liên chi nhánh & quy tắc thời gian di chuyển PT giữa các chi nhánh (`HC-16`, `TC-34`, `[Quyết định mở: OD-06]`) |
| **Thực thể lõi & Đặt lịch** | Hội viên, PT, Gói tập, Phòng, Thiết bị, Đặt lịch thủ công, Phát hiện xung đột, Sổ cái lượt PT | Tối ưu khung giờ chi tiết đến từng máy tập đơn lẻ |
| **Thuật toán tối ưu** | **OR-Tools CP-SAT** (chính), **Greedy Baseline** (đối chiếu), **Matching Score** | Benchmark đối chiếu **Genetic Algorithm** / metaheuristic |
| **Biến động lịch** | Ma trận hủy/hoàn lượt, đổi lịch nguyên tử, tái tối ưu động cục bộ, danh sách chờ ưu tiên công bằng | Tự động tái cân bằng dự báo nhiều tuần |
| **Sinh trắc học & Điểm danh** | Quản lý đồng thuận, Xác thực khuôn mặt 1:1 + Liveness, Điểm danh Phòng gym vs. Buổi tập, Dự phòng QR/thủ công, Khiếu nại | Nhận diện 1:N có kiểm soát kèm kiểm tra biên khoảng cách top-2; tích hợp cổng kiểm soát vật lý (turnstile/access-gate) |
| **Machine Learning** | Giao diện phân tích mô phỏng ở Phase 8; baseline theo luật (`TC-36`) | Mô hình huấn luyện thực tế Dự báo công suất, Dự báo No-Show và Gợi ý PT lai (`Scikit-learn` / `XGBoost` / `LightGBM`) |
| **Báo cáo & QA** | Dashboard KPI, biểu đồ so sánh thuật toán, nhật ký kiểm toán, đầy đủ unit/integration/E2E/security tests | Giám sát trôi dạt mô hình (model drift) liên tục & mô phỏng chính sách A/B |

---

## 10. Chỉ số thành công & Quản trị Benchmark

> **Lưu ý minh bạch quan trọng `[Đặc tả gốc]`:** Các số liệu nêu tại Chương VI (500 hội viên, 20 PT, 5 phòng, 64 khung giờ/ngày, 1.500 yêu cầu/tuần), Chương XX (Greedy 72%/65%, Genetic 89%/81%, CP-SAT 96%/92%) và Chương XXIII (150 yêu cầu, 144 xếp được, 6 chờ, 2,34s) **100% là ví dụ mô phỏng minh họa**. Benchmark thực tế phải được đo đạc trong Phases 10–11 trên bộ dữ liệu chuẩn hóa với cùng ràng buộc và giới hạn thời gian.

| Nhóm chỉ số | Tên chỉ số | Công thức / Định nghĩa | Mục tiêu thiết kế / Minh họa | Trạng thái Benchmark |
| --- | --- | --- | --- | --- |
| **Chất lượng xếp lịch** | Tỷ lệ xếp lịch thành công | $\frac{\text{Scheduled Requests}}{\text{Total Requests}} \times 100\%$ | Ví dụ minh họa CP-SAT: `96%` so với Greedy `72%` | Mô phỏng — benchmark tại Phase 10 |
| **Toàn vẹn xếp lịch** | Số vi phạm ràng buộc cứng | Tổng số vi phạm `HC-01`..`HC-20` trong lịch công bố | Bắt buộc `0` (`NFR-05`) | Thực thi bởi cổng kiểm tra tự động |
| **Hiệu suất PT** | Mức sử dụng PT | $\frac{\text{Assigned Hours}}{\text{Available Shift Hours}} \times 100\%$ | Theo dõi trung bình & phương sai tải giữa các PT | Benchmark tại Phase 10 |
| **Hiệu năng bộ giải** | Thời gian chạy & Độ lệch tối ưu | Thời gian thực ms (`< 60s` tuần, `< 10s` cục bộ) & `(best_bound - objective) / objective` | Mục tiêu thiết kế `NFR-03`, `NFR-04` | Mục tiêu chưa benchmark |
| **Độ ổn định lịch** | Chi phí xáo trộn ($C$) & Tỷ lệ thay đổi | $w_1 N_{\text{time}} + w_2 N_{\text{PT}} + w_3 N_{\text{room}} + w_4 N_{\text{cancel}}$ | Tối thiểu hóa cho mỗi sự cố biến động | Trọng số chờ `[Quyết định mở: OD-07]` |
| **Độ chính xác sinh trắc** | `FAR`, `FRR`, `TAR`, `EER`, `Rank-1`, `APCER`, `BPCER` | Các chỉ số sinh trắc học & chống giả mạo chuẩn ISO/IEC 19795 và ISO/IEC 30107 | Hiệu chuẩn ngưỡng thực nghiệm theo ánh sáng/camera/nhóm người dùng | Hiệu chuẩn chờ `[Quyết định mở: OD-08]` |
| **Tốc độ vận hành** | Độ trễ API & Kiosk | API `P95 < 500 ms` (`NFR-01`); Xác thực mặt `P95 < 2 s` (`NFR-02`) | Mục tiêu thiết kế | Mục tiêu chưa benchmark |

---

## 11. Ưu tiên tính năng (MoSCoW ánh xạ Phases 1–11)

| Mức MoSCoW | Hạng mục phạm vi | Giai đoạn thực thi |
| --- | --- | --- |
| **Must Have** | Hệ thống thiết kế (Design System), khung Auth/RBAC, OpenAPI chuẩn + thiết lập MSW | Phase 1–2 |
| **Must Have** | Quản trị Hội viên, Gói tập, Sổ cái lượt PT, PT, Phòng tập, Thiết bị | Phase 3 (FE), Phase 9 (BE) |
| **Must Have** | Booking Engine, Thời gian rảnh, UI đặt lịch thủ công & tự động, Máy trạng thái nghiêm ngặt, Hủy/Đổi lịch nguyên tử, Danh sách chờ | Phase 4–5 (FE), Phase 9 (BE), Phase 10 (CP-SAT/Greedy) |
| **Must Have** | Cổng Huấn luyện viên (Ca làm, Nghỉ phép + Xem trước tác động, Xác nhận, Hoàn thành/No-Show, Sự cố) | Phase 6 (FE), Phase 9 (BE) |
| **Must Have** | Đồng ý sinh trắc học, Đăng ký khuôn mặt, Xác thực 1:1 + Liveness, Kiosk Check-in/out, Điểm danh Gym vs. Buổi tập, Dự phòng QR, Khiếu nại | Phase 7 (FE), Phase 9 (BE), Phase 10 (Vision) |
| **Must Have** | Trung tâm Điều khiển Xếp lịch, So sánh thuật toán, Trung tâm Xung đột, Nhật ký kiểm toán, Cổng chất lượng | Phase 5 & 8 (FE), Phase 9–10 (BE/Python) |
| **Should Have** | Phân tích & KPI công bằng, Đánh giá PT (`MEM-18`), Theo dõi tiến độ hội viên (`PT-11`), Đăng ký lớp nhóm | Phase 6 & 8 (FE), Phase 9 (BE) |
| **Could Have** | Dự báo công suất ML, Dự báo rủi ro No-Show, Gợi ý PT lai (chỉ mang tính tư vấn) | Phase 8 (Mock UI), Phase 11 (Python ML) |
| **Won't Have (MVP)** | Tích hợp cổng turnstile vật lý, nhận diện 1:N thụ động không kiểm soát, điều phối liên chi nhánh chủ động, bộ giải Genetic Algorithm | Hậu MVP / Các bản phát hành sau |

---

## 12. Tóm tắt Tiêu chí Nghiệm thu

Mọi sản phẩm bàn giao đều được kiểm định theo các tiêu chí nghiệm thu khách quan, có thể truy vết trong [`21-acceptance-criteria.md`](21-acceptance-criteria.md) và [`22-definition-of-done.md`](22-definition-of-done.md), đồng thời ánh xạ 1-1 với bộ ca kiểm thử gốc `TC-01`..`TC-40` tại [`24-traceability-matrix.md`](24-traceability-matrix.md):

- **Không vi phạm ràng buộc cứng** trên mọi đặt lịch thủ công, công bố lịch tối ưu theo lô và đổi lịch động.
- **Cô lập nghiêm ngặt miền trạng thái** trên toàn bộ 10 enum nghiệp vụ; tuyệt đối không có endpoint ghi đè trực tiếp trạng thái.
- **An toàn đồng thời & idempotency đầy đủ** được kiểm chứng cho thanh toán lặp (`TC-32`), hủy lịch lặp (`TC-15`), đặt chỗ cuối cùng đồng thời (`TC-01`, `TC-14`) và snapshot cũ (`TC-17`).
- **Sẵn sàng tuân thủ quyền riêng tư & sinh trắc học:** chặn bắt buộc theo đồng thuận rõ ràng, không lưu ảnh gốc/embedding ở client storage hay log, thu hồi ngay khi rút đồng ý (`TC-29`) và duy trì dự phòng QR/thủ công (`TC-24`).

---

## 13. Phụ thuộc (Dependencies)

- **Quyết định nghiệp vụ đầu vào:** Xác nhận của các bên liên quan cho 12 hạng mục chính sách mở (`OD-01`..`OD-12` trong [`25-open-decisions.md`](25-open-decisions.md)), đặc biệt là rà soát pháp lý về bảo vệ dữ liệu cá nhân tại Việt Nam (Nghị định 13/2023/NĐ-CP) trước khi thu thập dữ liệu sinh trắc học thật (`OD-08`).
- **Đồng bộ hợp đồng:** Tuân thủ tuyệt đối [`../contracts/openapi.yaml`](../contracts/openapi.yaml) giữa React/MSW (Phases 1–8) và NestJS (Phase 9+).
- **Môi trường thực thi bên ngoài (Phases 9–11):** PostgreSQL 16+ (kèm `btree_gist` cho exclusion constraints và `pgvector` cho đánh chỉ mục vector), Redis 7+, Python 3.11+ cùng Google OR-Tools, OpenCV, ONNX Runtime và các mô hình ArcFace/FaceNet + PAD tiền huấn luyện.

---

## 14. Rủi ro & Biện pháp giảm thiểu

| Mã rủi ro | Nhóm | Mô tả rủi ro | Mức tác động | Chiến lược giảm thiểu |
| --- | --- | --- | --- | --- |
| `RSK-01` | Pháp lý / Riêng tư | Thu thập vector khuôn mặt khi chưa rà soát pháp lý theo quy định bảo vệ dữ liệu cá nhân Việt Nam (Nghị định 13/2023/NĐ-CP) | Rất cao (Critical) | Bắt buộc đồng ý rõ ràng theo phiên bản chính sách (`MEM-21`), mã hóa embedding, cấm lưu ảnh gốc mặc định, duy trì dự phòng QR/thủ công ngang hàng, yêu cầu phê duyệt pháp lý (`OD-08`) trước khi triển khai người dùng thật |
| `RSK-02` | Thuật toán | CP-SAT vượt quá giới hạn thời gian ở lịch cao điểm dày đặc hoặc trả về `UNKNOWN` bị hiểu nhầm thành `INFEASIBLE` | Cao | Phân biệt nghiêm ngặt `OPTIMAL`/`FEASIBLE`/`INFEASIBLE`/`UNKNOWN`/`MODEL_INVALID` (`TC-09`); trả về nghiệm khả thi tốt nhất khi timeout; giữ Greedy baseline đối chiếu nhanh; giới hạn phạm vi tái tối ưu cục bộ |
| `RSK-03` | Đồng thời | Race condition gây đặt trùng PT/phòng hoặc trừ/hoàn trùng lượt PT | Cao | Áp dụng PostgreSQL exclusion constraints trên `[start, end)`, khóa dòng bi quan + kiểm tra `version` lạc quan, bắt buộc idempotency keys và hoán đổi nguyên tử trong một transaction |
| `RSK-04` | Sinh trắc học / UX | Ánh sáng kiosk kém, mất kết nối camera, cặp song sinh hoặc thay đổi ngoại hình làm tăng `FRR` hoặc `FAR` | Trung bình | Mặc định xác thực 1:1 + liveness, áp dụng ngưỡng kép (`0.55`/`0.75` hiệu chuẩn tại `OD-08`) kèm xác minh tăng cường cho vùng mơ hồ (`TC-28`) và dự phòng QR/thủ công tức thì (`TC-24`) |
| `RSK-05` | Kiến trúc | Mock frontend lệch với backend NestJS hoặc worker Python bỏ qua bước kiểm tra nghiệp vụ | Cao | Một tệp chuẩn duy nhất `contracts/openapi.yaml` được kiểm chứng bởi test MSW & NestJS OpenAPI (`ADR-003`, `ADR-004`); worker Python hoàn toàn không trạng thái (`ADR-005`) |
| `RSK-06` | Chính sách chưa chốt | Các chính sách nghiệp vụ chưa xác nhận (mức phạt, hành vi kiosk offline, hold TTL) gây làm lại | Trung bình | Tham số hóa toàn bộ chính sách cấu hình trong `system_settings` và theo dõi minh bạch cả 12 hạng mục tại [`25-open-decisions.md`](25-open-decisions.md) |
