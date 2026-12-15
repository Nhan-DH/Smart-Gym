# 25 — Sổ Đăng ký Quyết định Mở (`OD-01`..`OD-12`)

> **Quy tắc Quản trị (`AGENTS.md`):** Các chính sách nghiệp vụ chưa chốt, ngưỡng chưa hiệu chỉnh thực nghiệm và các điểm còn mơ hồ trong đặc tả **tuyệt đối không được** tự ý bịa đặt âm thầm trong mã nguồn. Mọi chính sách còn bỏ ngỏ từ **[Original Spec]** Chương XXVI và quá trình rà soát liên chương đều được theo dõi tại đây kèm mã chuẩn `OD-xx`, các phương án lựa chọn, **mặc định tạm thời cho chế độ mock** ở Phases 1–8 và người chịu trách nhiệm phê duyệt trước **Phase 9 (Backend)** / **Phase 10 (AI/Sinh trắc học)**.

---

## Bảng Tổng hợp

| Mã | Chủ đề | Trạng thái | Cổng Phê duyệt Mục tiêu | Người phụ trách |
| --- | --- | --- | --- | --- |
| `OD-01` | Mô hình Buổi PT (Credit) & Gói tập | `OPEN` | Trước Phase 9 | Product Owner / Vận hành Gym |
| `OD-02` | Khung phạt Hủy lịch & Quy tắc Miễn trừ | `OPEN` | Trước Phase 9 | Product Owner / Tài chính |
| `OD-03` | Chính sách Xác nhận Hai bên & Thời hạn Giữ chỗ (Hold TTL) | `OPEN` | Trước Phase 9 | Product Owner |
| `OD-04` | Giới hạn Khối lượng Công việc & Thời gian Nghỉ của PT | `OPEN` | Trước Phase 9 | Vận hành Gym / Nhân sự (HR) |
| `OD-05` | Trọng số Ràng buộc Mềm & Điểm Phù hợp (Matching Score) | `OPEN` | Trước Phase 10 | Product Owner / Kỹ sư Tối ưu hóa |
| `OD-06` | Quy mô Vận hành Mục tiêu & Lộ trình Triển khai Đa chi nhánh | `OPEN` | Trước Phase 9 | Product Owner / Kiến trúc sư |
| `OD-07` | Giới hạn Tần suất Đổi lịch & Trọng số Chi phí Xáo trộn | `OPEN` | Trước Phase 9 | Product Owner / Kỹ sư Tối ưu hóa |
| `OD-08` | Hiệu chỉnh Ngưỡng Sinh trắc học & Rà soát Tuân thủ Pháp lý Việt Nam | `OPEN` | Trước vận hành thật Phase 10 | Pháp chế / Bảo mật / Kỹ sư Sinh trắc học |
| `OD-09` | Khung giờ Check-in Buổi tập & Chính sách Đi trễ/Vắng mặt | `OPEN` | Trước Phase 9 | Vận hành Gym |
| `OD-10` | Sĩ số Tối thiểu Lớp Nhóm & Chính sách Tự động Hủy lớp | `OPEN` | Trước Phase 9 | Vận hành Gym |
| `OD-11` | Trọng số Ưu tiên Danh sách Chờ & Giới hạn Lời mời Đồng thời | `OPEN` | Trước Phase 9 | Product Owner / Kỹ sư Tối ưu hóa |
| `OD-12` | Hành vi Kiosk Ngoại tuyến & Chính sách Hàng đợi Cục bộ khi Mất mạng | `OPEN` | Trước Phase 9 | Bảo mật / Vận hành / Kiến trúc sư |

---

## Chi tiết Các Quyết định Mở

### `OD-01` — Mô hình Buổi PT (Credit) & Gói tập
- **Tham chiếu Nguồn:** `[Original Spec]` Ch. I, IV, XXVI (`BR-M-02`, `BR-M-03`).
- **Vấn đề / Điểm chưa rõ:** Gói hội viên nên gộp cứng số buổi PT vào một gói duy nhất, hay hỗ trợ mô hình kết hợp (gói nền tập tự do Free Training / lớp nhóm không giới hạn + mua thêm các gói buổi PT bổ sung có hạn dùng độc lập)?
- **Các phương án đề xuất:**
  - *Phương án A:* Mô hình gói hợp nhất (mỗi gói quy định quyền tập tự do + lớp nhóm + số buổi PT cố định chung một ngày hết hạn).
  - *Phương án B:* Mô hình kết hợp (gói nền phòng tập + các gói buổi PT mua cộng dồn, ưu tiên trừ gói sắp hết hạn trước theo Ch. IV).
