# 03 — Quy tắc Nghiệp vụ, Miền Trạng thái & Chuyển đổi Trạng thái

> **Thẩm quyền:** Bảo toàn toàn bộ quy tắc nghiệp vụ gốc (`BR-M-01`..`BR-M-10`, `BR-T-01`..`BR-T-10`, `HC-01`..`HC-20`, `SC-01`..`SC-08`) và bất biến vòng đời từ [`source/business-specification.md`](source/business-specification.md) (Chương IV–XVIII).  
> **Quy tắc kỹ thuật bất di bất dịch:** Mọi thay đổi trạng thái BẮT BUỘC đi qua bộ kiểm tra chuyển trạng thái miền nghiệp vụ trong NestJS (được mô phỏng trung thực bằng MSW ở Phases 1–8). Cấm tuyệt đối các endpoint `PATCH { status }` ghi đè tùy tiện.

---

## 1. Quy tắc Gói Hội viên & Sổ cái Lượt PT (`BR-M-01`..`BR-M-10`)

| Mã quy tắc | Nguyên văn tiếng Việt | Quy tắc vận hành chính thức | Nguồn gốc | Cơ chế thực thi |
| --- | --- | --- | --- | --- |
| `BR-M-01` | Có quyền sử dụng tại toàn bộ thời gian buổi tập | Khoảng hiệu lực gói tập PHẢI bao phủ **toàn bộ** buổi tập `[start_time, end_time)`, bao gồm cả buổi tập vắt qua nửa đêm (`TC-04`, `TC-33`). Gói còn hạn hôm nay nhưng hết hạn trước hoặc giữa buổi tập đều bị từ chối. | `[Đặc tả gốc]` | Kiểm tra `SYS-01` khi đặt lịch, xác nhận, đổi lịch và vào cửa |
| `BR-M-02` | Gói hỗ trợ đúng loại hình | Gói đang hoạt động PHẢI cho phép rõ ràng `sessionType` được yêu cầu (`FREE_TRAINING`, `PERSONAL_TRAINING`, hoặc `GROUP_TRAINING`). | `[Đặc tả gốc]` | Tra cứu quyền lợi gói (`HC-06`) |
| `BR-M-03` | Không vượt lượt PT khả dụng | Số lượt PT khả dụng (`totalCredits - deductedCredits - activeHeldCredits`) PHẢI `>= 1` trước khi tạo giữ chỗ hoặc đặt lịch PT (`TC-03`). | `[Đặc tả gốc]` | Khóa dòng giao dịch trên sổ cái lượt của subscription (`HC-07`) |
| `BR-M-04` | Giữ lượt khi đặt | Tạo booking hoặc giữ chỗ PT (`PROPOSED` / `CONFIRMED`) phải khóa giữ nguyên tử chính xác `1` lượt trong `credit_transactions` (`HOLD`). | `[Đặc tả gốc]` | Một ACID transaction duy nhất cùng lúc tạo booking |
| `BR-M-05` | Khấu trừ khi hoàn thành hoặc phạt hợp lệ | Lượt đang giữ chỉ chuyển sang `DEDUCT` khi buổi tập `COMPLETED` hoặc khi có hủy muộn / `NO_SHOW` bị phạt hợp lệ theo chính sách (`[Quyết định mở: OD-02]`, `[Quyết định mở: OD-09]`). | `[Đặc tả gốc]` | Thanh toán sổ cái idempotent theo khóa `(bookingId, action)` |
| `BR-M-06` | Hủy đúng hạn hoàn lượt | Hủy đúng hạn (`> 24h` trước giờ bắt đầu, hủy do PT hoặc đóng phòng gym khẩn cấp) phải giải phóng lượt giữ hoặc ghi `REFUND` ngay lập tức. | `[Đặc tả gốc]` | Bộ quy tắc hoàn lượt + giao dịch sổ cái |
| `BR-M-07` | Không sử dụng khi bảo lưu | Gói đang ở trạng thái `FROZEN` không được đặt buổi mới, xác nhận đề xuất hoặc vào phòng gym. Các buổi tương lai hiện có phải được hủy hoặc chuyển đề xuất đổi lịch trước/khi bảo lưu. | `[Đặc tả gốc]` | Cổng kiểm tra `membershipStatus` + kiểm tra trước bảo lưu |
| `BR-M-08` | Đình chỉ không đặt lịch hoặc vào gym | Gói `SUSPENDED` (hoặc tài khoản `SUSPENDED`) chặn toàn bộ đặt lịch, xác nhận, thăng hạng danh sách chờ và quyền vào gym (`TC-21`). | `[Đặc tả gốc]` | Cổng kiểm tra `accountStatus` + `membershipStatus` |
| `BR-M-09` | Không khấu trừ hai lần | Cả khấu trừ lượt lẫn hoàn lượt đều không được thực thi quá một lần cho cùng một booking (`TC-15`). | `[Đặc tả gốc]` | Ràng buộc duy nhất idempotency `(booking_id, transaction_type)` trên `credit_transactions` |
| `BR-M-10` | Thay đổi giá không ảnh hưởng giao dịch cũ | Chỉnh sửa giá hoặc điều khoản của `membership_plan` chỉ tạo phiên bản/giá mới áp dụng cho lượt mua tương lai; gói và giao dịch cũ giữ nguyên giá snapshot. | `[Đặc tả gốc]` | Lưu `price_snapshot` bất biến trên `subscriptions` & `payments` |

**Quy tắc ưu tiên nhiều gói cùng hoạt động `[Đặc tả gốc]`:** Khi hội viên đồng thời sở hữu hai gói hợp lệ cho cùng một loại hình tập, hệ thống tự động ưu tiên giữ/khấu trừ ở gói hợp lệ **gần hết hạn nhất** (`earliest end_date`, hòa thì chọn theo `id` tăng dần).

