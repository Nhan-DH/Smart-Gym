# 19 — Chiến lược Kiểm thử & Đảm bảo Chất lượng (QA & Testing Strategy)

> **Lưu ý Trung thực Tri thức (Epistemic Honesty Notice):**  
> Trong **Giai đoạn 1–8** (Frontend-First với MSW), các bài kiểm thử tự động xác minh luồng giao diện, kiểm định biểu mẫu phía client, hình dạng hợp đồng API, chuyển đổi trạng thái, khả năng tiếp cận và các phản hồi xung đột/solver/sinh trắc học **mô phỏng**. **Riêng kiểm thử mô phỏng frontend KHÔNG THỂ chứng minh an toàn đồng thời giao dịch PostgreSQL (`TC-01`, `TC-14`, `TC-31`), hiệu năng OR-Tools CP-SAT thật (`NFR-03`, `NFR-04`), hay độ chính xác sinh trắc học thực tế (`FAR`/`FRR`/`APCER`/`BPCER`).** Những bảo chứng đó đòi hỏi bộ kiểm thử ở **Giai đoạn 9 (NestJS + PostgreSQL)** và **Giai đoạn 10 (Python CP-SAT + ONNX Biometrics)**.

---

## 1. Kim tự tháp Kiểm thử Đa tầng

| Tầng | Giai đoạn Đưa vào | Công cụ | Nội dung Kiểm chứng | Điều Không thể Tự Chứng minh Độc lập |
| --- | --- | --- | --- | --- |
| **L1 — Kiểm thử Đơn vị & Logic Miền Frontend** | Giai đoạn 1 | Vitest | Lược đồ Zod, hàm tiện ích khoảng nửa mở `[start, end)`, bộ tính hiển thị Matching Score, guard chuyển trạng thái, định dạng ngày/múi giờ (`Asia/Ho_Chi_Minh`) | Khóa DB, xác thực API thật |
| **L2 — Kiểm thử Thành phần & Tích hợp MSW Frontend** | Giai đoạn 1–7 | Vitest + React Testing Library + MSW | Các cổng vai trò, biểu mẫu, trạng thái tải/rỗng/lỗi, giao diện xung đột `409`, biểu ngữ solver `UNKNOWN`/`INFEASIBLE`, cổng kiểm soát đồng ý sinh trắc học, dọn dẹp track camera | Lưu trữ backend thật, điều kiện tranh chấp SQL thật |
| **L3 — Kiểm thử E2E & Khả năng Tiếp cận Frontend** | Giai đoạn 8 | Playwright + `axe-core` | Toàn bộ hành trình người dùng (`MEMBER`, `TRAINER`, `ADMIN`, `KIOSK`), điều hướng bàn phím, các điểm gãy responsive, tuân thủ WCAG 2.2 AA | Tính tối ưu CP-SAT thật, liveness ONNX thật |
| **L4 — Kiểm thử Giao dịch & Đồng thời Backend** | Giai đoạn 9 | Jest + Supertest + Testcontainers PostgreSQL + Redis | JWT/RBAC/phân quyền cấp đối tượng thật (`TC-30`), giao dịch Prisma, ràng buộc PG `EXCLUDE USING gist`, tranh chấp đặt lịch đồng thời (`TC-01`, `TC-14`), idempotency (`TC-15`, `TC-32`), rollback khi sập tiến trình (`TC-31`) | Độ chính xác FAR/FRR sinh trắc học |
| **L5 — Bộ Kiểm thử Python Solver & Sinh trắc học** | Giai đoạn 10 | Pytest + OR-Tools CP-SAT + ONNX Runtime | Không vi phạm cứng (`HC-01`..`HC-20`), benchmark CP-SAT vs. Greedy trên tập tổng hợp 500 hội viên (`NFR-03`, `NFR-04`), solver `UNKNOWN`/`MODEL_INVALID`, hiệu chỉnh chất lượng khuôn mặt/liveness/ngưỡng (`FAR`/`FRR`/`APCER`/`BPCER`) | Trải nghiệm UX đầu-cuối trên trình duyệt |
| **L6 — Kiểm chứng Hợp đồng Full-Stack & Bảo mật** | Giai đoạn 9–10 | Trình kiểm định lược đồ OpenAPI (Spectral/Dredd), kiểm tra OWASP, kiểm thử tải k6/Locust | Không sai lệch giữa `contracts/openapi.yaml`, Frontend và NestJS; độ trễ P95 (`NFR-01`, `NFR-02`) | Chứng nhận pháp lý (`OD-08`) |

