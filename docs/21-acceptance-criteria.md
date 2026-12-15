# 21 — Tiêu chí Nghiệm thu Đo lường được (`AC-01`..`AC-24`)

Mỗi Tiêu chí Nghiệm thu (`AC-01`..`AC-24`) xác định kết quả đạt/không đạt mang tính khách quan, kiểm chứng được và truy vết trực tiếp đến các mã yêu cầu gốc (`OBJ`, `MEM`, `PT`, `ADM`, `SYS`, `NFR`, `TC`).

---

## 1. Nền tảng, Xác thực & Phân quyền Theo vai trò

| Mã AC | Năng lực Nghiệp vụ | Tiêu chí Nghiệm thu Đo lường được | Yêu cầu Truy vết | Kiểm chứng |
| --- | --- | --- | --- | --- |
| `AC-01` | Nền tảng Kho mã & Frontend | React + Vite + TS (`strict: true`) + Tailwind + shadcn/ui + React Router + TanStack Query + RHF + Zod + MSW biên dịch sạch (`npm run build`), vượt qua `lint`, `format:check`, `typecheck`, `test` với 0 lỗi, áp dụng đúng token từ `DESIGN.md` và giao diện mặc định `vi-VN`. | `NFR-12`, `NFR-13` | CI Phase 1 |
| `AC-02` | Xác thực & Cổng theo Vai trò | Người dùng đăng nhập với vai trò `MEMBER`, `TRAINER` hoặc `ADMIN` và đi tới đúng cổng tương ứng (`/member`, `/trainer`, `/admin`). Vai trò `SYSTEM` không có route/giao diện đăng nhập. Truy cập chéo vai trò chuyển hướng về `/unauthorized`, còn backend trả `403` và ghi nhật ký kiểm toán (`TC-30`). | `MEM-01`, `PT-01`, `ADM-20`, `NFR-06` | `TC-30`, `FE-14` |

## 2. Gói tập, Buổi PT (Credit), Huấn luyện viên & Tài nguyên

| Mã AC | Năng lực Nghiệp vụ | Tiêu chí Nghiệm thu Đo lường được | Yêu cầu Truy vết | Kiểm chứng |
| --- | --- | --- | --- | --- |
| `AC-03` | Vòng đời Gói tập & Quyền lợi | Gói tập và đăng ký gói thực thi chặt các trạng thái `PENDING`, `ACTIVE`, `EXPIRED`, `FROZEN`, `SUSPENDED`, `TERMINATED`. Hội viên hết hạn/bảo lưu/tạm khóa không được đặt lịch hoặc vào phòng tập; buổi tập vượt quá ngày hết hạn gói bị từ chối; thay đổi giá gói không làm thay đổi hóa đơn cũ (`BR-M-01..10`). | `MEM-03`, `ADM-03`, `ADM-04`, `SYS-01`, `HC-06` | `TC-04`, `TC-21`, `TC-32` |
| `AC-04` | Sổ cái Buổi PT Giao dịch ACID | Giữ chỗ đặt lịch tạm giữ đúng 1 buổi PT (`BR-M-04`); hoàn tất buổi tập hoặc hủy trễ hợp lệ chỉ trừ đúng 1 lần (`BR-M-05`, `BR-M-09`); hủy đúng hạn/PT hủy/tình huống khẩn cấp chỉ hoàn đúng 1 lần (`BR-M-06`). Không phát sinh trừ kép hoặc hoàn kép khi gửi lại yêu cầu (`TC-15`, `TC-32`). | `BR-M-03..09`, `HC-07`, `NFR-07` | `TC-03`, `TC-15`, `TC-31` |
| `AC-05` | Hồ sơ PT, Ca làm việc & Nghỉ phép | PT quản lý chuyên môn, chứng chỉ, ca làm việc tách khung (split shifts), giờ nghỉ giữa ca và đơn xin nghỉ phép (`PT-02..05`). Admin thấy chính xác số buổi bị ảnh hưởng trước khi duyệt nghỉ phép (`ADM-13`). Chứng chỉ hết hạn hoặc đang nghỉ phép sẽ loại PT khỏi lịch phân công (`BR-T-01..10`). | `PT-02..05`, `ADM-02`, `ADM-13`, `HC-05`, `HC-10`, `HC-13` | `TC-05`, `TC-06`, `TC-07`, `TC-10` |
| `AC-06` | Phòng tập, Thiết bị & Giờ mở cửa | Admin cấu hình chi nhánh, giờ mở cửa, loại phòng/sức chứa, lịch bảo trì và thiết bị đặt trước so với thiết bị dùng chung (`ADM-05..07`). Không thể đặt phòng đang bảo trì hoặc đã hết sức chứa (`HC-03`, `HC-08`, `HC-09`, `HC-14`). | `ADM-05..07`, `SYS-06`, `HC-03`, `HC-08`, `HC-09`, `HC-14` | `TC-12`, `TC-13`, `TC-14`, `TC-33` |