- **Mặc định tạm thời cho Giai đoạn Mock Frontend (Phases 1–8):** *Phương án B* (hỗ trợ nhiều gói đang hiệu lực đồng thời, ưu tiên trừ theo ngày hết hạn sớm nhất, thể hiện trọn vẹn tình huống biên Ch. IV *"Hai gói cùng có hiệu lực đồng thời"*).
- **Yêu cầu / Tài liệu bị ảnh hưởng:** `MEM-03`, `ADM-03`, `BR-M-01..10`, `docs/08-data-model.md`, `contracts/openapi.yaml`.
- **Người phụ trách:** Product Owner / Vận hành Gym · **Trạng thái:** `OPEN`

### `OD-02` — Khung phạt Hủy lịch & Quy tắc Miễn trừ
- **Tham chiếu Nguồn:** `[Original Spec]` Ch. XIII, XXVI (`BR-M-05`, `BR-M-06`).
- **Vấn đề / Điểm chưa rõ:** Ch. XIII quy định hủy `>24h` = hoàn đủ, `2–24h` = "theo chính sách", `<2h` = "có thể mất buổi". Tỷ lệ khấu trừ cụ thể, số lần miễn phạt mỗi tháng và điều kiện chứng từ trường hợp khẩn cấp chưa được chốt.
- **Các phương án đề xuất:**
  - *Phương án A:* Nhị phân chặt (`>=24h` hoàn đủ; `<24h` trừ 1 buổi; miễn phạt 1 lần/tháng).
  - *Phương án B:* Theo bậc (`>=24h` hoàn đủ; `2–24h` hoàn lại nếu danh sách chờ lấp được chỗ, ngược lại trừ buổi; `<2h` trừ 1 buổi).
- **Mặc định tạm thời cho Giai đoạn Mock Frontend:** *Phương án A* có thể cấu hình tại `/admin/settings` (`>=24h` hoàn đủ; `2–24h` hiển thị cảnh báo phạt theo cấu hình; `<2h` trừ buổi trừ khi Admin miễn trừ; PT hủy hoặc tình huống khẩn cấp luôn hoàn 100%).
- **Yêu cầu / Tài liệu bị ảnh hưởng:** `MEM-13`, `BR-M-05`, `BR-M-06`, `TC-15`, `docs/03-business-rules.md`.
- **Người phụ trách:** Product Owner / Tài chính · **Trạng thái:** `OPEN`

### `OD-03` — Chính sách Xác nhận Hai bên & Thời hạn Giữ chỗ (Hold TTL)
- **Tham chiếu Nguồn:** `[Original Spec]` Ch. VII, VIII, XXVI (`MEM-11`, `PT-07`, `SYS-14`).
- **Vấn đề / Điểm chưa rõ:** Khi bộ tối ưu tạo buổi ở trạng thái `PROPOSED`, liệu **cả** Hội viên lẫn PT đều phải xác nhận tường minh, hay chỉ cần Hội viên xác nhận nếu buổi tập nằm trong ca làm việc đã khai báo của PT? Thời hạn giữ chỗ (TTL) chính xác trước khi chuyển sang `EXPIRED` là bao lâu?
- **Các phương án đề xuất:**
  - *Phương án A:* Xác nhận hai bên (cả Hội viên và PT phải xác nhận trong TTL, ví dụ `12h` cho lịch chạy theo tuần / `30m` cho lời mời từ danh sách chờ).
  - *Phương án B:* Chỉ cần Hội viên xác nhận với buổi PT tiêu chuẩn trong ca làm việc; xác nhận hai bên chỉ áp dụng khi ngoài ca hoặc do đổi lịch động.