---

## 2. Quy tắc Vận hành Huấn luyện viên (`BR-T-01`..`BR-T-10`)

Các tham số tải công việc mặc định đề xuất `[Giả định]` đang chờ `[Quyết định mở: OD-04]`: `maxDailyHours = 8`, `maxWeeklyHours = 40`, `minRestMinutesBetweenSessions = 15`, `maxConsecutiveSessions = 3`. Mọi giá trị đều cấu hình được theo PT/chi nhánh trong `system_settings`.

| Mã quy tắc | Nguyên văn tiếng Việt | Quy tắc vận hành chính thức | Nguồn gốc | Cơ chế thực thi |
| --- | --- | --- | --- | --- |
| `BR-T-01` | Không trùng lịch | Một PT chỉ được phân công tối đa một buổi hoạt động (`PROPOSED`, `CONFIRMED`, `CHECKED_IN`, `IN_PROGRESS`) trong bất kỳ khoảng `[start, end)` nào giao nhau (`HC-02`, `TC-01`, `TC-02`). | `[Đặc tả gốc]` | PostgreSQL exclusion constraint + ràng buộc solver `HC-02` |
| `BR-T-02` | Trong ca làm hợp lệ | Mọi buổi tập `[start, end)` được phân công phải nằm trọn trong một ca làm liên tục đang hiệu lực (hỗ trợ ca gãy như `07:00–11:00` và `16:00–20:00`) và không chạm khung bận (`HC-05`). | `[Đặc tả gốc]` | Bộ kiểm tra bao hàm ca làm |
| `BR-T-03` | Không vượt giới hạn giờ | Tổng thời lượng dạy phân công không được vượt quá trần giờ/ngày, trần giờ/tuần hoặc số buổi liên tiếp tối đa của PT (`HC-12`, `TC-06`). | `[Đặc tả gốc]` | Bộ kiểm tra tích lũy tải công việc (`[Quyết định mở: OD-04]`) |
| `BR-T-04` | Đảm bảo nghỉ giữa buổi | Bắt buộc phải có khoảng nghỉ tối thiểu (ví dụ `15 phút`) giữa hai buổi liên tiếp của cùng một PT (`HC-11`, `TC-07`). | `[Đặc tả gốc]` | Khoảng chiếm dụng có đệm `[start, end + rest)` |
| `BR-T-05` | Không phân công khi nghỉ phép | Không được đặt hoặc đề xuất buổi tập nào rơi vào khoảng nghỉ phép đã được phê duyệt của PT (`HC-13`, `TC-05`). | `[Đặc tả gốc]` | Bộ kiểm tra loại trừ khoảng nghỉ phép |
| `BR-T-06` | Đủ chuyên môn bắt buộc | PT phải có chuyên môn phù hợp và chứng chỉ còn hạn cho mục tiêu buổi tập hoặc lớp nhóm (`HC-10`). Chứng chỉ hết hạn lập tức vô hiệu hóa ghép cặp cho các buổi yêu cầu chứng chỉ đó. | `[Đặc tả gốc]` | Kiểm tra chuyên môn hoạt động & `cert_expires_at > session.end_time` |
| `BR-T-07` | Có thời gian di chuyển chi nhánh | Ở chế độ đa chi nhánh, hai buổi liên tiếp tại hai chi nhánh khác nhau phải đảm bảo ít nhất thời gian di chuyển cấu hình (`HC-16`, `TC-34`). | `[Đặc tả gốc]` | Ma trận thời gian di chuyển chi nhánh (`[Quyết định mở: OD-06]`) |
| `BR-T-08` | Không tự ý xóa lịch xác nhận | PT không được xóa trực tiếp một buổi ở trạng thái `CONFIRMED`. PT bắt buộc phải gửi yêu cầu đổi lịch, đơn nghỉ phép hoặc quy trình hủy/sự cố để bảo vệ hội viên bị ảnh hưởng. | `[Đặc tả gốc]` | RBAC + guard chuyển trạng thái |
| `BR-T-09` | Kiểm tra tác động khi đổi ca | Chỉnh sửa ca làm hoặc chứng chỉ của PT PHẢI tính toán và hiển thị trước các buổi tương lai bị ảnh hưởng; việc xóa ca gây xung đột phải có bước xử lý/tái tối ưu rõ ràng. | `[Đặc tả gốc]` | Bộ phân tích tác động trước khi commit |
| `BR-T-10` | Loại PT ngừng làm khỏi lần xếp tiếp | PT ngừng hoạt động/nghỉ việc bị loại ngay lập tức khỏi mọi tìm kiếm đặt lịch thủ công và snapshot bộ giải tương lai; các buổi tương lai hiện có chuyển vào hàng xử lý biến động. | `[Đặc tả gốc]` | Bộ lọc `trainer.status = ACTIVE` |

---

## 3. Tóm tắt Ràng buộc Cứng & Mềm (`HC-01`..`HC-20`, `SC-01`..`SC-08`)

Mô hình toán học đầy đủ và mã hóa CP-SAT được đặc tả tại [`16-scheduling-engine.md`](16-scheduling-engine.md).