## 3. Đặt lịch Thủ công, Lịch biểu & Xử lý Đồng thời

| Mã AC | Năng lực Nghiệp vụ | Tiêu chí Nghiệm thu Đo lường được | Yêu cầu Truy vết | Kiểm chứng |
| --- | --- | --- | --- | --- |
| `AC-07` | Lịch rảnh, Mục tiêu & Tùy chọn của Hội viên | Hội viên khai báo mục tiêu tập luyện, khung giờ rảnh bắt buộc (`[start, end)`), khung giờ ưu tiên, PT mong muốn, cờ cho phép đổi PT thay thế và khoảng nghỉ hồi phục (`MEM-05..07`). Giao diện phân biệt rõ lịch rảnh bắt buộc (ràng buộc cứng) và ưu tiên mềm. | `MEM-05`, `MEM-06`, `MEM-07`, `HC-04`, `HC-19`, `HC-20` | `FE-02`, `FE-16` |
| `AC-08` | Đặt lịch Thủ công & An toàn Đồng thời | Hội viên đặt lịch PT hoặc lớp nhóm thủ công (`MEM-09`); các lỗi trùng giờ (`TC-02`), hết buổi PT (`TC-03`), hết hạn giữ chỗ (`TC-39`) và đặt trùng đồng thời (`TC-01`, `TC-14`) đều bị chặn kèm hướng dẫn khôi phục xung đột rõ ràng (`FE-04`). | `OBJ-01`, `MEM-09`, `SYS-02`, `HC-01`, `HC-02`, `NFR-07` | `TC-01`, `TC-02`, `TC-14`, `TC-39`, `FE-04` |
| `AC-09` | Toàn vẹn Máy trạng thái Đặt lịch | Mọi chuyển đổi trạng thái (`REQUESTED` → `PROPOSED` → `CONFIRMED` → `CHECKED_IN` → `IN_PROGRESS` → `COMPLETED` / `CANCELLED` / `EXPIRED` / `NO_SHOW` / `RESCHEDULE_PENDING` / `WAITLISTED`) chỉ thực hiện qua hành động nghiệp vụ hợp lệ kèm nhật ký kiểm toán; cấm sửa trực tiếp cột trạng thái thô. | `MEM-11..13`, `PT-07..09`, `PT-12`, `SYS-14`, `NFR-06` | `TC-15`, `TC-16`, `TC-39` |
| `AC-10` | Đổi lịch Nguyên tử An toàn | Đổi lịch tạo yêu cầu thay đổi riêng giúp giữ nguyên buổi tập cũ cho tới khi buổi mới được xác nhận, hoán đổi nguyên tử (atomic) mà không giữ kép buổi PT vĩnh viễn; đổi lịch thất bại vẫn bảo toàn buổi tập hợp lệ trước đó (`TC-16`). | `MEM-12`, `PT-09`, `OBJ-05`, `NFR-07` | `TC-16` |

## 4. Xếp lịch Thông minh, Đổi lịch Động & Danh sách Chờ