- **Mặc định tạm thời cho Giai đoạn Mock Frontend:** *Phương án A* (cung cấp đầy đủ UI xác nhận/từ chối ở cả `/member/scheduling` và `/trainer/confirmations`, với TTL giữ chỗ lô tuần `12h` và lời mời danh sách chờ `30m`).
- **Yêu cầu / Tài liệu bị ảnh hưởng:** `MEM-11`, `PT-07`, `PT-08`, `SYS-14`, `TC-39`, `docs/16-scheduling-engine.md`.
- **Người phụ trách:** Product Owner · **Trạng thái:** `OPEN`

### `OD-04` — Giới hạn Khối lượng Công việc & Thời gian Nghỉ của PT
- **Tham chiếu Nguồn:** `[Original Spec]` Ch. V, VI, XXVI (`BR-T-03`, `BR-T-04`, `HC-11`, `HC-12`).
- **Vấn đề / Điểm chưa rõ:** Chương V đề xuất `8 giờ/ngày`, `40 giờ/tuần`, `15 phút` nghỉ giữa hai buổi và tối đa `3 buổi liên tiếp` dưới dạng ví dụ — chưa được Nhân sự/Vận hành phê duyệt. Cũng chưa rõ lớp nhóm có tính tương đương buổi PT trong giới hạn buổi liên tiếp hay không.
- **Các phương án đề xuất:**
  - *Phương án A:* Phê duyệt ngưỡng toàn cục `8h/ngày`, `40h/tuần`, nghỉ `15m`, tối đa `3` buổi liên tiếp và cho phép ghi đè theo từng PT.
  - *Phương án B:* Phân biệt PT toàn thời gian và bán thời gian, đồng thời cho phép nghỉ `0m` giữa hai buổi PT liền nhau tại cùng phòng nếu PT tự nguyện bật tùy chọn.
- **Mặc định tạm thời cho Giai đoạn Mock Frontend:** *Phương án A* (`8h/ngày`, `40h/tuần`, nghỉ `15m`, tối đa `3` buổi liên tiếp, cấu hình được tại `/admin/settings`).
- **Yêu cầu / Tài liệu bị ảnh hưởng:** `HC-11`, `HC-12`, `BR-T-03`, `BR-T-04`, `TC-06`, `TC-07`, `docs/16-scheduling-engine.md`.
- **Người phụ trách:** Vận hành Gym / Nhân sự (HR) · **Trạng thái:** `OPEN`

### `OD-05` — Trọng số Ràng buộc Mềm & Điểm Phù hợp (Matching Score)
- **Tham chiếu Nguồn:** `[Original Spec]` Ch. VI, XXVI (`SC-01..08`, `SYS-03`).
- **Vấn đề / Điểm chưa rõ:** Các trọng số ràng buộc mềm (`25, 20, 20, 10, 5, 5, 5, 10`), hệ số hàm mục tiêu (`α, β, γ, δ, λ`) và trọng số Điểm Phù hợp (`0.35, 0.30, 0.15, 0.10, 0.10`) là đề xuất thiết kế chưa qua kiểm chứng thực tế.
- **Các phương án đề xuất:**
  - *Phương án A:* Dùng mặc định của đặc tả cho thử nghiệm ban đầu ở Phase 10 rồi tinh chỉnh qua chạy so sánh A/B trên màn hình `/admin/algorithms`.
  - *Phương án B:* Thiết lập các bộ cấu hình sẵn theo mục tiêu kinh doanh (ví dụ *"Ưu tiên Hài lòng Hội viên"* so với *"Cân bằng Tải PT"*).
- **Mặc định tạm thời cho Giai đoạn Mock Frontend:** Dùng mặc định đặc tả (`25/20/20/10/5/5/5/10` và `0.35/0.30/0.15/0.10/0.10`), cho phép chỉnh sửa tại `/admin/algorithms` kèm kiểm tra tổng bằng 100.
- **Yêu cầu / Tài liệu bị ảnh hưởng:** `SC-01..08`, `ADM-08`, `ADM-18`, `docs/16-scheduling-engine.md`.
- **Người phụ trách:** Product Owner / Kỹ sư Tối ưu hóa · **Trạng thái:** `OPEN`