- **Ràng buộc Cứng (`HC-01`..`HC-20`) — Bắt buộc `0` vi phạm (`NFR-05`):**
  - `HC-01` Không trùng lịch hội viên · `HC-02` Không trùng lịch PT · `HC-03` Trong giờ mở cửa chi nhánh · `HC-04` Trong khung giờ rảnh hội viên đã khai báo · `HC-05` Trong ca làm việc PT · `HC-06` Gói hợp lệ bao phủ toàn buổi & đúng loại hình · `HC-07` Đủ lượt PT · `HC-08` Giới hạn sức chứa phòng/lớp · `HC-09` Khả dụng thiết bị đặt trước · `HC-10` Đủ chuyên môn PT & chứng chỉ còn hạn · `HC-11` Thời gian nghỉ bắt buộc giữa các buổi của PT · `HC-12` Giới hạn giờ ngày/tuần/buổi liên tiếp của PT · `HC-13` Không phân công khi PT nghỉ phép · `HC-14` Không xếp vào phòng đang bảo trì · `HC-15` Không tự động sửa lịch đã khóa · `HC-16` Thời gian di chuyển liên chi nhánh · `HC-17` Không xếp lịch trong quá khứ · `HC-18` Thời lượng buổi tối thiểu · `HC-19` Khoảng cách hồi phục bắt buộc giữa các buổi của hội viên (ví dụ 24h) · `HC-20` Không tự ý đổi PT khi hội viên chưa cho phép rõ ràng.
- **Ràng buộc Mềm (`SC-01`..`SC-08`) — Trọng số mặc định đề xuất `[Giả định]` (`[Quyết định mở: OD-05]`):**
  - `SC-01` Giờ ưu tiên (`25`) · `SC-02` PT yêu thích (`20`) · `SC-03` Mức khớp chuyên môn nâng cao (`20`) · `SC-04` Cân bằng tải công việc PT (`10`) · `SC-05` Giảm thời gian chờ trống của PT (`5`) · `SC-06` Phân bổ đều các buổi trong tuần (`5`) · `SC-07` Dàn tải giờ cao điểm (`5`) · `SC-08` Giảm xáo trộn lịch (`10`).
- **Ưu tiên thứ tự từ điển `[Đặc tả gốc]`:** Tối đa hóa số lượng yêu cầu được xếp lịch trước tiên, sau đó mới tối ưu mức độ hài lòng, độ phù hợp, tính công bằng và chi phí xáo trộn. Tuyệt đối **không bao giờ** đánh đổi ràng buộc cứng để lấy điểm mềm.

---

## 4. Quy tắc Sức chứa Phòng & Thiết bị (Chương XIV)

1. **Thuộc tính phòng:** Mỗi phòng có `branchId`, `roomType`, `capacity`, `availableHours`, `status` (`AVAILABLE | MAINTENANCE | CLOSED_EMERGENCY`) và danh sách thiết bị gắn kèm.
2. **Chế độ chiếm dụng `[Đặc tả gốc]`:**
   - **Lớp nhóm (Group Training)** chiếm chỗ trong phòng tối đa đến `room.capacity` (ví dụ 19/20 chỉ cho phép thêm đúng 1 chỗ; 2 lượt đặt chỗ cuối đồng thời tạo ra 1 thành công và 1 `409 CAPACITY_FULL`, `TC-13`, `TC-14`).
   - **Tập cá nhân (Personal Training)** có thể dùng chung khu tập đa PT miễn là tổng số người hoạt động đồng thời không vượt quá `room.capacity`.
   - **Tự tập (Free Training)** tính vào **sức chứa tổng thể của chi nhánh** được thực thi khi check-in (`SYS-10`, `SYS-16`).
3. **Thiết bị đặt trước so với Thiết bị dùng chung:**
   - **Thiết bị đặt trước (Reservable equipment)** (ví dụ: Rehab Reformer, Sàn Olympic Lifting) tạo bản ghi `resource_reservations` tường minh được kiểm tra bởi `HC-09`.
   - **Thiết bị dùng chung tại sàn (Shared floor equipment)** (ví dụ: tạ đơn, máy chạy bộ) được quản lý qua sức chứa khu vực/cơ sở thay vì khóa đặt trước từng buổi.
4. **An toàn & Thay đổi sức chứa:**
   - Đóng phòng khẩn cấp khi buổi tập đang diễn ra luôn ưu tiên an toàn vật lý ngay lập tức, chuyển sang xử lý sự cố và hoàn lượt không phạt.
   - Giảm sức chứa phòng hoặc điều chuyển thiết bị sang chi nhánh khác tự động kích hoạt rà soát xung đột trên mọi buổi tương lai đã xếp.
   - Lớp nhóm dưới ngưỡng sĩ số tối thiểu xử lý theo `[Quyết định mở: OD-10]` (thông báo + hủy/gộp lớp + hoàn lượt).

---

## 5. Giữ chỗ tạm thời, Ma trận Hủy lịch, Đổi lịch Nguyên tử & Danh sách chờ

### 5.1 Giữ chỗ tạm thời & Xác nhận (`[Quyết định mở: OD-03]`)

- Mọi booking ở trạng thái `PROPOSED` tạo một `booking_hold` có `expiresAt` rõ ràng (`holdTTL`, mặc định đề xuất `30 phút` cho lời mời đặt tay/danh sách chờ, `12–24 giờ` cho đề xuất theo lô tuần `[Giả định]`).
- Trong lúc giữ chỗ, khung giờ PT, chỗ phòng, thiết bị đặt trước và `1` lượt PT được khóa tạm.
- Bước xác nhận BẮT BUỘC tái kiểm tra `holdExpiresAt > now()`, phiên bản `version` của thực thể, `HC-01`..`HC-20` và hiệu lực gói tập (`TC-39`).
- Khi `holdExpiresAt <= now()`, worker `SYSTEM` (`SYS-14`) chuyển `PROPOSED -> EXPIRED` và giải phóng toàn bộ khóa giữ chỗ một cách nguyên tử.