| Mã AC | Năng lực Nghiệp vụ | Tiêu chí Nghiệm thu Đo lường được | Yêu cầu Truy vết | Kiểm chứng |
| --- | --- | --- | --- | --- |
| `AC-11` | Xếp lịch Tự động & Không Vi phạm Ràng buộc Cứng | Gửi yêu cầu xếp lịch tự động (`MEM-08`) hoặc chạy tối ưu theo lô của Admin (`ADM-09`) tạo ra đề xuất khả thi với `0` vi phạm ràng buộc cứng (`HC-01..20`, `NFR-05`), phân rã Điểm phù hợp (`SYS-03`), và hỗ trợ đáp ứng một phần khi không xếp đủ số buổi (ví dụ 2/3). | `OBJ-01..04`, `MEM-08`, `MEM-10`, `ADM-09`, `SYS-03`, `SYS-04`, `NFR-05` | `TC-05..08`, `TC-33`, `TC-34` |
| `AC-12` | Khả năng Giải thích & Độ chính xác Trạng thái Bộ giải | Mọi yêu cầu chưa xếp được lịch đều hiển thị mã lý do chuẩn máy đọc được và giải thích tiếng Việt (`NFR-10`). `solverJobStatus` và `solverResultStatus` tách biệt nghiêm ngặt; hết thời gian chạy trả `UNKNOWN` (không bao giờ trả `INFEASIBLE`) và giữ nguyên lịch hiện hành (`TC-09`). | `NFR-10`, `ADM-09`, `ADM-18`, `SYS-04` | `TC-08`, `TC-09`, `FE-12` |
| `AC-13` | So sánh Thuật toán & Cấu hình Quy tắc | Admin cấu hình trọng số ràng buộc mềm (`SC-01..08`, `ADM-08`) và so sánh chỉ số CP-SAT với Greedy trên cùng bản chụp dữ liệu (`ADM-18`). Giao diện chế độ mô phỏng gắn nhãn rõ dữ liệu giả lập; benchmark Phase 10 đạt `NFR-03` (`<60s`) và `NFR-04` (`<10s`). | `ADM-08`, `ADM-18`, `SC-01..08`, `NFR-03`, `NFR-04` | `FE-15`, Benchmark Ph 10 |
| `AC-14` | Công bố Lịch, Quản lý Phiên bản & Bảo vệ Chỉnh tay | Công bố kết quả tối ưu (`ADM-10`) kiểm tra `inputVersion` và từ chối bản chụp đã cũ (`TC-17`). Chỉnh sửa lịch thủ công của Admin (`ADM-11`) thực thi đầy đủ mọi ràng buộc cứng và từ chối thay đổi gây xung đột (`TC-38`). | `ADM-10`, `ADM-11`, `ADM-12`, `NFR-05`, `NFR-07` | `TC-17`, `TC-38` |
| `AC-15` | Đổi lịch Động Cục bộ & Khung giờ Khóa | Sự cố phát sinh (PT nghỉ phép `TC-10`, phòng bảo trì `TC-12`) kích hoạt tái tối ưu cục bộ nhằm cực tiểu hóa chi phí xáo trộn `C` theo thang ưu tiên; các buổi đã khóa hoặc cách giờ tập `<2h` tuyệt đối không bị tự động sửa đổi (`TC-11`), và xung đột không an toàn sẽ leo thang thành sự cố để xử lý thủ công. | `OBJ-05`, `SYS-05`, `HC-15`, `NFR-04` | `TC-10`, `TC-11`, `TC-12` |
| `AC-16` | Danh sách Chờ Công bằng & Giữ chỗ Có thời hạn | Hội viên tham gia danh sách chờ (`MEM-14`) được xếp hạng theo `Priority = w1*W + w2*E + w3*F + w4*P` kèm quy tắc phá hòa tất định. Khi có chỗ trống sẽ phát lời mời giữ chỗ có thời hạn (`SYS-07`, `SYS-14`); hội viên nhiều lần chưa được xếp lịch được cộng điểm công bằng (`TC-35`). | `OBJ-09`, `MEM-14`, `SYS-07`, `SYS-14`, `NFR-11` | `TC-08`, `TC-35` |

## 5. Sinh trắc học, Kiosk & Điểm danh Bốn tầng