---

## 2. Ánh xạ Đầy đủ Toàn bộ 40 Ca Kiểm thử Nghiệp vụ Gốc (`TC-01`..`TC-40`)

Mọi kịch bản kiểm thử từ **[Original Spec]** Chương XXI đều được bảo toàn nguyên vẹn và ánh xạ tới từng tầng kiểm chứng và giai đoạn:

| Mã TC | Kịch bản (`[Original Spec]`) | Kết quả Mong đợi (`[Original Spec]`) | Mã Yêu cầu | Tầng Kiểm thử | Giai đoạn Mục tiêu | Phương pháp Xác minh |
| --- | --- | --- | --- | --- | --- | --- |
| `TC-01` | Hai hội viên đặt cùng một HLV và cùng khung giờ đồng thời | Đúng một lịch hợp lệ thành công; người thứ hai nhận báo xung đột | `HC-02`, `BR-T-01`, `NFR-07`, `OBJ-01` | L2 (MSW 409 UI), **L4 (PG TX/GIST)** | GĐ 4 (UI), **GĐ 9 (Thẩm quyền)** | Gửi `POST /bookings` song song trong NestJS + kiểm tra ràng buộc loại trừ PG; mô phỏng 409 bằng MSW trong RTL |
| `TC-02` | Hai buổi tập trùng/chồng lấp giờ của cùng hội viên hoặc HLV | Phát hiện xung đột và từ chối | `HC-01`, `HC-02`, `SYS-02` | L1, L2, L4, L5 | GĐ 4, GĐ 9, GĐ 10 | Unit test biên khoảng nửa mở `[start, end)` + kiểm tra chồng lấp trong NestJS/CP-SAT |
| `TC-03` | Hội viên còn `0` lượt PT khả dụng | Không thể xác nhận đặt lịch | `HC-07`, `BR-M-03`, `BR-M-04` | L2, L4, L5 | GĐ 3, GĐ 4, GĐ 9 | Kiểm thử khóa sổ cái lượt PT (`availableCredits == 0` → `422 INSUFFICIENT_PT_CREDITS`) |
| `TC-04` | Gói tập còn hạn hôm nay nhưng hết hạn trước/trong ngày tập | Bị từ chối (`MEMBERSHIP_EXPIRES_BEFORE_SESSION`) | `HC-06`, `BR-M-01`, `SYS-01` | L1, L2, L4, L5 | GĐ 3, GĐ 4, GĐ 9 | Kiểm thử biên: thời điểm kết thúc buổi `> subscription.endDate` bị chặn |
| `TC-05` | HLV đang trong thời gian nghỉ phép đã duyệt | Không được phân công bất kỳ buổi tập nào | `HC-13`, `BR-T-05`, `PT-05`, `ADM-13` | L2, L4, L5 | GĐ 4, GĐ 5, GĐ 9, GĐ 10 | Bộ tỉa ứng viên & guard đặt tay NestJS từ chối khoảng nghỉ phép |
| `TC-06` | HLV vượt giới hạn giờ làm theo ngày (`8h`) hoặc tuần (`40h`) | Không phân công vượt quá trần | `HC-12`, `BR-T-03`, `PT-16` | L4, L5 | GĐ 5 (UI), GĐ 9, GĐ 10 | Kiểm thử ràng buộc trần tải CP-SAT + xác thực phía NestJS |
| `TC-07` | Khoảng nghỉ giữa hai buổi của HLV không đủ (ví dụ `<15m`) | Không phân công | `HC-11`, `BR-T-04` | L1, L4, L5 | GĐ 4, GĐ 9, GĐ 10 | Kiểm chứng khoảng đệm nghỉ trên khoảng chiếm dụng $I^{\text{pt}}$ |
| `TC-08` | Không tồn tại phương án xếp lịch khả thi | Trả mã lý do giải thích rõ ràng + gợi ý Danh sách chờ | `NFR-10`, `MEM-14`, `SYS-07` | L2, L3, L4, L5 | GĐ 5, GĐ 8, GĐ 9, GĐ 10 | Solver trả về `u(q)=1` kèm `reasonCodes` có cấu trúc + nút CTA danh sách chờ trên UI |
| `TC-09` | Solver chạm giới hạn thời gian thực thi | Báo đúng `solverResultStatus` (`FEASIBLE` nếu có nghiệm tạm hoặc `UNKNOWN` — tuyệt đối không báo nhầm `INFEASIBLE`) | `NFR-03`, `NFR-04`, `SYS-04` | L2, L4, L5 | GĐ 5 (UI), GĐ 9, GĐ 10 | Pytest đặt timeout siêu nhỏ (`0.001s`) cho CP-SAT, khẳng định trả `UNKNOWN` và giữ nguyên lịch cũ |
| `TC-10` | HLV xin nghỉ ốm sau khi lịch đã công bố | Chạy tái xếp lịch động cục bộ chỉ trên các buổi bị ảnh hưởng | `SYS-05`, `OBJ-05`, `PT-05` | L2, L3, L4, L5 | GĐ 5, GĐ 8, GĐ 9, GĐ 10 | Kích hoạt tác động nghỉ phép → kiểm chứng thang ưu tiên M01..M05 & chi phí xáo trộn |
| `TC-11` | Buổi tập đã bị khóa (`is_locked` hoặc `<2h`) | Solver không tự động sửa đổi; xung đột mất an toàn chuyển quy trình sự cố | `HC-15`, `ADM-11`, `ADM-12` | L2, L4, L5 | GĐ 5, GĐ 9, GĐ 10 | Kiểm thử biến cố định trong solver + guard NestJS chặn tự động thay đổi |
| `TC-12` | Phòng tập đang trong khung bảo trì | Loại trừ phòng khỏi phân bổ; các buổi bị ảnh hưởng kích hoạt xếp lại | `HC-14`, `ADM-05` | L2, L4, L5 | GĐ 3, GĐ 5, GĐ 9, GĐ 10 | Tỉa khung bảo trì + guard phòng trực tiếp |
| `TC-13` | Lớp nhóm đã đầy sức chứa (ví dụ `20/20`) | Hội viên tiếp theo không thể tham gia; đề xuất danh sách chờ | `HC-08`, `MEM-14` | L2, L4, L5 | GĐ 4, GĐ 9, GĐ 10 | Kiểm thử biên sức chứa `seats == capacity` → `409/422 CAPACITY_EXHAUSTED` |
| `TC-14` | Hai hội viên tranh nhau suất cuối cùng (chỗ thứ `20`) của lớp nhóm | Đúng một người thành công; người thứ hai bị từ chối sạch sẽ | `HC-08`, `NFR-07` | L2 (UI), **L4 (PG TX)** | GĐ 4 (UI), **GĐ 9 (Thẩm quyền)** | Gửi đồng thời 2 yêu cầu tham gia lớp với khóa dòng PostgreSQL trên bảng `sessions` |
| `TC-15` | Cùng một lịch đặt bị hủy hai lần (nhấp đúp / thử lại) | Lượt PT chỉ được hoàn **tối đa một lần** (idempotent) | `BR-M-06`, `BR-M-09`, `MEM-13` | L2, **L4** | GĐ 4, **GĐ 9** | Kiểm thử `Idempotency-Key` + ràng buộc duy nhất trên sổ cái lượt PT |
| `TC-16` | Thao tác đổi lịch thất bại giữa chừng (không còn chỗ hoặc xung đột) | Buổi `CONFIRMED` ban đầu vẫn nguyên vẹn (nếu còn hợp lệ) | `MEM-12`, `PT-09`, `NFR-07` | L2, **L4** | GĐ 4, GĐ 5, **GĐ 9** | Xác minh thực thể tách biệt `schedule_changes` + rollback giao dịch |
| `TC-17` | Lịch bị thay đổi trong lúc solver đang chạy trên snapshot cũ | Phát hiện `inputVersion` lỗi thời trước khi công bố; chặn công bố | `ADM-10`, `NFR-07` | L2, **L4** | GĐ 5, **GĐ 9** | Sửa một buổi giữa lúc chụp snapshot & công bố → kỳ vọng `409 STALE_SCHEDULE_SNAPSHOT` |
| `TC-18` | Hội viên đã đồng ý và đăng ký khuôn mặt quét khuôn mặt sống hợp lệ | Danh tính `VERIFIED` → chuyển tiếp Cấp quyền Vào phòng Gym | `MEM-15`, `SYS-08`, `SYS-10` | L2, L3, L4, L5 | GĐ 6, GĐ 8, GĐ 9, GĐ 10 | Kiểm thử tích hợp đầy đủ đường ống 4 tầng |
| `TC-19` | Quét khuôn mặt chưa đăng ký / người lạ | Bị từ chối (`MISMATCH`) hoặc chuyển xác thực cấp 2 | `OBJ-07`, `SYS-08` | L2, L4, L5 | GĐ 6, GĐ 9, GĐ 10 | Độ tương đồng embedding kẻ lạ `< thresholdLow` → từ chối + ghi audit log |
| `TC-20` | Đưa ảnh in hoặc màn hình điện thoại giả mạo vào camera | `livenessStatus = FAIL` → từ chối vào cửa & ghi log giả mạo | `OBJ-07`, `SYS-09` | L2, L4, L5 | GĐ 6, GĐ 9, GĐ 10 | Kiểm thử tập dữ liệu giả mạo trong dịch vụ Python Vision + kiểm tra cảnh báo Kiosk |
| `TC-21` | Khuôn mặt sống hợp lệ nhưng gói tập `EXPIRED` hoặc `FROZEN` | Danh tính `VERIFIED`, Cấp quyền Vào cửa **`DENIED`** | `BR-M-07`, `SYS-10`, `OBJ-07` | L2, L3, **L4** | GĐ 6, GĐ 8, **GĐ 9** | Xác minh tách biệt chặt Tầng 1 (Danh tính) với Tầng 2 (Cấp quyền) |
| `TC-22` | Hội viên quét khuôn mặt liên tục trong vài giây | Khử trùng lặp; không tạo nhiều bản ghi điểm danh trùng | `SYS-11`, `NFR-07` | L2, **L4** | GĐ 6, **GĐ 9** | Gửi dồn dập `POST /attendance/check-in` trả về duy nhất một bản ghi đang mở |
| `TC-23` | Phát hiện nhiều khuôn mặt trong khung hình camera | Từ chối (`MULTIPLE_FACES`); nhắc người dùng đứng quét một mình | `SYS-08` | L2, L5 | GĐ 6, GĐ 10 | Ảnh kiểm thử nhiều khuôn mặt trong Python CV + thông báo trên Kiosk |
| `TC-24` | Camera bị ngắt kết nối hoặc dịch vụ Sinh trắc học sập | Hạ cấp mượt sang mã QR hoặc nhân viên điểm danh thủ công | `ADM-14`, `MEM-15` | L2, L3, L4 | GĐ 6, GĐ 8, GĐ 9 | Mô phỏng `NotFoundError` / HTTP `503` → xác minh hoàn tất check-in bằng QR/thủ công |
| `TC-25` | Hội viên đến trễ buổi PT đã đặt (`+5m..+15m`) | Ghi nhận `sessionAttendanceStatus = LATE` theo chính sách | `SYS-11`, `PT-12` | L1, L2, L4 | GĐ 6, GĐ 9 | Kiểm thử khung giờ theo đồng hồ server (buổi `18:00` check-in lúc `18:10` → `LATE`) |
| `TC-26` | HLV vắng mặt tại buổi tập đã xếp | Hội viên ghi nhận `PRESENT`; **không trừ/phạt lượt PT**; ghi sự cố | `BR-M-06`, `PT-13`, `ADM-15` | L2, L4 | GĐ 6, GĐ 9 | Luồng HLV vắng mặt khẳng định hoàn lượt trên sổ cái + tạo phiếu sự cố |
| `TC-27` | Hội viên vào phòng trước đó nhưng quên check-out | Gắn cờ phiên mở (`OPEN_MISSING_CHECKOUT`) để đối soát | `MEM-16`, `SYS-12`, `ADM-15` | L2, L4 | GĐ 6, GĐ 9 | Lượt vào lại hoặc job cuối ngày gắn cờ bản ghi mở mà không làm hỏng lịch sử |
| `TC-28` | Điểm tương đồng top-2 quá sát nhau (mơ hồ / song sinh) | `recognitionStatus = AMBIGUOUS` → bắt buộc xác thực cấp 2 | `SYS-08`, `OBJ-07` | L2, L4, L5 | GĐ 6, GĐ 9, GĐ 10 | Kiểm thử biên `(sim1 - sim2) < margin` hoặc dải `[low, high)` |
| `TC-29` | Hội viên rút đồng ý sinh trắc học (`MEM-21`) | `consentStatus = WITHDRAWN`; thu hồi/xóa mẫu; chặn check-in khuôn mặt | `MEM-21`, `ADM-21` | L2, L3, **L4** | GĐ 6, GĐ 8, **GĐ 9** | Gọi API rút đồng ý → xác nhận DB đã thu hồi mẫu & lượt quét kế tiếp bị chặn |
| `TC-30` | Truy cập API sai vai trò hoặc truy cập chéo dữ liệu hội viên khác | HTTP `403 Forbidden` + ghi bản ghi `audit_logs` bất biến | `ADM-20`, `NFR-06` | L2 (route guard), **L4 (API)** | GĐ 2 (UI), **GĐ 9 (Thẩm quyền)** | Hội viên A gọi lịch/điểm danh của Hội viên B → `403` + dòng audit log |
| `TC-31` | Mất điện/sập tiến trình giữa giao dịch (đặt lịch + giữ lượt PT) | Không có trạng thái dở dang/lỗi dữ liệu sau khôi phục (ACID rollback) | `NFR-07`, `NFR-09`, `BR-M-09` | **L4** | **GĐ 9** | Kiểm thử tiêm lỗi bên trong Prisma `$transaction` xác minh rollback hoàn toàn |
| `TC-32` | Callback/yêu cầu thanh toán gửi lại sau sự cố mạng | Đối soát idempotent; không tạo giao dịch trùng hay cộng đúp lượt | `BR-M-09`, `ADM-04` | L2, **L4** | GĐ 3, **GĐ 9** | Kiểm thử trùng `Idempotency-Key` thanh toán khẳng định chỉ sinh 1 dòng giao dịch |
| `TC-33` | Lịch tập/ca làm việc vắt qua nửa đêm (`00:00`) | Thời lượng & chồng lấp khoảng `[start, end)` tính chính xác | `HC-01`, `HC-02`, `HC-03` | L1, L4, L5 | GĐ 4, GĐ 9, GĐ 10 | Kiểm thử `23:30–00:30 Asia/Ho_Chi_Minh`: đổi UTC, giao nhau và phân bổ theo ngày |
| `TC-34` | HLV dạy tại hai chi nhánh khác nhau trong cùng ngày | Thực thi chặt thời gian di chuyển liên chi nhánh (`HC-16`) | `HC-16`, `BR-T-07`, `NFR-08` | L4, L5 | GĐ 9, GĐ 10 | Bộ dữ liệu đa chi nhánh xác minh khoảng đệm di chuyển giữa `Branch A` và `Branch B` |
| `TC-35` | Hội viên bị rớt lịch lặp lại qua các chu kỳ trước | Trọng số công bằng nâng ưu tiên trong CP-SAT & danh sách chờ | `OBJ-09`, `NFR-11`, `SYS-07` | L4, L5 | GĐ 5 (UI), GĐ 9, GĐ 10 | Mô phỏng nhiều tuần khẳng định hệ số công bằng giúp xếp được cho hội viên từng bị rớt |
| `TC-36` | Mô hình dự báo ML thiếu dữ liệu lịch sử | Hệ thống hạ cấp mượt về trọng số nền / quy tắc tĩnh | `SYS-15`, `OBJ-08` | L2, L4, L5 | GĐ 7 (UI), GĐ 11 | Tập dữ liệu khởi động lạnh (cold-start) kích hoạt baseline quy tắc mà không làm lỗi tối ưu |
| `TC-37` | Nâng cấp mô hình embedding khuôn mặt sang phiên bản không tương thích | Phát hiện lệch `modelVersion` & nhắc đăng ký lại an toàn | `ADM-21`, `SYS-08` | L2, L4, L5 | GĐ 6 (UI), GĐ 9, GĐ 10 | Kiểm tra lệch phiên bản trả `REENROLL_REQUIRED` + vẫn cho phép dùng QR dự phòng |
| `TC-38` | Admin sửa tay lịch gây xung đột HLV/phòng | Từ chối chỉnh sửa (`409 Conflict`) kèm chi tiết vi phạm; không bao giờ vượt qua HC | `ADM-11`, `HC-01`, `HC-02`, `NFR-05` | L2, **L4** | GĐ 5, **GĐ 9** | Endpoint sửa tay của Admin thực thi chung bộ kiểm định ràng buộc cứng |
| `TC-39` | Giữ chỗ hết hạn đúng lúc hội viên bấm Xác nhận | Server kiểm tra lại hạn giữ chỗ & tài nguyên; từ chối giữ chỗ hết hạn rõ ràng | `SYS-14`, `NFR-07` | L2, **L4** | GĐ 4, **GĐ 9** | `booking_holds.expiresAt < now()` trả về `409 HOLD_EXPIRED` |
| `TC-40` | Dự báo mật độ ML dự đoán thấp hơn lượng khách thực tế | Ràng buộc cứng sức chứa phòng/gym trực tiếp (`HC-08`) vẫn thực thi tuyệt đối | `HC-08`, `SYS-15`, `SYS-16` | L4, L5 | GĐ 9, GĐ 10, GĐ 11 | Dự báo báo 40% trong khi thực tế đạt 100% → lượt vào/đặt lịch vẫn bị chặn tại ngưỡng trần |