### 5.2 Ma trận Hủy lịch & Hoàn lượt (Chương XIII) `[Đặc tả gốc]`

| Thời điểm / Nguyên nhân hủy | Do Hội viên khởi tạo | Do PT / Admin khởi tạo | Kết quả Sổ cái Lượt PT |
| --- | --- | --- | --- |
| **> 24 giờ trước khi bắt đầu** | Hoàn toàn bộ lượt / giải phóng giữ chỗ (`BR-M-06`) | Hoàn toàn bộ lượt / giải phóng giữ chỗ | `RELEASE` hoặc `REFUND` (1 lần duy nhất) |
| **2–24 giờ trước khi bắt đầu** | Theo chính sách cấu hình (`[Quyết định mở: OD-02]`) | Hoàn toàn bộ lượt / giải phóng giữ chỗ | Theo chính sách (`REFUND` / một phần / miễn phạt) |
| **< 2 giờ trước khi bắt đầu** | Có thể mất lượt theo chính sách (`[Quyết định mở: OD-02]`) | Hoàn toàn bộ lượt / giải phóng giữ chỗ + luồng biến động | `DEDUCT` (lỗi hội viên) hoặc `REFUND` (lỗi PT) |
| **Xác minh `NO_SHOW`** | Có thể mất lượt (`[Quyết định mở: OD-09]`) | **Không bao giờ** phạt hội viên khi PT vắng mặt (`TC-26`) | `DEDUCT` (hội viên vắng) hoặc `REFUND` (PT vắng) |
| **Đóng cửa phòng gym khẩn cấp** | Hoàn toàn bộ lượt | Hoàn toàn bộ lượt | `REFUND` (1 lần duy nhất) |

- **Idempotency (`TC-15`, `BR-M-09`):** Các lời gọi hủy đồng thời hoặc lặp lại đều chạy trong một transaction duy nhất; lượt PT được hoàn **tối đa một lần**. Nếu hội viên và PT hủy đồng thời, hệ thống ghi cả hai sự kiện audit và áp dụng quy tắc hoàn lượt có lợi cho hội viên.
- **Buổi đã hoàn thành:** Không thể hủy trực tiếp; hội viên phải gửi khiếu nại (`MEM-20`).

### 5.3 Đổi lịch An toàn Nguyên tử (Chương XIII)

1. Yêu cầu đổi lịch được lưu thành **thực thể tách biệt** (`schedule_changes`), giữ nguyên booking `CONFIRMED` gốc (chuyển sang `RESCHEDULE_PENDING`) cho đến khi hoàn tất hoán đổi.
2. Hệ thống tạo giữ chỗ tạm thời cho khung giờ thay thế ứng viên **mà không** khóa thêm lượt PT mới (tái sử dụng cam kết lượt của booking hiện có).
3. Khi đủ xác nhận bắt buộc, **một ACID transaction duy nhất** xác nhận khung mới, giải phóng khung cũ, cập nhật `schedule_changes` và ghi nhật ký kiểm toán.
4. Nếu đổi lịch thất bại, bị từ chối, hết hạn hoặc gặp xung đột phiên bản (ví dụ PT đồng thời nghỉ phép), giữ chỗ mới bị giải phóng và **lịch gốc giữ nguyên `CONFIRMED`** nếu vẫn hợp lệ (`TC-16`). Nếu lịch gốc cũng không còn hợp lệ, hệ thống leo thang sang xử lý sự cố và hoàn lượt.
5. Giới hạn số lần đổi lịch tối đa theo booking/tháng được cấu hình theo `[Quyết định mở: OD-07]`.

### 5.4 Chính sách Tái tối ưu Động theo Thời gian Trước Buổi tập (Chương IX)

| Thời gian trước khi bắt đầu | Chính sách `[Đặc tả gốc]` | Hành vi vận hành |
| --- | --- | --- |
| **`> 48 giờ`** | Đủ điều kiện tái tối ưu | Bộ giải cục bộ có thể đề xuất phương án tốt hơn/giải quyết biến động |
| **`24–48 giờ`** | Hạn chế thay đổi | Chỉ tái tối ưu khi cần thiết do biến động; tăng phạt xáo trộn |
| **`2–24 giờ`** | Chỉ biến động bắt buộc | Tối thiểu hóa xáo trộn theo bậc thang nghiêm ngặt: Giữ nguyên → Đổi phòng → Đổi PT (nếu `HC-20` cho phép) → Giờ gần nhất → Ngày kế tiếp |
| **`< 2 giờ` (Khóa)** | Bị khóa (`HC-15`, `TC-11`) | Tuyệt đối không tự động dời; nếu mất an toàn/bất khả thi (ví dụ PT vắng, đóng phòng), chuyển sang **Xử lý Ngoại lệ/Sự cố** + hoàn lượt |
| **Đang diễn ra (In Progress)** | Đóng băng | Không bao giờ đổi lịch; chỉ xử lý sự cố vận hành |

> **Bất biến về đồng thuận:** Tái tối ưu động **không bao giờ** tự động xác nhận âm thầm các thay đổi cần có sự đồng ý của hội viên/PT.

### 5.5 Công thức Độ ưu tiên Danh sách chờ (Chương X)

$$\text{Priority} = w_1 W + w_2 E + w_3 F + w_4 P$$