| Mã AC | Năng lực Nghiệp vụ | Tiêu chí Nghiệm thu Đo lường được | Yêu cầu Truy vết | Kiểm chứng |
| --- | --- | --- | --- | --- |
| `AC-17` | Thực thi Đồng thuận Sinh trắc học & Thu hồi | Đăng ký khuôn mặt (`MEM-04`) bị chặn cho đến khi `consentStatus == GRANTED` kèm phiên bản chính sách. Thu hồi đồng thuận (`MEM-21`) lập tức thu hồi/xóa mẫu sinh trắc học (`TC-29`), chặn nhận diện khuôn mặt và vẫn giữ nguyên khả năng điểm danh bằng QR/thủ công. | `MEM-04`, `MEM-21`, `ADM-21` | `TC-29`, `FE-11` |
| `AC-18` | Đăng ký Khuôn mặt, Chất lượng, Liveness & Vệ sinh Camera | Quy trình đăng ký kiểm tra phát hiện đúng một khuôn mặt, chất lượng ảnh, chống giả mạo (`TC-20`), chống trùng lặp khuôn mặt (không tự gộp tài khoản) và quản lý phiên bản mô hình (`TC-37`). Camera trình duyệt yêu cầu hành động chủ động của người dùng và dừng toàn bộ `MediaStreamTrack` khi đóng/unmount (`FE-09`); tuyệt đối không lưu ảnh thô/vector đặc trưng ở client hoặc log. | `MEM-04`, `SYS-08`, `SYS-09`, `ADM-14` | `TC-20`, `TC-23`, `TC-37`, `FE-08..10` |
| `AC-19` | Tách biệt Nhận dạng, Cấp quyền Vào cửa & Điểm danh | Khuôn mặt thật hợp lệ (`TC-18`) vẫn phải qua kiểm tra tách biệt về tài khoản/gói tập/chi nhánh/sức chứa: gói hết hạn/bảo lưu trả `DENIED` (`TC-21`); người lạ/giả mạo/mơ hồ bị từ chối hoặc chuyển kiểm tra (`TC-19`, `TC-20`, `TC-28`); quét liên tiếp được khử trùng lặp (`TC-22`); lỗi camera/dịch vụ chuyển ngay sang dự phòng QR/thủ công (`TC-24`). | `OBJ-06`, `OBJ-07`, `MEM-15`, `MEM-16`, `SYS-08..12`, `NFR-02` | `TC-18..24`, `TC-28` |
| `AC-20` | Điểm danh Phòng tập vs. Buổi tập, Thiếu Check-out & Khiếu nại | Vào cửa lúc `16:00` chỉ ghi nhận Điểm danh Phòng tập (không tự tính cho buổi PT lúc `18:00`). Check-in trong `[-15m..+5m]` ghi `PRESENT`; `(+5m..+15m]` ghi `LATE` (`TC-25`); PT vắng mặt bảo toàn buổi PT của hội viên (`TC-26`); quên check-out được gắn cờ ngoại lệ (`TC-27`); khiếu nại (`MEM-20`) do Admin giải quyết (`ADM-16`) kèm dấu vết kiểm toán. | `MEM-17`, `MEM-20`, `PT-12`, `PT-13`, `ADM-15`, `ADM-16`, `SYS-11`, `SYS-12` | `TC-25`, `TC-26`, `TC-27` |

## 6. Vận hành, Phân tích, Mở rộng ML & Chất lượng

| Mã AC | Năng lực Nghiệp vụ | Tiêu chí Nghiệm thu Đo lường được | Yêu cầu Truy vết | Kiểm chứng |
| --- | --- | --- | --- | --- |
| `AC-21` | Vận hành Huấn luyện của PT & Thông báo | PT xem danh sách hội viên phụ trách (`PT-10`), ghi nhận tiến độ (`PT-11`), đề xuất buổi tập tiếp theo (`PT-14`), đăng ký dạy lớp nhóm (`PT-15`), xem khối lượng công việc (`PT-16`) và báo cáo sự cố (`PT-17`). Hội viên đánh giá PT (`MEM-18`) và nhận thông báo (`MEM-19`, `SYS-13`). | `MEM-18`, `MEM-19`, `PT-10`, `PT-11`, `PT-14..17`, `SYS-13` | Kiểm thử Ph 6–7 |
| `AC-22` | Phân tích Vận hành, KPI & Nhật ký Kiểm toán | Bảng điều khiển Admin hiển thị Tỷ lệ xếp lịch thành công, Hiệu suất sử dụng PT, Độ lệch tải công việc, Mật độ giờ cao điểm, Cảnh báo quá tải (`SYS-16`), các chỉ số KPI (`ADM-17`, `SYS-17`) và `audit_logs` bất biến lọc được (`ADM-19`, `SYS-19`, `NFR-06`). | `OBJ-08`, `OBJ-10`, `ADM-17`, `ADM-19`, `SYS-16`, `SYS-17`, `SYS-19`, `NFR-06`, `NFR-11` | Kiểm thử Ph 7–9 |
| `AC-23` | Ranh giới An toàn ML Tương lai (Phase 11) | Dự báo mật độ/vắng mặt và gợi ý kết hợp (`SYS-15`) tách tập huấn luyện/kiểm thử theo trục thời gian, thoái lui an toàn về quy tắc nền khi thiếu dữ liệu (`TC-36`), và **không bao giờ** ghi đè sức chứa phòng hoặc ràng buộc cứng (`TC-40`). | `OBJ-08`, `SYS-15`, `HC-08`, `NFR-05` | `TC-36`, `TC-40` |
| `AC-24` | UX Responsive, Khả năng Tiếp cận & Vệ sinh Bảo mật | Mọi màn hình vượt qua kiểm tra hiển thị responsive (`375px`..`1440px`, `NFR-12`), điều hướng bàn phím (`FE-06`), không có lỗi WCAG 2.2 AA mức nghiêm trọng/rất nghiêm trọng trên `axe-core` (`FE-07`), và không rò rỉ bí mật/PII/vector sinh trắc học trong mã nguồn, bộ nhớ trình duyệt hay nhật ký. | `NFR-12`, Ch. XVIII | `FE-05..07`, Kiểm toán bảo mật Ph 8–9 |