### `OD-06` — Quy mô Vận hành Mục tiêu & Lộ trình Triển khai Đa chi nhánh
- **Tham chiếu Nguồn:** `[Original Spec]` Ch. I, VI, XXV, XXVI (`NFR-03`, `NFR-08`, `HC-16`, `TC-34`).
- **Vấn đề / Điểm chưa rõ:** MVP giả định 1 chi nhánh (`500` hội viên, `20` PT, `5` phòng, `1.500` yêu cầu/tuần), trong khi `BR-T-07`, `HC-16`, `TC-34` và `NFR-08` yêu cầu hỗ trợ thời gian di chuyển liên chi nhánh và quyền lợi theo chi nhánh. Thời điểm triển khai đa chi nhánh thực tế chưa được chốt.
- **Các phương án đề xuất:**
  - *Phương án A:* Đưa `branchId` vào toàn bộ lược đồ ngay từ Phase 1/9, giao diện MVP vận hành 1 chi nhánh chính, bật ma trận thời gian di chuyển đa chi nhánh ở Phase 11.
  - *Phương án B:* Ra mắt ngay với 2+ chi nhánh và ma trận thời gian di chuyển trong Phase 9–10.
- **Mặc định tạm thời cho Giai đoạn Mock Frontend:** *Phương án A* (`branchId` hiện diện trong mọi hợp đồng OpenAPI và bộ dữ liệu giả lập với 1 chi nhánh chính + 1 chi nhánh phụ để kiểm thử từ chối sai chi nhánh và cấu hình di chuyển `TC-34`).
- **Yêu cầu / Tài liệu bị ảnh hưởng:** `NFR-08`, `HC-16`, `BR-T-07`, `TC-34`, `docs/16-scheduling-engine.md`.
- **Người phụ trách:** Product Owner / Kiến trúc sư Chính · **Trạng thái:** `OPEN`

### `OD-07` — Giới hạn Tần suất Đổi lịch & Trọng số Chi phí Xáo trộn
- **Tham chiếu Nguồn:** `[Original Spec]` Ch. IX, XIII (`MEM-12`, `SYS-05`).
- **Vấn đề / Điểm chưa rõ:** Ch. XIII ghi việc đổi lịch nhiều lần bị "giới hạn theo chính sách", và Ch. IX định nghĩa hàm `min C = w1*N_time + w2*N_pt + w3*N_room + w4*N_cancel` nhưng chưa nêu giá trị số cụ thể.
- **Các phương án đề xuất:**
  - *Phương án A:* Tối đa `2` lần đổi lịch do hội viên khởi tạo cho mỗi buổi (`6` lần/tháng); trọng số chi phí mặc định `w3(room)=1, w2(pt)=3, w1(time)=5, w4(cancel)=50`.
  - *Phương án B:* Không giới hạn đổi lịch trước `>48h`, tối đa `1` lần đổi trong khoảng `24–48h`.
- **Mặc định tạm thời cho Giai đoạn Mock Frontend:** *Phương án A* (cấu hình được tại `/admin/settings`).
- **Yêu cầu / Tài liệu bị ảnh hưởng:** `MEM-12`, `PT-09`, `SYS-05`, `SC-08`, `docs/16-scheduling-engine.md`.
- **Người phụ trách:** Product Owner / Kỹ sư Tối ưu hóa · **Trạng thái:** `OPEN`

### `OD-08` — Hiệu chỉnh Ngưỡng Sinh trắc học & Rà soát Tuân thủ Pháp lý Việt Nam
- **Tham chiếu Nguồn:** `[Original Spec]` Ch. XI, XVIII, XX, XXVI (`MEM-04`, `MEM-21`, `ADM-21`).
- **Vấn đề / Điểm chưa rõ:** (1) Các ngưỡng tương đồng `0.55` / `0.75` và khoảng cách biên top-2 chỉ là số minh họa chưa qua hiệu chỉnh. (2) Thời hạn lưu trữ mẫu sinh trắc học và ảnh kiểm toán/khiếu nại tùy chọn, yêu cầu đánh giá tác động xử lý dữ liệu cá nhân (DPIA) và hồ sơ bên kiểm soát/xử lý dữ liệu theo **Nghị định 13/2023/NĐ-CP** (và pháp luật bảo vệ dữ liệu cá nhân hiện hành tại Việt Nam) cần bộ phận pháp chế thẩm định chính thức trước khi vận hành thực tế.
- **Các phương án đề xuất:**
  - *Phương án A:* Hoàn tất rà soát pháp lý chính thức + thực nghiệm hiệu chỉnh ngưỡng trên mô hình ONNX mục tiêu (`FAR`, `FRR`, `APCER`, `BPCER`) trước khi bật check-in khuôn mặt thật ở Phase 10; luôn duy trì phương thức QR/thủ công bắt buộc.
  - *Phương án B:* Giới hạn giai đoạn đầu vận hành thực tế chỉ dùng QR + lễ tân check-in cho đến khi hoàn tất DPIA pháp lý và ký duyệt hiệu chỉnh ngưỡng.