- $W$: thời gian đã chờ · $E$: mức độ gấp của ngày hết hạn gói · $F$: mức thiếu hụt công bằng / chưa được đáp ứng trong lịch sử (`TC-35`) · $P$: ưu tiên hạng dịch vụ hợp lệ (`[Quyết định mở: OD-11]`).
- **Phá hòa (Tie-breaker):** Thời gian chờ $W$ lớn hơn, tiếp theo là `id` thực thể tăng dần tất định.
- **Cổng điều kiện hợp lệ:** Trước khi mời khung giờ vừa trống, phải lọc ứng viên qua `HC-01`..`HC-20` (gói còn hạn, không trùng lịch, đủ lượt PT).
- **Giới hạn lời mời đồng thời:** Giới hạn số lời mời danh sách chờ đang mở đồng thời cho mỗi hội viên và kiểm tra số lượt khả dụng để một hội viên không thể chiếm nhiều khung giờ cùng lúc (`[Quyết định mở: OD-11]`).

---

## 6. Quy tắc Sinh trắc học, Điểm danh, Đồng thời & Bảo mật

1. **Tách biệt Bốn lớp (Bất di bất dịch):**
   - **Xác thực danh tính (`recognitionStatus` + `livenessStatus`):** Xác nhận *ai* đang đứng trước camera và đó là người thật (`TC-18`..`TC-20`, `TC-23`, `TC-28`).
   - **Phân quyền vào phòng gym (`SYS-10`):** Kiểm tra độc lập `accountStatus == ACTIVE`, `membershipStatus == ACTIVE`, đúng chi nhánh, giờ mở cửa và sức chứa cơ sở (`TC-21`). Khớp khuôn mặt **không bao giờ** đồng nghĩa với được phép vào cửa.
   - **Điểm danh phòng gym (`gym_attendances`):** Ghi nhận vào và ra cơ sở độc lập với lịch tập (`TC-22`, `TC-27`).
   - **Điểm danh buổi tập (`session_attendances`):** Đánh giá điểm danh cho buổi PT/Nhóm đã xác nhận trong cửa sổ cấu hình (cửa sổ minh họa đề xuất `[Giả định]` `[Quyết định mở: OD-09]`: `-15m` đến `+5m` = `PRESENT`, `+5m` đến `+15m` = `LATE`, `> +15m` = `PENDING_VERIFICATION`; đến lúc `16:00` cho buổi PT `18:00` chỉ ghi Điểm danh phòng gym).
2. **Quy tắc Đồng thuận & Quyền riêng tư (Chương XI & XVIII):**
   - Bắt buộc có đồng ý sinh trắc học rõ ràng theo phiên bản chính sách (`consentStatus == GRANTED`) trước khi đăng ký hoặc quét khuôn mặt.
   - Rút đồng ý (`MEM-21`, `TC-29`) lập tức thu hồi mọi template khuôn mặt đang hoạt động và chuyển hội viên sang dự phòng QR/thủ công không bị phạt.
   - Ảnh khuôn mặt gốc **không được lưu mặc định**; embedding được mã hóa khi lưu trữ, không trả về cho các API frontend thông thường và không ghi vào log.
   - Độ tương đồng gần trùng khớp với template của hội viên khác kích hoạt kiểm tra thủ công—**không bao giờ** tự động gộp tài khoản.
   - Nâng cấp mô hình (đổi `model_version`) phải kiểm tra tương thích embedding và yêu cầu đăng ký lại có kiểm soát khi không tương thích (`TC-37`).
3. **Đồng thời, Khoảng thời gian & Idempotency (Chương XVII):**
   - Mọi khoảng thời gian sử dụng khoảng nửa mở `[start, end)` lưu UTC (`TIMESTAMPTZ`), hiển thị theo `Asia/Ho_Chi_Minh`. Các buổi vắt qua nửa đêm (`23:30–00:30`) được xử lý liền mạch (`TC-33`).
   - Bắt buộc dùng khóa chống lặp (`Idempotency-Key` header) cho thanh toán (`TC-32`), đặt lịch, xác nhận, hủy lịch (`TC-15`), hoàn thành, check-in (`TC-22`) và gửi thông báo.
   - Khóa lạc quan (`version`) + kiểm tra snapshot (`inputVersion`, `TC-17`) ngăn mất cập nhật và công bố lịch từ dữ liệu cũ.
   - Thời gian chống lặp quét check-in (ví dụ `60 giây` `[Giả định]`) ngăn quét liên tiếp tạo bản ghi điểm danh trùng (`TC-22`).
   - Dấu thời gian của camera/kiosk neo theo giờ máy chủ hoặc thiết bị đồng bộ NTP có xác thực nhằm ngăn thao túng lệch đồng hồ.

---

## 7. Các Miền Trạng thái Tách biệt & Bảng Chuyển đổi Trạng thái Tường minh

Toàn bộ **10 miền trạng thái** PHẢI được giữ tách biệt hoàn toàn xuyên suốt schema CSDL, payload OpenAPI, kiểu TypeScript và badge giao diện.

### 7.1 `accountStatus`

Giá trị: `ACTIVE` | `SUSPENDED` | `CLOSED`

| Từ | Sang | Tác nhân cho phép | Điều kiện tiên quyết | Tác động phụ & Kiểm toán |
| --- | --- | --- | --- | --- |
| `(new)` | `ACTIVE` | `MEMBER` (tự đăng ký), `ADMIN` | Thông tin đăng nhập hợp lệ, duy nhất | Tạo người dùng + audit log |
| `ACTIVE` | `SUSPENDED` | `ADMIN` | Bắt buộc có lý do đình chỉ | Thu hồi phiên/token đang mở, chặn đặt lịch & vào cửa, audit log |
| `SUSPENDED` | `ACTIVE` | `ADMIN` | Lý do đình chỉ đã được giải quyết | Khôi phục đăng nhập/quyền truy cập, audit log |
| `ACTIVE` / `SUSPENDED` | `CLOSED` | `ADMIN`, `MEMBER` (yêu cầu) | Toàn bộ lịch tương lai đã hủy/xử lý, nghĩa vụ tài chính & chính sách xóa sinh trắc học đã xử lý | Khóa đăng nhập, thu hồi face templates, giữ lịch sử sổ cái/audit ẩn danh |