---

## 3. Kịch bản QA Chuyên biệt cho Frontend (`FE-01`..`FE-16`)

Thực thi xuyên suốt **Giai đoạn 1–8** bằng Vitest + RTL + MSW + Playwright + `axe-core`:

| Mã | Kịch bản QA Frontend | Tiêu chí Khẳng định (Assertion) |
| --- | --- | --- |
| `FE-01` | Trạng thái Đang tải (Loading), Rỗng (Empty) và Lỗi (Error) trên mọi màn hình dữ liệu | Hiển thị `SkeletonLoader` khi đang tải; có `EmptyState` kèm hành động và nút thử lại khi lỗi 500/mất mạng |
| `FE-02` | Kiểm định biểu mẫu với Zod + React Hook Form | Hiển thị lỗi tiếng Việt nội tuyến (`vi-VN`), đưa tiêu điểm tới trường lỗi đầu tiên, chặn gửi khi chưa hợp lệ |
| `FE-03` | Chống gửi trùng lặp (Duplicate submission protection) | Nút mutation bị vô hiệu hóa & hiện spinner khi đang gửi; gắn `Idempotency-Key` cho các yêu cầu POST trọng yếu |
| `FE-04` | Phục hồi giao diện khi gặp `409 Conflict` đồng thời | Hiển thị biểu ngữ xung đột rõ ràng kèm sai khác/mã lý do & nút làm mới một chạm (đặt tay, suất cuối lớp, snapshot cũ) |
| `FE-05` | Các điểm gãy đáp ứng (`375px`, `768px`, `1280px`, `1440px`) | Không tràn ngang (zero horizontal overflow), bảng đọc tốt (cuộn/chuyển thẻ), lịch & Kiosk sử dụng thuận tiện |
| `FE-06` | Điều hướng thuần bàn phím & quản lý tiêu điểm | Toàn bộ modal, drawer, tab, dropdown và thao tác lịch dùng được bằng Tab/Enter/Esc kèm vòng lấy nét rõ ràng |
| `FE-07` | Kiểm toán khả năng tiếp cận WCAG 2.2 AA tự động (`axe-core`) | Không có vi phạm `axe` mức critical/serious trên các đường dẫn chính của Login, Member, Trainer, Admin và Kiosk |
| `FE-08` | Từ chối quyền camera (`NotAllowedError`) | Hiển thị hướng dẫn tiếng Việt rõ ràng + phương án dự phòng QR/thủ công ngay lập tức mà không treo giao diện |
| `FE-09` | Giải phóng luồng track camera (`MediaStreamTrack.stop`) | Spy trong unit/integration test xác minh `track.stop()` được gọi khi đóng modal, rời bước chụp, unmount và đổi route |
| `FE-10` | Bảo vệ camera trong ngữ cảnh không an toàn | Khi `window.isSecureContext === false`, nút camera bị vô hiệu hóa kèm giải thích HTTPS + phương án QR dự phòng |
| `FE-11` | Cổng kiểm soát đồng ý sinh trắc học | Đăng ký khuôn mặt & bật camera bị chặn tuyệt đối khi `consentStatus !== GRANTED`; rút đồng ý cập nhật UI ngay |
| `FE-12` | Hiển thị phân biệt `UNKNOWN` với `INFEASIBLE` và `FEASIBLE` (`0` buổi xếp được) | Huy hiệu & giải thích tiếng Việt tách biệt; `UNKNOWN` không bao giờ hiển thị "Vô nghiệm"; vẫn giữ lịch cũ hiển thị |
| `FE-13` | Khả năng chống chịu khi MSW mô phỏng rớt mạng & thử lại | Rớt mạng mô phỏng kích hoạt error boundary / toast thân thiện mà không làm hỏng dữ liệu query đang cache |
| `FE-14` | Route guard theo vai trò & trang `/unauthorized` | `MEMBER` vào `/admin` hoặc `TRAINER` vào `/member` chuyển hướng gọn gàng; sidebar chỉ hiển thị đường dẫn được cấp quyền |
| `FE-15` | Biểu ngữ công bố chế độ mô phỏng (`VITE_ENABLE_MSW=true`) | Mọi màn hình demo tối ưu & sinh trắc học hiển thị rõ huy hiệu mô phỏng; tuyệt đối không lưu PII/embedding thật trong storage |
| `FE-16` | Định dạng múi giờ & khoảng nửa mở | Mọi thẻ lịch hiển thị theo `Asia/Ho_Chi_Minh` (`HH:mm–HH:mm`, `dd/MM/yyyy`), bao gồm khung giờ vắt qua nửa đêm (`TC-33`) |