- **Mặc định tạm thời cho Giai đoạn Mock Frontend:** Ngưỡng minh họa `0.55`/`0.75` có gắn nhãn *"Chưa hiệu chỉnh (Minh họa)"*, thời hạn lưu trữ mặc định `12` tháng sau khi ngừng hoạt động gói tập (hoặc xóa lập tức khi `WITHDRAWN`), không lưu ảnh khuôn mặt thô.
- **Yêu cầu / Tài liệu bị ảnh hưởng:** `MEM-04`, `MEM-21`, `ADM-21`, `TC-18..29`, `docs/17-face-recognition.md`, `docs/18-security-privacy.md`.
- **Người phụ trách:** Pháp chế / Trưởng nhóm Bảo mật / Kỹ sư Sinh trắc học · **Trạng thái:** `OPEN`

### `OD-09` — Khung giờ Check-in Buổi tập & Chính sách Đi trễ/Vắng mặt
- **Tham chiếu Nguồn:** `[Original Spec]` Ch. XII, XIII (`TC-25`, `TC-26`, `PT-13`).
- **Vấn đề / Điểm chưa rõ:** Ch. XII minh họa `[-15m, +5m]` = `PRESENT`, `(+5m, +15m]` = `LATE`, `>+15m` = xác minh thủ công, còn Ch. XIII ghi hội viên vắng mặt "có thể mất buổi". Số phút chính xác, mốc tự động gắn cờ vắng mặt và quy tắc trừ buổi do đi trễ cần bộ phận vận hành phê duyệt.
- **Các phương án đề xuất:**
  - *Phương án A:* Phê duyệt `[-15m, +5m]` là `PRESENT`, `(+5m, +15m]` là `LATE`, `>+15m` là `PENDING_VERIFICATION`; tự động gắn cờ nghi ngờ `NO_SHOW` ở mốc `+20m` và yêu cầu PT/Admin xác nhận trước khi trừ buổi.
  - *Phương án B:* Khung đúng giờ chặt hơn `[-10m, +5m]` và tự động chuyển `NO_SHOW` tại mốc `+15m`.
- **Mặc định tạm thời cho Giai đoạn Mock Frontend:** *Phương án A* (cấu hình được tại `/admin/settings`).
- **Yêu cầu / Tài liệu bị ảnh hưởng:** `SYS-11`, `PT-12`, `PT-13`, `TC-25`, `TC-26`, `docs/17-face-recognition.md`.
- **Người phụ trách:** Vận hành Gym · **Trạng thái:** `OPEN`

### `OD-10` — Sĩ số Tối thiểu Lớp Nhóm & Chính sách Tự động Hủy lớp
- **Tham chiếu Nguồn:** `[Original Spec]` Ch. XIV (`ADM-05`, `HC-08`).
- **Vấn đề / Điểm chưa rõ:** Ch. XIV lưu ý *"lớp quá ít học viên → hủy hoặc gộp lớp theo chính sách và thông báo"*, nhưng chưa nêu ngưỡng sĩ số tối thiểu và mốc thời gian chốt trước giờ học.
- **Các phương án đề xuất:**
  - *Phương án A:* Tối thiểu `3` học viên kiểm tra trước giờ học `6` tiếng; hệ thống gợi ý để Admin xác nhận hủy/gộp kèm tự động gửi thông báo và hoàn đủ buổi cho hội viên.
  - *Phương án B:* Tối thiểu `2` học viên kèm tự động hủy trước giờ học `12` tiếng.