### 7.2 `membershipStatus` (Chương IV)

Giá trị: `PENDING` | `ACTIVE` | `EXPIRED` | `FROZEN` | `SUSPENDED` | `TERMINATED`

| Từ | Sang | Tác nhân cho phép | Điều kiện tiên quyết | Tác động phụ & Kiểm toán |
| --- | --- | --- | --- | --- |
| `(new)` | `PENDING` | `MEMBER`, `ADMIN` | Gói được mua/tạo trước ngày bắt đầu hoặc chờ xác nhận thanh toán | Snapshot giá bất biến (`BR-M-10`), audit log |
| `PENDING` | `ACTIVE` | `SYSTEM`, `ADMIN` | Thanh toán hoàn tất và `now() >= startDate` | Cấp quyền lợi & lượt PT, audit log |
| `ACTIVE` | `EXPIRED` | `SYSTEM` | `now() >= endDate` | Dừng đặt lịch mới/vào cửa; tạm dừng mục danh sách chờ, audit log |
| `EXPIRED` | `ACTIVE` | `MEMBER`, `ADMIN` | Thanh toán gia hạn hợp lệ hoàn tất | Gia hạn khoảng hiệu lực & cộng lượt, audit log |
| `ACTIVE` | `FROZEN` | `MEMBER` (trong chính sách), `ADMIN` | Đủ điều kiện bảo lưu; các lịch tương lai đã hủy hoặc gắn cờ đổi lịch | Tạm dừng đồng hồ hiệu lực (`BR-M-07`), chặn đặt lịch/vào cửa, audit log |
| `FROZEN` | `ACTIVE` | `MEMBER`, `ADMIN`, `SYSTEM` | Kết thúc kỳ bảo lưu hoặc mở lại sớm | Tiếp tục đồng hồ hiệu lực, audit log |
| `ACTIVE` / `FROZEN` | `SUSPENDED` | `ADMIN` | Lý do vi phạm chính sách/thanh toán | Chặn đặt lịch & vào cửa (`BR-M-08`), rà soát lịch tương lai, audit log |
| `SUSPENDED` | `ACTIVE` | `ADMIN` | Vi phạm đã xử lý & còn trong thời hạn | Khôi phục quyền lợi, audit log |
| `PENDING` / `ACTIVE` / `FROZEN` / `SUSPENDED` | `TERMINATED` | `ADMIN` | Lý do chấm dứt/thu hồi | Thu hồi vĩnh viễn quyền truy cập, xử lý lịch tương lai, thông báo hội viên, audit log |

### 7.3 `bookingStatus` (Chương VIII & [`diagrams/booking-state.mmd`](diagrams/booking-state.mmd))

Giá trị: `REQUESTED` | `PROPOSED` | `WAITLISTED` | `CONFIRMED` | `CHECKED_IN` | `IN_PROGRESS` | `COMPLETED` | `CANCELLED` | `EXPIRED` | `NO_SHOW` | `RESCHEDULE_PENDING`

> **Bất biến nghiêm ngặt:** Cấm **TUYỆT ĐỐI** thay đổi trạng thái tùy tiện. Mọi chuyển đổi dưới đây đều yêu cầu kiểm tra phân quyền vai trò, khóa lạc quan `version`, kiểm tra điều kiện tiên quyết, tác động phụ trong transaction và bản ghi `audit_logs` bất biến.