---

## 4. Đường ống Cổng Chất lượng CI Tương lai (Đưa vào từ Giai đoạn 1)

> **Lưu ý Trung thực Giai đoạn 0:** Không tồn tại `package.json`, mã nguồn ứng dụng hay npm script nào ở Giai đoạn 0. Các lệnh dưới đây sẽ được khởi tạo tại **Giai đoạn 1 (`T-0101`..`T-0105`)** và thực thi bắt buộc trên mọi Pull Request qua GitHub Actions.

```yaml
# Các giai đoạn Cổng Chất lượng GitHub Actions dự kiến (Khởi tạo ở Giai đoạn 1, mở rộng ở Giai đoạn 8-10)
# 1. Kiểm tra Tĩnh (Giai đoạn 1+):
#    npm run lint           # ESLint (chính sách 0 cảnh báo cho mã ứng dụng)
#    npm run format:check   # Kiểm tra định dạng Prettier
#    npm run typecheck      # tsc --noEmit (strict: true)
# 2. Kiểm thử Đơn vị & Thành phần (Giai đoạn 1+):
#    npm run test           # Vitest + RTL + MSW
# 3. Đóng gói Sản xuất (Giai đoạn 1+):
#    npm run build          # Xác minh bundle sản xuất Vite
# 4. E2E & Khả năng Tiếp cận (Giai đoạn 8+):
#    npm run test:e2e       # Playwright + axe-core WCAG 2.2 AA
# 5. Tích hợp Backend (Giai đoạn 9+):
#    npm --workspace=backend run test:e2e   # NestJS Jest + PostgreSQL + Redis
# 6. Python Solver & Sinh trắc học (Giai đoạn 10+):
#    pytest services/scheduling-solver services/face-recognition
```