- **Mặc định tạm thời cho Giai đoạn Mock Frontend:** *Phương án A* (hiện nhắc nhở để Admin xác nhận thay vì âm thầm tự hủy).
- **Yêu cầu / Tài liệu bị ảnh hưởng:** `ADM-05`, `ADM-12`, `SYS-13`, `docs/16-scheduling-engine.md`.
- **Người phụ trách:** Vận hành Gym · **Trạng thái:** `OPEN`

### `OD-11` — Trọng số Ưu tiên Danh sách Chờ & Giới hạn Lời mời Đồng thời
- **Tham chiếu Nguồn:** `[Original Spec]` Ch. X (`MEM-14`, `SYS-07`, `SYS-14`).
- **Vấn đề / Điểm chưa rõ:** Ch. X định nghĩa `Priority = w1*W + w2*E + w3*F + w4*P` và giới hạn số lời mời đồng thời cho một hội viên, nhưng chưa chỉ rõ giá trị `w1..w4`, thời hạn giữ chỗ TTL hay số lượng giữ chỗ song song tối đa trên mỗi hội viên.
- **Các phương án đề xuất:**
  - *Phương án A:* Mặc định `w1=0.35, w2=0.25, w3=0.25, w4=0.15`, tối đa `1` lời mời giữ chỗ danh sách chờ đồng thời trong cùng khung giờ giao nhau, TTL xác nhận `30` phút.
  - *Phương án B:* Thuần FIFO (`w1=1.0`) với TTL `15` phút.
- **Mặc định tạm thời cho Giai đoạn Mock Frontend:** *Phương án A* (hiển thị đầy đủ phân rã 4 thành phần điểm ưu tiên trên `/member/waitlist` và `/admin/optimization`).
- **Yêu cầu / Tài liệu bị ảnh hưởng:** `MEM-14`, `SYS-07`, `SYS-14`, `TC-35`, `docs/16-scheduling-engine.md`.
- **Người phụ trách:** Product Owner / Kỹ sư Tối ưu hóa · **Trạng thái:** `OPEN`

### `OD-12` — Hành vi Kiosk Ngoại tuyến & Chính sách Hàng đợi Cục bộ khi Mất mạng
- **Tham chiếu Nguồn:** `[Original Spec]` Ch. II (`SYS-18`), Ch. XII (`TC-24`).
- **Vấn đề / Điểm chưa rõ:** `SYS-18` yêu cầu đồng bộ dữ liệu khi mạng khôi phục, trong khi Ch. XII cấm mở cửa phòng tập khi chưa xác minh gói tập/tài khoản hết hạn hoặc bị khóa (`TC-21`, `BR-M-08`). Cấp quyền vào cửa ngoại tuyến thuần túy tiềm ẩn rủi ro mở nhầm hoặc chặn nhầm hội viên hợp lệ.
- **Các phương án đề xuất:**
  - *Phương án A (Dự phòng Lễ tân An toàn — Fail-Safe):* Khi mất mạng, cổng sinh trắc học tự động đóng an toàn (fail-closed); nhân viên dùng bản chụp quyền lợi hội viên có chữ ký số lưu tạm ngoại tuyến (cập nhật mỗi 15 phút, **không chứa vector sinh trắc học**) hoặc ghi nhận thủ công/QR kèm khóa idempotency để đồng bộ khi có mạng (`SYS-18`) và đối soát bởi Admin (`ADM-15`).
  - *Phương án B (Bộ đệm Sinh trắc học tại Biên — Local Edge Cache):* Kiosk lưu đệm trạng thái xác minh đã mã hóa cục bộ (làm tăng mạnh rủi ro an ninh vật lý thiết bị).
- **Mặc định tạm thời cho Giai đoạn Mock Frontend:** *Phương án A* (kiosk phát hiện trạng thái ngoại tuyến, chuyển sang giao diện ghi nhận QR/thủ công kèm biểu ngữ rõ ràng *"Mất kết nối — Đang chuyển sang chế độ dự phòng"* và chỉ báo hàng đợi chờ đối soát).
- **Yêu cầu / Tài liệu bị ảnh hưởng:** `SYS-18`, `ADM-14`, `ADM-15`, `TC-24`, `docs/17-face-recognition.md`, `docs/18-security-privacy.md`.
- **Người phụ trách:** Trưởng nhóm Bảo mật / Vận hành Gym / Kiến trúc sư Chính · **Trạng thái:** `OPEN`