| Từ | Sang | Tác nhân cho phép | Điều kiện tiên quyết | Tác động phụ trong Transaction | Bắt buộc Audit |
| --- | --- | --- | --- | --- | --- |
| `(new)` | `REQUESTED` | `MEMBER`, `ADMIN` | `accountStatus=ACTIVE`, gói hợp lệ (`BR-M-01..03`), `HC-17` | Tạo bản ghi `scheduling_request` / booking | Có |
| `REQUESTED` | `PROPOSED` | `SYSTEM`, `ADMIN` | Ứng viên `(PT, time, room)` khả thi thỏa `HC-01..20` | Tạo `booking_hold` (`expiresAt`), giữ `1` lượt PT (`BR-M-04`), gửi thông báo | Có |
| `REQUESTED` | `WAITLISTED` | `SYSTEM` | Không tìm thấy ứng viên khả thi | Gắn mã lý do chuẩn máy đọc (`NFR-10`), đưa vào `waiting_list` | Có |
| `REQUESTED` | `CANCELLED` | `MEMBER`, `ADMIN` | Yêu cầu chưa được đề xuất | Đóng yêu cầu, không ảnh hưởng lượt | Có |
| `WAITLISTED` | `PROPOSED` | `SYSTEM` | Khung trống thỏa `HC-01..20` cho hội viên ưu tiên cao nhất hợp lệ | Tạo `booking_hold` có thời hạn, giữ `1` lượt PT, thông báo hội viên (`SYS-07`) | Có |
| `WAITLISTED` | `CANCELLED` | `MEMBER`, `ADMIN`, `SYSTEM` | Hội viên rút hoặc gói bị chấm dứt | Gỡ khỏi hàng đợi danh sách chờ | Có |
| `PROPOSED` | `CONFIRMED` | `MEMBER`, `TRAINER`, `ADMIN` | Giữ chỗ chưa hết hạn (`TC-39`), đủ xác nhận yêu cầu (`OD-03`), vượt qua kiểm tra cuối `HC-01..20` & lượt | Chuyển giữ chỗ thành booking xác nhận, khóa tài nguyên, gửi thông báo | Có |
| `PROPOSED` | `EXPIRED` | `SYSTEM` | `now() >= hold.expiresAt` mà chưa đủ xác nhận (`SYS-14`) | Giải phóng khóa PT/phòng/thiết bị/lượt, kích hoạt kiểm tra danh sách chờ | Có |
| `PROPOSED` | `CANCELLED` | `MEMBER`, `TRAINER` (kèm lý do), `ADMIN` | Đề xuất bị từ chối trước khi xác nhận | Giải phóng mọi khóa + lượt giữ; nếu PT từ chối thì ghi lý do & tìm thay thế | Có |
| `CONFIRMED` | `CHECKED_IN` | `SYSTEM`, `ADMIN` (dự phòng thủ công) | Xác thực điểm danh buổi tập hợp lệ trong cửa sổ cho phép (`OD-09`) | Tạo `session_attendances` (`PRESENT` hoặc `LATE`) | Có |
| `CONFIRMED` | `CANCELLED` | `MEMBER`, `ADMIN` (hoặc `TRAINER` qua luồng nghỉ phép/ngoại lệ, tuyệt đối không xóa tùy tiện `BR-T-08`) | Yêu cầu hủy hợp lệ (chưa bắt đầu) | Áp dụng ma trận hoàn/phạt Chương XIII một lần duy nhất (`BR-M-06`/`BR-M-09`), giải phóng tài nguyên, kích hoạt danh sách chờ | Có |
| `CONFIRMED` | `NO_SHOW` | `TRAINER`, `ADMIN`, `SYSTEM` | Quá thời gian ân hạn (`+15m`, `OD-09`) & xác minh hội viên vắng mặt (và PT có mặt, `TC-26`) | Đánh dấu `session_attendances=ABSENT`, tất toán lượt theo chính sách 1 lần (`BR-M-05`/`BR-M-09`) | Có |
| `CONFIRMED` | `RESCHEDULE_PENDING` | `MEMBER`, `TRAINER`, `ADMIN` | Ngoài vùng khóa (hoặc ngoại lệ Admin); tạo bản ghi `schedule_changes` riêng | **Giữ nguyên lịch gốc hoạt động**; tạo giữ chỗ tạm cho lịch thay thế mà không giữ trùng lượt | Có |
| `RESCHEDULE_PENDING` | `CONFIRMED` | `MEMBER`, `TRAINER`, `ADMIN`, `SYSTEM` | (a) Hoán đổi được xác nhận & hợp lệ, HOẶC (b) Đổi lịch bị từ chối/hết hạn/thất bại trong khi lịch gốc vẫn hợp lệ (`TC-16`) | (a) Hoán đổi nguyên tử sang lịch mới & giải phóng lịch cũ; HOẶC (b) Giải phóng giữ chỗ mới & khôi phục lịch gốc | Có |
| `RESCHEDULE_PENDING` | `CANCELLED` | `ADMIN`, `SYSTEM` | Đổi lịch thất bại VÀ lịch gốc không còn an toàn/hợp lệ | Chuyển sang nhật ký sự cố, hoàn lượt (`BR-M-06`), thông báo hội viên | Có |
| `CHECKED_IN` | `IN_PROGRESS` | `TRAINER`, `ADMIN` | Hội viên đã check-in; buổi tập bắt đầu | Ghi nhận `actual_start_time` | Có |
| `IN_PROGRESS` | `COMPLETED` | `TRAINER`, `ADMIN` | Buổi tập kết thúc (`PT-12`) | Ghi nhận `actual_end_time`, chuyển lượt giữ thành `DEDUCT` 1 lần (`BR-M-05`/`BR-M-09`), mở khóa đánh giá PT (`MEM-18`) | Có |

*Trạng thái kết thúc (Terminal states):* `COMPLETED`, `CANCELLED`, `EXPIRED`, `NO_SHOW`. Không cho phép chuyển tiếp thêm (mọi điều chỉnh hậu hoàn thành phải đi qua `attendance_disputes` có kiểm toán).

### 7.4 `solverJobStatus` so với `solverResultStatus`

Tách biệt tuyệt đối để trạng thái chạy hạ tầng không bao giờ bị nhầm với kết quả toán học của bộ giải (`TC-09`):

- **`solverJobStatus`:** `QUEUED` → `RUNNING` → (`COMPLETED` | `FAILED` | `CANCELLED`); `QUEUED` → `CANCELLED`.
- **`solverResultStatus` (chỉ có nghĩa khi `solverJobStatus == COMPLETED`):**
  - `OPTIMAL`: Tìm được phương án phân bổ tối ưu có chứng minh toán học (`0` vi phạm cứng).
  - `FEASIBLE`: Tìm được phương án hợp lệ (`0` vi phạm cứng), chưa chứng minh được tối ưu toàn cục trước khi hết thời gian (trả về nghiệm incumbent tốt nhất).
  - `INFEASIBLE`: Chứng minh toán học không tồn tại phương án hợp lệ nào dưới tập ràng buộc cứng hiện tại; giữ lịch hiện có + trả chẩn đoán xung đột.
  - `UNKNOWN`: Đạt giới hạn thời gian hoặc tài nguyên mà chưa tìm thấy nghiệm khả thi. **TUYỆT ĐỐI KHÔNG ĐƯỢC gắn nhãn hoặc hiển thị là `INFEASIBLE` (`TC-09`).**
  - `MODEL_INVALID`: Lỗi mô hình hóa nội bộ; đánh dấu job `FAILED` và kích hoạt cảnh báo kỹ thuật.

### 7.5 `gymAttendanceStatus` so với `sessionAttendanceStatus`

- **`gymAttendanceStatus`:**
  - `CHECKED_IN` → `CHECKED_OUT` (ra về bình thường qua kiosk/lễ tân)
  - `CHECKED_IN` → `OPEN_MISSING_CHECKOUT` (đóng cửa chi nhánh hoặc quá thời lượng lưu trú tối đa mà chưa check-out, `TC-27`)
  - `OPEN_MISSING_CHECKOUT` → `CHECKED_OUT` (Admin đối soát kèm audit log)
  - `(attempt)` → `DENIED` (kiểm tra quyền vào thất bại — ví dụ gói hết hạn/đình chỉ, sai chi nhánh, cơ sở đầy, `TC-21`)
- **`sessionAttendanceStatus`:**
  - `(scheduled)` → `PRESENT` (check-in trong cửa sổ `-15m`..`+5m`, `OD-09`)
  - `(scheduled)` → `LATE` (check-in trong cửa sổ `+5m`..`+15m`, `TC-25`, `OD-09`)
  - `(scheduled)` → `PENDING_VERIFICATION` (đến `> +15m` hoặc xác thực sinh trắc học mơ hồ cần PT/Admin xác nhận)
  - `PENDING_VERIFICATION` → `PRESENT` | `LATE` | `ABSENT` | `EXCUSED` (xử lý của Admin/PT kèm audit log)
  - `(scheduled)` → `ABSENT` (xác minh hội viên vắng sau cửa sổ ân hạn)
  - `(scheduled)` / `ABSENT` → `EXCUSED` (PT vắng `TC-26`, sự cố khẩn cấp gym hoặc khiếu nại được duyệt)

### 7.6 `recognitionStatus`, `livenessStatus`, và `consentStatus`

- **`recognitionStatus`:** `VERIFIED` (`similarity >= highThreshold`, ví dụ `0.75`) | `AMBIGUOUS` (`lowThreshold <= similarity < highThreshold`, ví dụ `0.55–0.75`, kích hoạt xác minh bổ sung `TC-28`) | `MISMATCH` (`similarity < lowThreshold`, `TC-19`) | `NO_FACE` | `MULTIPLE_FACES` (`TC-23`) | `POOR_QUALITY` | `SERVICE_UNAVAILABLE` (`TC-24`).
- **`livenessStatus`:** `PASS` | `FAIL` (phát hiện giả mạo → từ chối cứng + cảnh báo bảo mật `TC-20`) | `INDETERMINATE` (nhắc thực hiện thử thách/thử lại) | `NOT_RUN` (ví dụ dự phòng QR/thủ công hoặc trượt tiền kiểm chất lượng).
- **`consentStatus`:**
  - `NOT_GRANTED` → `GRANTED` (hội viên tự nguyện đồng ý rõ ràng, lưu `policyVersion` & dấu thời gian)
  - `GRANTED` → `WITHDRAWN` (hội viên rút đồng ý `MEM-21`, vô hiệu hóa ngay lập tức mọi `face_templates` đang hoạt động, `TC-29`)
  - `WITHDRAWN` → `GRANTED` (hội viên đồng ý lại theo phiên bản chính sách hiện hành và đăng ký khuôn mặt mới)

---

## 8. Các Quyết định Mở Ảnh hưởng đến Quy tắc Nghiệp vụ (`OD-01`..`OD-12`)

Mọi tham số chính sách chưa chốt đều được liên kết rõ ràng tới [`25-open-decisions.md`](25-open-decisions.md) thay vì cứng hóa âm thầm:

- **`OD-01`:** Mô hình Lượt PT & Gói tập (theo lượt hay lai không giới hạn + gói PT bổ sung).
- **`OD-02`:** Cửa sổ Phạt Hủy lịch & Quy tắc Miễn phạt (`2–24h`, `<2h`, trần miễn phạt/tháng).
- **`OD-03`:** Chính sách Xác nhận Hai phía & Thời hạn Giữ chỗ (Booking Hold TTL).
- **`OD-04`:** Giới hạn Tải công việc & Nghỉ giữa buổi của PT (`8h/day`, `40h/week`, `15m` nghỉ, `3` buổi liên tiếp).
- **`OD-05`:** Trọng số Ràng buộc Mềm (`SC-01`..`SC-08`) & Matching Score (`0.35/0.30/0.15/0.10/0.10`).
- **`OD-06`:** Quy mô Vận hành Mục tiêu & Lộ trình Đa chi nhánh (`HC-16`, `TC-34`).
- **`OD-07`:** Giới hạn Tần suất Đổi lịch & Trọng số Chi phí Xáo trộn (`w1..w4`).
- **`OD-08`:** Hiệu chuẩn Ngưỡng Sinh trắc học (`0.55`/`0.75`), Chính sách Lưu trữ & Rà soát Pháp lý Việt Nam (Nghị định 13/2023/NĐ-CP).
- **`OD-09`:** Cửa sổ Check-in Buổi tập (`-15m/+5m/+15m`) & Chính sách Ân hạn Đi muộn/Vắng mặt.
- **`OD-10`:** Sĩ số Lớp nhóm Tối thiểu & Chính sách Tự động Hủy/Gộp lớp.
- **`OD-11`:** Trọng số Ưu tiên Danh sách chờ (`w1..w4`) & Giới hạn Lời mời Đồng thời mỗi Hội viên.
- **`OD-12`:** Hành vi Kiosk Ngoại tuyến & Chính sách Hàng đợi Cục bộ khi Mất mạng (`SYS-18` vs. `SYS-10`/`TC-21` trực tiếp).
