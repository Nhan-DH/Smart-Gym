# 16 — Đặc tả Bộ máy Tối ưu Xếp lịch Phòng Gym Đa Ràng buộc

> **Thẩm quyền & Nhãn Tri thức:**  
> Tài liệu này định nghĩa mô hình toán học, hệ ràng buộc, phân cấp hàm mục tiêu, logic tái xếp lịch động, ưu tiên danh sách chờ, ngữ nghĩa trạng thái tác vụ/kết quả solver, danh mục mã lý do và giao thức kiểm chứng cho bộ máy xếp lịch Smart Gym.  
> Các nhãn được sử dụng xuyên suốt: **[Original Spec]** (trích xuất nguyên bản từ `docs/source/business-specification.md`), **[Proposed Technical Decision]**, **[Assumption]**, **[Open Decision: OD-xx]** và **[Future Enhancement]**.

---

## 1. Định nghĩa Bài toán & Phạm vi Vận hành

Bộ máy Xếp lịch Smart Gym giải quyết **Bài toán Tối ưu Xếp lịch Phòng Gym Đa Ràng buộc (Multi-Constraint Gym Scheduling Optimization Problem)** (**[Original Spec]**, Chương VI): phân bổ nguồn lực hữu hạn gồm Huấn luyện viên Cá nhân (`PT`), phòng tập và thiết bị cần đặt trước cho các yêu cầu tập luyện của hội viên trên một khung thời gian rời rạc, đồng thời đảm bảo tuyệt đối không có bất kỳ vi phạm ràng buộc cứng nào (`NFR-05`, `OBJ-01`..`OBJ-05`, `OBJ-09`, `OBJ-10`).

### 1.1 Hình thức Tập luyện & Biểu diễn Thời gian

| Hình thức Tập luyện | Ngữ nghĩa Phân bổ | Tham chiếu |
| --- | --- | --- |
| `FREE_TRAINING` | Tự tập không kèm HLV (`trainerId = null`); bị giới hạn bởi giờ mở cửa chi nhánh và sức chứa phòng gym/khu vực. | `[Original Spec]` Ch. I, XIV |
| `PERSONAL_TRAINING` | 1 Hội viên ↔ 1 HLV + phòng/khu vực phù hợp + thiết bị đặt trước tùy chọn. Tiêu thụ 1 lượt PT khi hoàn thành hoặc áp dụng phạt hợp lệ (`BR-M-04`, `BR-M-05`). | `[Original Spec]` Ch. I, IV, VI |
| `GROUP_TRAINING` | Nhiều Hội viên ↔ 1 HLV + 1 Phòng tập bị giới hạn bởi `room.capacity` (và tùy chọn sĩ số tối thiểu mở lớp `[Open Decision: OD-10]`). | `[Original Spec]` Ch. I, XIV |

- **Múi giờ Mặc định:** `Asia/Ho_Chi_Minh` (`UTC+07:00`) cho mọi quy tắc nghiệp vụ (giờ mở cửa, ca làm việc HLV, hạn mức tải theo ngày/tuần, giờ cao điểm, khung giờ vắt qua nửa đêm `TC-33`). **[Proposed Technical Decision]**
- **Ngữ nghĩa Khoảng Thời gian:** Mọi lịch tập, giữ chỗ, ca làm việc, ngày nghỉ phép, khung bảo trì và khoảng nghỉ giữa ca đều sử dụng **khoảng nửa mở** `[start, end)` lưu trong PostgreSQL dưới dạng UTC `TIMESTAMPTZ`. Hai khoảng `[a, b)` và `[c, d)` giao nhau khi và chỉ khi `a < d && c < b`. Hai buổi nối tiếp `[17:00, 18:00)` và `[18:00, 19:00)` **không** trùng lặp trừ khi khoảng nghỉ bắt buộc (`HC-11`, `HC-16`, `HC-19`) kéo dài khoảng chiếm dụng. **[Original Spec]** Ch. XVII; **[Proposed Technical Decision]**
- **Khung giờ Vắt qua Nửa đêm (`TC-33`):** Nếu chi nhánh hoạt động quá `00:00` hoặc ca làm/buổi tập vắt qua nửa đêm, phép tính giao nhau và thời lượng thực hiện trên mốc UTC tuyệt đối (`TIMESTAMPTZ`), trong khi giới hạn tải theo ngày (`HC-12`) quy đổi số phút theo tỷ lệ hoặc theo ngày nghiệp vụ lúc bắt đầu buổi tập (`Asia/Ho_Chi_Minh`, có thể cấu hình). **[Proposed Technical Decision]**

### 1.2 Quy mô Vận hành Mục tiêu (Cơ sở Mô phỏng)

Theo **[Original Spec]** Chương VI (và cần xác nhận thực tế nghiệp vụ tại **[Open Decision: OD-06]**):

| Chiều Quy mô | Cơ sở Mô phỏng | Ghi chú |
| --- | --- | --- |
| Hội viên đang hoạt động (`|M|`) | `500` | MVP đơn chi nhánh; kiến trúc sẵn sàng đa chi nhánh (`NFR-08`) |
| Huấn luyện viên Cá nhân (`|P|`) | `20` | Mỗi HLV có chuyên môn, chứng chỉ, ca làm việc, giới hạn tải |
| Phòng / Khu vực (`|R|`) | `5` | Phân loại phòng rõ ràng kèm sức chứa & danh mục thiết bị |
| Độ mịn Lưới Thời gian (`|T|`) | `64` khung/ngày | Khung `15` phút trải trên `16` giờ hoạt động (ví dụ `06:00–22:00`) **[Assumption]** |
| Chân trời Lập lịch (Planning Horizon) | `7` ngày | Tối ưu theo lô hàng tuần (`448` khung giờ/tuần) |
| Khối lượng Yêu cầu (`|Q|`) | `1,500` yêu cầu/tuần | Kết hợp PT 1-1, đặt lớp nhóm và yêu cầu xếp lịch tự động |

---

## 2. Đầu vào, Đầu ra & Ranh giới Kiến trúc

Theo [ADR-004](decisions/ADR-004-nestjs-backend.md) và [ADR-005](decisions/ADR-005-python-ai-services.md):

- **NestJS** dựng một `SchedulingSnapshot` bất biến có gắn phiên bản (`inputVersion` / `scheduleVersion`), gửi tác vụ bất đồng bộ sang **Python Optimization Service** phi trạng thái (`services/scheduling-solver`) và nhận lại `SolverProposal`.
- **Python TUYỆT ĐỐI KHÔNG ghi** vào `sessions`, `bookings`, `booking_holds`, `credit_transactions` hoặc `subscriptions`.
- **NestJS kiểm định lại (re-validate)** mọi phân công đề xuất với trạng thái PostgreSQL trực tiếp và `inputVersion` (`TC-17`) trước khi tạo các bản ghi giữ chỗ tạm `PROPOSED` hoặc cam kết `schedule_version` mới.

### 2.1 Dữ liệu Đầu vào của Solver Snapshot

1. **Siêu dữ liệu Snapshot:** `runId`, `branchId`, `horizonStart`, `horizonEnd`, `timezone` (`Asia/Ho_Chi_Minh`), `inputVersion`, `algorithm` (`CP_SAT` | `GREEDY`), `timeLimitSeconds`, `objectiveWeights`, `softWeights`.
2. **Tập Yêu cầu (`Q`):** Mã hội viên, loại hình tập, mục tiêu, chuyên môn/chứng chỉ bắt buộc, số buổi mong muốn/tuần (`count`), thời lượng (ví dụ `60` phút), các khung thời gian rảnh bắt buộc (`[start, end)`), khung giờ ưu tiên, mã HLV ưu tiên, `allowSubstituteTrainer` (boolean), `allowOutsidePreferredTime` (boolean, nhưng vẫn phải nằm trong thời gian rảnh bắt buộc), khoảng nghỉ tối thiểu giữa các buổi của hội viên (ví dụ `24h`), mã chi nhánh, khung hiệu lực gói tập đang hoạt động & số lượt PT khả dụng, chỉ số thiếu hụt công bằng (fairness deficit).
3. **Tập Huấn luyện viên (`P`):** Chuyên môn, các chứng chỉ còn hạn kèm mốc thời gian hết hạn, các khoảng ca làm việc (hỗ trợ ca tách và giờ nghỉ giữa ca), đơn nghỉ phép đã duyệt, giới hạn giờ/ngày & giờ/tuần, thời gian nghỉ bắt buộc giữa hai buổi, số buổi liên tiếp tối đa, phân công chi nhánh, ma trận thời gian di chuyển liên chi nhánh, điểm đánh giá lịch sử.
4. **Tài nguyên (`R`, Thiết bị):** Giờ mở cửa chi nhánh, loại phòng, sức chứa, khung bảo trì/ngưng hoạt động, đơn vị thiết bị đặt trước & khung bảo trì thiết bị.
5. **Trạng thái Lịch Hiện hành:** Các buổi `CONFIRMED` / `CHECKED_IN` / `IN_PROGRESS`, cờ `is_locked`, các bản ghi `booking_holds` còn hiệu lực chưa hết hạn và ngưỡng khóa theo thời gian chuẩn bị (lead-time lock).

### 2.2 Dữ liệu Đầu ra của Solver

- `solverResultStatus`: `OPTIMAL | FEASIBLE | INFEASIBLE | UNKNOWN | MODEL_INVALID`
- `executionTimeMs`, `objectiveValue`, `bestBound`, `optimalityGap`
- `proposedAssignments[]`: `(requestId, memberId, trainerId, roomId, equipmentIds[], startTime, endTime, matchingScore, scoreBreakdown, softConstraintBreakdown)`
- `unscheduledRequests[]`: `(requestId, memberId, reasonCodes[], humanExplanationVi, humanExplanationEn, recommendedActions[])` (`NFR-10`)
- `hardViolationCount`: bắt buộc bằng `0` (`NFR-05`)
- `metrics`: tỷ lệ xếp lịch thành công, hiệu suất sử dụng giờ từng HLV, phương sai tải công việc, điểm hài lòng sở thích, chi phí xáo trộn (cho phiên tái xếp lịch).

---

## 3. Công thức Toán học (Mathematical Formulation)

### 3.1 Tập hợp & Biến Quyết định (`[Original Spec]` Ch. VI)

- Gọi $M$ = tập hội viên, $P$ = tập HLV, $T$ = tập chỉ số mốc bắt đầu khung giờ rời rạc (lưới 15 phút), $R$ = tập phòng tập, $E$ = tập loại thiết bị đặt trước, $Q$ = tập đơn vị nhu cầu buổi tập đơn lẻ (một hội viên yêu cầu 3 buổi/tuần được tách thành 3 đơn vị nhu cầu liên kết $q_1, q_2, q_3 \in Q$ dùng chung ràng buộc lượt PT và giãn cách cấp hội viên **[Proposed Technical Decision]**).
- Với mỗi đơn vị nhu cầu $q \in Q$, gọi $\mathcal{C}(q) \subseteq P \times T \times R$ là **tập bộ ứng viên khả thi sau tỉa nhánh** được tạo trước khi dựng mô hình CP-SAT.
- **Biến Quyết định:**
  $$x_{q,p,t,r} \in \{0, 1\} \quad \forall q \in Q,\; (p,t,r) \in \mathcal{C}(q)$$
  $$u_q \in \{0, 1\} \quad \forall q \in Q \quad (\text{bằng 1 nếu yêu cầu } q \text{ không được xếp lịch})$$
- **Khoảng Chiếm dụng:** Gọi $I(q, t) = [t,\; t + \text{dur}(q))$ là khoảng diễn ra buổi tập, và $I^{\text{pt}}(q, p, t) = [t,\; t + \text{dur}(q) + \text{rest}(p))$ là khoảng chiếm dụng hiệu lực của HLV bao gồm khoảng nghỉ bắt buộc giữa hai buổi (`HC-11`).

### 3.2 Tỉa Ứng viên Tiền Xử lý — Candidate Generation Pruning (`[Proposed Technical Decision]`)

Việc khởi tạo ngây thơ $|Q| \times |P| \times |T| \times |R| = 1{,}500 \times 20 \times 448 \times 5 \approx 6.72 \times 10^7$ biến nhị phân sẽ vượt giới hạn bộ nhớ và thời gian giải (`NFR-03`). Trước khi gọi CP-SAT, bộ sinh ứng viên loại bỏ tĩnh mọi bộ $(q, p, t, r)$ vi phạm các ràng buộc cứng một ngôi (unary hard constraints):
- Ngoài giờ mở cửa chi nhánh (`HC-03`) hoặc nằm trong quá khứ (`HC-17`)
- Ngoài khung rảnh bắt buộc của hội viên (`HC-04`) hoặc ngoài phạm vi hiệu lực gói tập (`HC-06`)
- Ngoài ca làm việc của HLV (`HC-05`), trùng lịch nghỉ phép HLV (`HC-13`), thiếu chuyên môn/chứng chỉ bắt buộc (`HC-10`), hoặc vi phạm không cho phép đổi HLV thay thế (`HC-20`)
- Phòng đang bảo trì (`HC-14`), sai loại phòng, hoặc không đủ thời lượng tối thiểu của buổi tập (`HC-18`)

Kỹ thuật tỉa nhánh này thường giảm số biến quyết định hoạt động đi **>95%** trong khi đảm bảo không làm mất bất kỳ nghiệm tối ưu khả thi nào.

### 3.3 Hệ Phương trình Phân bổ & Không Trùng lặp Cốt lõi (`[Original Spec]` Ch. VI)

1. **Phân bổ Chính xác hoặc Chưa xếp được:**
   $$\forall q \in Q: \quad \sum_{(p,t,r) \in \mathcal{C}(q)} x_{q,p,t,r} + u_q = 1$$
2. **Không Trùng lịch HLV (kèm Khoảng nghỉ Giữa buổi):**
   $$\forall p \in P,\; \forall s \in T: \quad \sum_{q,t,r:\; s \in I^{\text{pt}}(q,p,t)} x_{q,p,t,r} \le 1 - \text{locked}_{p,s}$$
3. **Không Trùng lịch Hội viên:**
   $$\forall m \in M,\; \forall s \in T: \quad \sum_{q \in Q_m} \sum_{p,t,r:\; s \in I(q,t)} x_{q,p,t,r} \le 1 - \text{locked}_{m,s}$$
4. **Giới hạn Sức chứa Phòng:**
   $$\forall r \in R,\; \forall s \in T: \quad \sum_{q,p,t:\; s \in I(q,t)} \text{seats}(q) \cdot x_{q,p,t,r} \le \text{cap}(r, s) - \text{lockedSeats}_{r,s}$$

---

## 4. Danh mục Đầy đủ 20 Ràng buộc Cứng (`HC-01`..`HC-20`)

Mọi ràng buộc cứng đều **bất khả xâm phạm** (`NFR-05`: `hardViolations = 0`). Solver **không bao giờ** nới lỏng một ràng buộc cứng để đánh đổi lấy điểm ràng buộc mềm cao hơn (**[Original Spec]** Ch. VI).

| Mã | Ràng buộc (`[Original Spec]`) | Điều kiện Hình thức | Lớp Thực thi | Quy tắc / TC Liên quan |
| --- | --- | --- | --- | --- |
| `HC-01` | Không trùng lịch hội viên | $\forall m,s:\; \sum_{q \in Q_m, s \in I(q,t)} x_{q,p,t,r} \le 1$ (gồm cả buổi đã xác nhận/đang giữ chỗ) | CP-SAT + NestJS TX + PG exclusion | `SYS-02`, `TC-02` |
| `HC-02` | Không trùng lịch HLV | $\forall p,s:\; \sum_{s \in I(q,t)} x_{q,p,t,r} \le 1$ (gồm cả buổi đã xác nhận/đang giữ chỗ) | CP-SAT + NestJS TX + PG `EXCLUDE USING gist` | `BR-T-01`, `TC-01`, `TC-02`, `TC-38` |
| `HC-03` | Trong giờ mở cửa chi nhánh | $[t, t+\text{dur}(q)) \subseteq \text{OpenHours}(\text{branch}(q), \text{date}(t))$ | Candidate Pruning + NestJS | `ADM-07`, `TC-33` |
| `HC-04` | Trong khung rảnh bắt buộc của hội viên | $[t, t+\text{dur}(q)) \subseteq \bigcup \text{Avail}(m)$ | Candidate Pruning + NestJS | `MEM-06` |
| `HC-05` | Trong ca làm việc hợp lệ của HLV | $[t, t+\text{dur}(q)) \subseteq \bigcup \text{Shift}(p)$ (loại trừ giờ nghỉ giữa ca) | Candidate Pruning + NestJS | `BR-T-02`, `PT-03`, `PT-04` |
| `HC-06` | Gói tập còn hiệu lực phủ trọn toàn bộ buổi tập | `membershipStatus == ACTIVE`, gói hỗ trợ `sessionType`, và $[t, t+\text{dur}(q)) \subseteq [\text{sub.start}, \text{sub.end})$ | Candidate Pruning + NestJS TX | `BR-M-01`, `BR-M-02`, `BR-M-07`, `BR-M-08`, `TC-04` |
| `HC-07` | Trong giới hạn lượt PT khả dụng | $\sum_{q \in Q_m^{\text{PT}}} (1 - u_q) \le \text{availableCredits}(m)$ | CP-SAT + Khóa dòng NestJS TX | `BR-M-03`, `BR-M-04`, `TC-03` |
| `HC-08` | Trong sức chứa phòng / lớp / phòng gym | Số chỗ hoạt động tại phòng $r$ ở khung $s \le \text{cap}(r, s)$ | CP-SAT + NestJS TX | `ADM-05`, `TC-13`, `TC-14`, `TC-40` |
| `HC-09` | Trong số lượng thiết bị cần đặt trước | Số đặt đồng thời thiết bị $e$ ở khung $s \le \text{availableQty}(e, s)$ (thiết bị sàn dùng chung không khóa cứng) | CP-SAT + NestJS TX | `ADM-06`, Ch. XIV |
| `HC-10` | Chuyên môn HLV & chứng chỉ còn hiệu lực | $\text{reqSpec}(q) \subseteq \text{spec}(p)$ và mọi chứng chỉ bắt buộc còn hạn tại $t + \text{dur}(q)$ | Candidate Pruning + NestJS | `BR-T-06`, Ch. V |
| `HC-11` | Thời gian nghỉ bắt buộc giữa hai buổi của HLV | Với mọi cặp buổi $q_1, q_2$ của HLV $p$, $t_2 \ge t_1 + \text{dur}(q_1) + \text{rest}(p)$ (đề xuất mặc định `15m`, `[Open Decision: OD-04]`) | CP-SAT (khoảng chiếm dụng `I^pt`) + NestJS | `BR-T-04`, `TC-07` |
| `HC-12` | Trần giờ/ngày, giờ/tuần & số buổi liên tiếp của HLV | $\sum_{\text{day}} \text{dur} \le H_{\text{day}}(p)$ (ví dụ `8h`), $\sum_{\text{week}} \text{dur} \le H_{\text{week}}(p)$ (ví dụ `40h`), khối liên tiếp $\le K_{\text{consec}}$ (ví dụ `3`) (`[Open Decision: OD-04]`) | CP-SAT + NestJS | `BR-T-03`, `TC-06` |
| `HC-13` | Không xếp lịch trong thời gian nghỉ phép của HLV | $[t, t+\text{dur}(q)) \cap \text{ApprovedLeave}(p) = \emptyset$; loại trừ HLV đã ngưng/nghỉ việc (`BR-T-10`) | Candidate Pruning + NestJS | `BR-T-05`, `BR-T-10`, `TC-05` |
| `HC-14` | Không xếp lịch vào phòng đang bảo trì | $[t, t+\text{dur}(q)) \cap \text{Maintenance}(r) = \emptyset$ và `room.status == ACTIVE` | Candidate Pruning + NestJS | `ADM-05`, `TC-12` |
| `HC-15` | Không tự động sửa buổi tập đã khóa | Các buổi có `is_locked = true`, còn `<2h` hoặc đang `IN_PROGRESS` không thể bị solver dời/hủy | Biến cố định của Solver + NestJS | `TC-11`, Ch. IX |
| `HC-16` | Thời gian di chuyển liên chi nhánh cho HLV đa chi nhánh | Nếu $\text{branch}(q_1) \ne \text{branch}(q_2)$ của HLV $p$, thì $t_2 \ge t_1 + \text{dur}(q_1) + \text{travel}(b_1, b_2)$ (`[Open Decision: OD-06]`) | CP-SAT + NestJS | `BR-T-07`, `TC-34` |
| `HC-17` | Không xếp lịch trong quá khứ | $t \ge \text{now}_{\text{server}} + \text{minLeadTime}$ | Candidate Pruning + NestJS | `SYS-02` |
| `HC-18` | Đáp ứng thời lượng buổi tập tối thiểu | $\text{dur}(q) \ge \text{minDuration}(\text{sessionType})$ (ví dụ `30` hoặc `60` phút) | Candidate Pruning + NestJS | Ch. VI |
| `HC-19` | Khoảng nghỉ phục hồi bắt buộc giữa các buổi của hội viên | Với hai yêu cầu cùng hội viên $q_1, q_2$ cần giãn cách phục hồi (ví dụ `24h`), $|t_2 - (t_1 + \text{dur}(q_1))| \ge \text{minMemberRest}(m)$ | CP-SAT + NestJS | Ch. VI |
| `HC-20` | Không tự ý thay đổi HLV khi không được phép | Nếu `q.allowSubstituteTrainer == false`, bắt buộc $p$ phải bằng `q.preferredTrainerId` | Candidate Pruning + NestJS | Ch. VI, Ch. IX |

---

## 5. Ràng buộc Mềm (`SC-01`..`SC-08`) & Điểm Phù hợp (Matching Score)

### 5.1 Ràng buộc Mềm & Trọng số Đề xuất (`[Original Spec]` Ch. VI; `[Open Decision: OD-05]`)

Toàn bộ trọng số ràng buộc mềm đều cho phép Admin cấu hình (`ADM-08`) và mặc định theo bộ giá trị đề xuất từ đặc tả gốc (tổng = `100`):

| Mã | Mục tiêu Mềm | Trọng số Mặc định | Công thức Chuẩn hóa (`0..1` cho mỗi phân công / chu kỳ) |
| --- | --- | --- | --- |
| `SC-01` | Khớp khung giờ ưu tiên | `25` | `1.0` nếu $[t, t+\text{dur}) \subseteq \text{PreferredWindow}(q)$, ngược lại suy giảm tuyến tính trong phạm vi rảnh bắt buộc |
| `SC-02` | Khớp HLV ưu tiên | `20` | `1.0` nếu $p == \text{preferredTrainer}(q)$, ngược lại `0.0` (hoặc `1.0` nếu không chỉ định HLV ưu tiên) |
| `SC-03` | Mức độ phù hợp chuyên môn nâng cao | `20` | Điểm chuẩn hóa từ ma trận chiều sâu năng lực HLV – Mục tiêu (`0..1`) |
| `SC-04` | Cân bằng tải công việc giữa các HLV | `10` | Phạt hiệu $\max_p \text{util}(p) - \min_p \text{util}(p)$ và độ lệch bình phương/tuyến tính so với mức sử dụng trung bình |
| `SC-05` | Giảm thiểu khoảng trống chờ vô ích của HLV | `5` | Phạt các khoảng trống ngắn kém hiệu quả xen giữa các buổi trong cùng ca làm việc của HLV |
| `SC-06` | Phân bổ đều buổi tập trong tuần cho hội viên | `5` | Thưởng khi rải đều các buổi tập trong tuần của hội viên sang các ngày khác nhau khớp nhịp độ mục tiêu |
| `SC-07` | Tránh tắc nghẽn giờ cao điểm | `5` | Phạt phân công rơi vào khung giờ cao điểm (hoặc khung có dự báo đông đúc từ ML ở Giai đoạn 11, `SYS-15`) |
| `SC-08` | Giảm thiểu xáo trộn / đổi lịch | `10` | Phạt thay đổi giờ/HLV/phòng so với lịch đề xuất hoặc lịch đã xác nhận trước đó |

### 5.2 Điểm Phù hợp Hội viên – HLV (`SYS-03`, `[Original Spec]` Ch. VI; `[Open Decision: OD-05]`)

Được tính **nghiêm ngặt chỉ trên tập ứng viên đã thỏa mãn toàn bộ ràng buộc cứng (`HC-01`..`HC-20`)**:

$$\text{MatchingScore}(q, p, t) = 0.35 \cdot S_{\text{spec}} + 0.30 \cdot S_{\text{time}} + 0.15 \cdot S_{\text{prefPT}} + 0.10 \cdot S_{\text{rating}} + 0.10 \cdot S_{\text{avail}}$$

Mỗi điểm thành phần nằm trong đoạn $[0, 100]$.

- **Ví dụ Minh họa (`[Original Spec]` Ch. VI):**
  - $S_{\text{spec}} = 90$ (độ khớp chuyên môn), $S_{\text{time}} = 80$ (độ khớp giờ ưu tiên), $S_{\text{prefPT}} = 100$ (khớp HLV ưu tiên), $S_{\text{rating}} = 90$ (điểm đánh giá lịch sử từ hội viên), $S_{\text{avail}} = 60$ (độ rảnh rỗi của HLV).
  - $\text{Score} = 0.35(90) + 0.30(80) + 0.15(100) + 0.10(90) + 0.10(60) = 31.5 + 24.0 + 15.0 + 9.0 + 6.0 = \mathbf{85.5 / 100}$.

---

## 6. Hàm Mục tiêu & Phân cấp Tối ưu Từ điển (Lexicographic Hierarchy)

Theo **[Original Spec]** Chương VI:

$$\max Z = \alpha S + \beta P + \gamma F - \delta C - \lambda U$$

Trong đó:
- $S$: Mức độ hài lòng sở thích hội viên (`SC-01`, `SC-02`, `SC-06`)
- $P$: Chất lượng ghép đôi Hội viên – HLV (`SC-03`, Matching Score)
- $F$: Tính công bằng giữa các HLV (phương sai tải `SC-04`) và giữa hội viên (hệ số ưu tiên bù công bằng cho người từng bị rớt lịch `NFR-11`, `TC-35`)
- $C$: Chi phí tài nguyên/xáo trộn (khoảng trống chờ `SC-05`, tắc nghẽn cao điểm `SC-07`, chi phí tái xếp lịch `SC-08`)
- $U = \sum_{q \in Q} u_q$: Tổng số yêu cầu chưa xếp được lịch

### Phân cấp Ưu tiên Từ điển (`[Original Spec]` Ch. VI; `[Proposed Technical Decision]`)

Thay vì để rủi ro đánh đổi điểm mềm làm rớt một hội viên vốn xếp được lịch, CP-SAT thực thi **tối ưu theo thứ tự từ điển (lexicographic optimization)** (thông qua các lượt giải phân tầng chặt hoặc thang hệ số nguyên big-M đã kiểm chứng tính trội):

1. **Tầng 0 (Bất biến):** Không vi phạm bất kỳ Ràng buộc Cứng nào (`HC-01`..`HC-20`).
2. **Tầng 1 (Tối đa hóa Tỷ lệ Đáp ứng & Công bằng):** Cực tiểu hóa $\sum_{q \in Q} (1 + \text{fairnessBoost}(q)) \cdot u_q$ — tối đa hóa tổng số yêu cầu xếp được đồng thời ưu tiên phá hòa cho hội viên chưa được đáp ứng ở chu kỳ trước (`TC-35`, `OBJ-09`).
3. **Tầng 2 (Tối đa hóa Chất lượng & Hài lòng):** Cực đại hóa độ hài lòng sở thích có trọng số $S$ + Matching Score $P$ (`SC-01`, `SC-02`, `SC-03`).
4. **Tầng 3 (Cân bằng & Ổn định):** Cực đại hóa cân bằng tải HLV $F$ (`SC-04`) và cực tiểu hóa khoảng trống chờ, tắc nghẽn giờ cao điểm và chi phí xáo trộn $C$ (`SC-05`, `SC-06`, `SC-07`, `SC-08`).

---

## 7. Lựa chọn Thuật toán, Ví dụ Phân tích & So sánh

### 7.1 Các Thuật toán Đã Đánh giá (`[Original Spec]` Ch. VI)

| Thuật toán | Vai trò trong Smart Gym | Ưu điểm | Hạn chế |
| --- | --- | --- | --- |
| **OR-Tools CP-SAT** | **Bộ giải Chính** (`Phase 10`) | Vượt trội cho bài toán xếp lịch tổ hợp rời rạc, ràng buộc boolean/khoảng thời gian, có cận chứng minh được và tối ưu từ điển | Đòi hỏi tỉa ứng viên cẩn thận và tinh chỉnh giới hạn thời gian ở quy mô lớn |
| **Greedy Heuristic** | **Đường cơ sở & Đối chuẩn Nhanh** (`Phase 10`) | Thực thi dưới 1 giây, dễ kiểm toán, hữu ích để so sánh A/B (`ADM-18`) | Dễ rơi vào cực trị cục bộ thiển cận; làm rớt các yêu cầu vốn xếp được |
| **Backtracking** | Không chọn cho production | Chính xác trên các ví dụ siêu nhỏ | Bùng nổ hàm mũ khi vượt quá vài chục yêu cầu |
| **Hungarian Algorithm** | Không chọn | Khớp đồ thị hai phía 1-1 trong thời gian đa thức | Không mô hình hóa được trùng lịch đa khung giờ, khoảng nghỉ, sức chứa hay trần giờ tuần |
| **Genetic Algorithm (GA)** | `[Future Enhancement]` (Ch. XXV) | Metaheuristic linh hoạt | Không có chứng minh tối ưu; cơ chế sửa lỗi ràng buộc cứng mong manh |
| **Simulated Annealing (SA)** | Không chọn | Thoát cực trị cục bộ | Nhạy với lịch làm nguội; hội tụ chậm khi ràng buộc cứng chặt |
| **MILP** | Phương án chính xác thay thế | Đại số tuyến tính tường minh | Thường chậm hơn CP-SAT với các ràng buộc khoảng thời gian/không chồng lấp |

> **Ranh giới AI/ML (`[Original Spec]` Ch. VI, XV):** Xếp lịch là bài toán **tối ưu hóa tổ hợp**. Học máy (ML dự báo mật độ/vắng mặt ở Giai đoạn 11) chỉ cung cấp trọng số mềm mang tính tham khảo; ML **không bao giờ** thay thế kiểm tra ràng buộc hay ghi đè ràng buộc cứng (`TC-40`).

### 7.2 Ví dụ Minh họa: Thất bại của Greedy so với Tối ưu của CP-SAT (`[Original Spec]` Ch. VI)

Giả sử buổi tập dài 60 phút và khoảng nghỉ giữa buổi bằng 0 phút để minh họa:

| Hội viên | Thời gian Rảnh Bắt buộc | HLV Ưu tiên |
| --- | --- | --- |
| `M1` | `17:00–19:00` | `PT1` |
| `M2` | `17:00–18:00` | `PT1` |
| `M3` | `18:00–19:00` | `PT2` |

- **Greedy (theo thứ tự đến `M1 → M3 → M2`):** Phân bổ `M1 → PT1 @ 17:00–18:00`, `M3 → PT2 @ 18:00–19:00`. Khi xét tới `M2` (chỉ rảnh `17:00–18:00`, muốn `PT1`), `PT1` đã bận → **`M2` mất `PT1` (hoặc không xếp được nếu `allowSubstituteTrainer = false`)**. Tỷ lệ xếp được: `2/3` (hoặc ghép kém tối ưu).
- **Tối ưu Toàn cục CP-SAT:** Đánh giá đồng thời mọi yêu cầu và phân bổ:
  - `M2 → PT1 @ 17:00–18:00`
  - `M1 → PT1 @ 18:00–19:00`
  - `M3 → PT2 @ 18:00–19:00`
  - Kết quả: **Xếp được 3/3**, **100% đúng HLV ưu tiên**, **0 vi phạm cứng**.

---

## 8. Xếp lịch Một phần, Công bằng, Danh sách Chờ & Tái xếp lịch Động

### 8.1 Xếp lịch Một phần & Công bằng (`OBJ-09`, `NFR-11`, `TC-35`)

- Nếu một hội viên yêu cầu `3` buổi/tuần nhưng chỉ có thể bố trí khả thi `2` buổi mà không vi phạm ràng buộc cứng, solver trả về **2 buổi `PROPOSED`** cùng **1 đơn vị nhu cầu chưa xếp được** kèm mã lý do cụ thể và nút một chạm tham gia Danh sách chờ (`[Original Spec]` Ch. VII).
- Hội viên chưa được xếp đủ lịch trong các chu kỳ tối ưu gần đây nhận hệ số `fairnessBoost` có chặn trên ở Tầng 1 và hệ số $F$ cao hơn trong Danh sách chờ (`TC-35`).

### 8.2 Ưu tiên Danh sách Chờ Thông minh (`SYS-07`, `[Original Spec]` Ch. X; `[Open Decision: OD-11]`)

$$\text{Priority}(w) = w_1 W + w_2 E + w_3 F + w_4 P$$

- $W$: Thời gian chờ đã chuẩn hóa kể từ khi vào hàng chờ (ngăn tình trạng bỏ đói)
- $E$: Độ khẩn cấp hết hạn gói tập (hội viên có gói/lượt sắp hết hạn được xếp cao hơn)
- $F$: Mức thiếu hụt công bằng / số nhu cầu chưa đáp ứng trong quá khứ
- $P$: Hạng ưu tiên dịch vụ hợp lệ (do Admin cấu hình; có giới hạn để hội viên gói tiêu chuẩn không bị đẩy vô hạn)
- **Quy tắc Phá hòa (`[Original Spec]` Ch. X):** Ưu tiên người chờ lâu nhất $W$, sau đó theo ID cố định tất định (`waitlistEntryId` tăng dần).
- **Luồng Đôn suất & Giữ chỗ:** Khi có chỗ trống mở ra (hủy lịch, thêm ca mới, mở lại phòng), NestJS lọc các mục trong danh sách chờ qua đầy đủ ràng buộc cứng (`HC-01`..`HC-20`), xếp hạng ứng viên khả thi theo `Priority`, tạo giữ chỗ tạm `PROPOSED` có thời hạn (TTL theo `[Open Decision: OD-03]` / `[Open Decision: OD-11]`) và gửi thông báo cho hội viên. Nếu hết hạn hoặc từ chối, giữ chỗ tự giải phóng và chuyển tiếp cho ứng viên hợp lệ tiếp theo. Nếu nhiều chỗ trống mở đồng thời, hệ thống tối ưu theo lô trên toàn bộ chỗ trống (`[Original Spec]` Ch. X).

### 8.3 Tái xếp lịch Động (`SYS-05`, `[Original Spec]` Ch. IX; `[Open Decision: OD-07]`)

Được kích hoạt khi HLV nghỉ ốm (`TC-10`), hội viên hủy buổi, phòng bảo trì (`TC-12`), thiết bị hỏng, thay đổi giờ mở cửa, cập nhật khung rảnh, thêm HLV mới hoặc cảnh báo quá tải (`SYS-16`).

- **Ưu tiên Phạm vi Cục bộ trước:** Chỉ mở khóa các buổi tập bị tác động và vùng lân cận trực tiếp về thời gian/tài nguyên để tái tối ưu cục bộ (`NFR-04`: mục tiêu `< 10s`).
- **Cực tiểu hóa Chi phí Xáo trộn (`[Original Spec]` Ch. IX):**
  $$\min C = w_1 N_{\text{time}} + w_2 N_{\text{pt}} + w_3 N_{\text{room}} + w_4 N_{\text{cancel}}$$
  với thứ bậc mặc định nghiêm ngặt $w_4 \gg w_1 > w_2 > w_3$ (`[Open Decision: OD-07]`).
- **Thang Ưu tiên Giải quyết (`[Original Spec]` Ch. IX):**
  1. Giữ nguyên buổi tập không thay đổi
  2. Chỉ đổi phòng (giữ nguyên giờ, giữ nguyên HLV)
  3. Đổi HLV cùng khung giờ (chỉ khi `allowSubstituteTrainer = true`, `HC-20`)
  4. Dời sang khung giờ khả thi gần nhất trong cùng ngày (trong khung rảnh)
  5. Dời sang ngày khả thi khác trong chân trời lập lịch
  6. Hủy kèm hoàn đủ lượt PT (`BR-M-06`) và ưu tiên đưa vào danh sách chờ nếu không còn phương án khả thi
- **Ví dụ Xử lý Sự cố (`[Original Spec]` Ch. IX — HLV A xin nghỉ ốm):**
  - `M01` (`08:00 PT A`) → `08:00 PT B` (cùng giờ, HLV thay thế)
  - `M02` (`09:00 PT A`) → `09:00 PT C` (cùng giờ, HLV thay thế)
  - `M03` (`10:00 PT A`) → `11:00 PT B` (khung giờ khả thi gần nhất)
  - `M04` (`11:00 PT A`) → Ngày mai (ngày khả thi tiếp theo)
  - `M05` (`12:00 PT A`) → Danh sách chờ + hoàn lượt (không có khung khả thi)

### 8.4 Cửa sổ Khóa theo Thời gian Chuẩn bị (`[Original Spec]` Ch. IX, `HC-15`, `TC-11`)

| Thời gian Còn lại Tới Giờ Tập | Chính sách Tái xếp lịch | Hành vi Hệ thống |
| --- | --- | --- |
| `> 48 giờ` | Đủ điều kiện đề xuất tái tối ưu | Có thể đề xuất thay đổi; yêu cầu xác nhận nếu cần đồng thuận |
| `24–48 giờ` | Hạn chế thay đổi | Trọng số xáo trộn cao; chỉ di dời để xử lý xung đột |
| `2–24 giờ` | Chỉ thay đổi khi thật sự bắt buộc | Chỉ dời khi phát sinh sự cố cứng (như HLV nghỉ ốm/bảo trì) |
| `< 2 giờ` | **Đã khóa** (hiệu lực `is_locked`) | Solver không được tự dời (`HC-15`). Nếu không thể diễn ra an toàn (ví dụ đóng phòng), chuyển sang **Xử lý Sự cố (Incident Handling)** — không bao giờ để im buổi tập bất khả thi |
| `IN_PROGRESS` | **Bất biến Tuyệt đối** | Không bao giờ xếp lại; đóng cửa khẩn cấp kích hoạt sự cố an toàn + hoàn lượt PT |

> **Đổi lịch An toàn Nguyên tử (`[Original Spec]` Ch. XIII, `TC-16`):** Yêu cầu đổi lịch được mô hình hóa thành thực thể tách biệt (`schedule_changes`). Buổi `CONFIRMED` ban đầu vẫn được bảo toàn trong khi khung thay thế đang giữ chỗ tạm. Chỉ khi xác nhận đầy đủ, NestJS mới hoán đổi lịch cũ → lịch mới trong một giao dịch PostgreSQL duy nhất mà không giam giữ gấp đôi lượt PT vĩnh viễn. Nếu hoán đổi thất bại, lịch cũ vẫn giữ nguyên hiệu lực (trừ khi chính nó bị vô hiệu, khi đó kích hoạt xử lý sự cố và hoàn lượt).

---

## 9. Phiên bản hóa Lịch, Giới hạn Thực thi & Ngữ nghĩa Trạng thái Solver

### 9.1 Phiên bản hóa & Bảo vệ Snapshot Lỗi thời (`TC-17`, `[Original Spec]` Ch. XVII)

- Mỗi lịch chi nhánh mang một số phiên bản tăng đơn điệu `scheduleVersion` (`inputVersion`).
- Trước khi công bố một phiên chạy tối ưu (`ADM-10`), NestJS so sánh `run.inputVersion` với `branch.scheduleVersion` hiện tại và xác thực lại toàn bộ HLV, phòng, thiết bị, số dư lượt PT và cờ khóa bị tác động bên trong giao dịch mức serializable/khóa dòng.
- Nếu có thay đổi đồng thời làm biến đổi bất kỳ thực thể liên quan nào, việc công bố bị từ chối với mã `409 Conflict` (`STALE_SCHEDULE_SNAPSHOT`), làm rõ phần sai khác và đề xuất chạy tái tối ưu cục bộ.

### 9.2 Giới hạn Thời gian Chạy Solver (`NFR-03`, `NFR-04`)

| Chế độ Chạy | Giới hạn Thời gian Mục tiêu | Hành vi Dự phòng khi Quá giờ (`TC-09`) |
| --- | --- | --- |
| Tối ưu Lô Hàng tuần (`NFR-03`) | `< 60s` (trần solver mặc định `55s` + dự phòng kiểm định `5s`) | Trả về nghiệm khả thi tốt nhất đang giữ (`FEASIBLE`) nếu tìm được; ngược lại trả `UNKNOWN` |
| Tái xếp lịch Động Cục bộ (`NFR-04`) | `< 10s` (trần solver mặc định `8s`) | Trả về nghiệm khả thi tốt nhất đang giữ (`FEASIBLE`) nếu tìm được; ngược lại trả `UNKNOWN` |
| Tự xếp lịch Đơn Hội viên (`UC-SCH-01`) | `< 5s` (`[Proposed Technical Decision]`) | Trả về đề xuất khả thi tốt nhất hoặc `UNKNOWN` kèm hướng dẫn chọn tay/danh sách chờ |

### 9.3 Tách bạch Nghiêm ngặt: `solverJobStatus` so với `solverResultStatus`

Tuyệt đối không trộn lẫn vòng đời tác vụ nền với kết quả toán học của bộ giải (**[Original Spec]** Ch. VII, `TC-09`):

| Miền | Các Giá trị Hợp lệ | Ý nghĩa |
| --- | --- | --- |
| `solverJobStatus` | `QUEUED` \| `RUNNING` \| `COMPLETED` \| `FAILED` \| `CANCELLED` | Trạng thái vòng đời tác vụ BullMQ / tiến trình thực thi |
| `solverResultStatus` | `OPTIMAL` \| `FEASIBLE` \| `INFEASIBLE` \| `UNKNOWN` \| `MODEL_INVALID` | Kết quả toán học do OR-Tools CP-SAT báo cáo |

**Các Bất biến Bắt buộc:**
1. **KHÔNG BAO GIỜ coi `UNKNOWN` là `INFEASIBLE`.** Khi solver chạm giới hạn thời gian trước khi tìm ra nghiệm khả thi hoặc chứng minh vô nghiệm, CP-SAT trả về `UNKNOWN`. UI và API phải giữ nguyên lịch đã công bố trước đó và hiển thị *"Solver quá thời gian giải mà chưa chứng minh vô nghiệm — hãy thử tăng thời gian giải hoặc thu hẹp phạm vi"*.
2. **Nghiệm `FEASIBLE` với mọi `u(q) = 1` KHÔNG PHẢI `INFEASIBLE`.** Do mô hình có biến bù chưa xếp được $u_q \in \{0, 1\}$, bài toán không xếp được yêu cầu nào vẫn thỏa mãn $\sum x + u_q = 1$ với $u_q = 1$. Vì vậy solver báo `OPTIMAL` hoặc `FEASIBLE` với `scheduledRequests = 0` và điền đầy đủ mã lý do cho từng yêu cầu — không bao giờ gắn nhãn sai là `MODEL_INVALID` hay nhầm lẫn giữa nhu cầu không đáp ứng được với lỗi bộ giải.
3. **`MODEL_INVALID`** chỉ lỗi phần mềm/cấu hình trong quá trình dựng ràng buộc (ví dụ sức chứa âm, khoảng ngược `start >= end`) và phải kích hoạt cảnh báo (`solverJobStatus = FAILED`, `solverResultStatus = MODEL_INVALID`) mà không đụng tới lịch vận hành.

---

## 10. Mã Lý do Chưa Xếp được & Vi phạm Máy đọc được (`NFR-10`)

Mọi yêu cầu chưa xếp được, đặt lịch thủ công bị từ chối hoặc phiên chạy tối ưu thất bại đều trả về mã máy đọc được có cấu trúc, ánh xạ đủ **17 kịch bản thất bại xếp lịch**:

| # | Kịch bản | Mã Lý do Máy đọc được (`Reason Code`) | Ràng buộc / Quy tắc Kích hoạt | Hành động Khuyến nghị |
| --- | --- | --- | --- | --- |
| 1 | Không có HLV phù hợp khả dụng | `NO_ELIGIBLE_TRAINER` | `HC-02`, `HC-05`, `HC-10`, `HC-20` | Cho phép HLV thay thế hoặc mở rộng khung rảnh |
| 2 | Không có phòng phù hợp khả dụng | `NO_ELIGIBLE_ROOM` | `HC-08`, `HC-14` | Chọn khung giờ/chi nhánh khác hoặc vào danh sách chờ |
| 3 | Không đủ lượt PT | `INSUFFICIENT_PT_CREDITS` | `HC-07`, `BR-M-03`, `TC-03` | Gia hạn hoặc nạp thêm gói lượt PT |
| 4 | Gói tập hết hạn trước khi kết thúc buổi | `MEMBERSHIP_EXPIRES_BEFORE_SESSION` | `HC-06`, `BR-M-01`, `TC-04` | Gia hạn gói tập trước ngày tập |
| 5 | HLV đang trong thời gian nghỉ phép đã duyệt | `TRAINER_ON_LEAVE` | `HC-13`, `BR-T-05`, `TC-05` | Cho phép HLV thay thế hoặc chọn ngày khác |
| 6 | Chứng chỉ chuyên môn HLV đã hết hạn | `TRAINER_CERTIFICATION_EXPIRED` | `HC-10`, `BR-T-06` | Phân công HLV thay thế có chứng chỉ hợp lệ |
| 7 | Trùng khung giờ (hội viên hoặc HLV) | `TIME_SLOT_OVERLAP` | `HC-01`, `HC-02`, `TC-01`, `TC-02` | Chọn khung `[start, end)` không chồng lấp |
| 8 | Thiếu khoảng nghỉ / phục hồi bắt buộc | `INSUFFICIENT_REST_INTERVAL` | `HC-11`, `HC-19`, `TC-07` | Dịch buổi tập đủ khoảng đệm nghỉ tối thiểu |
| 9 | Hết sức chứa phòng, lớp hoặc thiết bị | `CAPACITY_EXHAUSTED` | `HC-08`, `HC-09`, `TC-13`, `TC-14` | Tham gia Danh sách chờ (`MEM-14`) |
| 10 | Chỉ đáp ứng một phần lịch tuần (ví dụ 2/3 buổi) | `PARTIAL_SCHEDULE_FULFILLED` | Tối đa hóa Tầng 1 + `HC-*` | Xác nhận các buổi đã xếp + đưa phần thiếu vào danh sách chờ |
| 11 | Snapshot lịch đã lỗi thời khi công bố | `STALE_SCHEDULE_SNAPSHOT` | Phiên bản hóa, `TC-17` | Tải lại trạng thái hiện hành & chạy tái tối ưu cục bộ |
| 12 | Tranh chấp đặt lịch đồng thời / hết hạn giữ chỗ | `CONCURRENT_BOOKING_CONFLICT` / `HOLD_EXPIRED` | Cơ chế khóa, `TC-01`, `TC-14`, `TC-39` | Thử lại với trạng thái chỗ trống mới nhất |
| 13 | Solver quá thời gian mà chưa có nghiệm | `SOLVER_TIMEOUT_UNKNOWN` | `NFR-03`, `NFR-04`, `TC-09` | Giữ nguyên lịch cũ; chạy lại hoặc thu hẹp phạm vi |
| 14 | Mô hình solver lỗi / dữ liệu đầu vào hỏng | `SOLVER_MODEL_INVALID` | Kiểm định mô hình | Chặn công bố; ghi nhận sự cố cho Admin/Vận hành |
| 15 | Tái xếp lịch động thất bại / không có khung an toàn | `RESCHEDULE_NO_FEASIBLE_SLOT` | `TC-16`, Ch. IX | Giữ buổi cũ nếu còn hợp lệ hoặc hoàn lượt + danh sách chờ |
| 16 | Buổi tập đã bị khóa (`is_locked` hoặc `<2h`) | `SESSION_LOCKED_NO_AUTO_CHANGE` | `HC-15`, `TC-11` | Chuyển quy trình ngoại lệ do Admin xử lý |
| 17 | Đóng cửa phòng/chi nhánh khẩn cấp | `EMERGENCY_CLOSURE_INCIDENT` | Ch. XIII, Ch. XIV | Hủy an toàn, hoàn 100% lượt PT (`BR-M-06`), thông báo người bị ảnh hưởng |

---

## 11. Phương pháp Đánh giá Đối chuẩn (Benchmark) & Công bố Mô phỏng

### 11.1 Chỉ số Đối chuẩn (`[Original Spec]` Ch. XX, `ADM-18`)

Mọi phiên so sánh thuật toán (`CP-SAT` so với `Greedy`, cùng `GA` trong tương lai) BẮT BUỘC chạy trên cùng một snapshot đầu vào, cùng bộ ràng buộc cứng, cùng trọng số mềm và cùng giới hạn thời gian thực, báo cáo đủ:
- **Tỷ lệ Xếp lịch Thành công (Scheduling Success Rate):** $\frac{\text{Scheduled Requests}}{\text{Total Requests}} \times 100\%$
- **Hiệu suất Sử dụng HLV (Trainer Utilization):** $\frac{\text{Assigned Trainer Hours}}{\text{Available Shift Hours}} \times 100\%$
- **Số Vi phạm Ràng buộc Cứng (Hard Constraint Violations):** Bắt buộc bằng `0`
- **Tỷ lệ Hài lòng Sở thích (%), Phương sai Tải Công việc ($\sigma^2$), Thời gian Chờ Danh sách chờ Trung bình, Thời gian Thực thi (ms), Chi phí Tái xếp lịch ($C$), Độ Ổn định Lịch (%) và Khoảng cách Tối ưu CP-SAT (Optimality Gap %).**

> **Cảnh báo Dữ liệu Minh họa (`[Original Spec]` Ch. XX):** Bảng so sánh tại Chương XX của đặc tả gốc (`Greedy: 72% / 65%`, `Genetic: 89% / 81%`, `CP-SAT: 96% / 92%`) và ví dụ Trung tâm Kiểm soát Xếp lịch (`150 requests, 144 scheduled, 6 waiting, 0 conflicts, FEASIBLE, 2.34s`) **chỉ là các ví dụ minh họa/mô phỏng**, KHÔNG phải kết quả đo đạc thực nghiệm. Số liệu benchmark thật chỉ được phép công bố sau khi Giai đoạn 10 thực thi OR-Tools CP-SAT và Greedy trên các bộ dữ liệu kiểm thử tổng hợp/thực tế có đánh phiên bản.

### 11.2 Công bố Mô phỏng MSW trên Frontend (Giai đoạn 1–8)

Trong **Giai đoạn 1–8**, frontend gọi các endpoint OpenAPI chuẩn (`POST /api/v1/optimization-runs`, `GET /api/v1/optimization-runs/{id}`, v.v.) do **MSW** phục vụ ([ADR-003](decisions/ADR-003-mock-api.md)). MSW trả về các phiên chạy tối ưu **mô phỏng** mang tính tất định, thực tế (bao phủ `OPTIMAL`, `FEASIBLE`, xếp lịch một phần, quá giờ `UNKNOWN` và `STALE_SCHEDULE_SNAPSHOT`). Mọi màn hình tối ưu BẮT BUỘC hiển thị huy hiệu/biểu ngữ rõ ràng khi chạy ở chế độ mock (`VITE_ENABLE_MSW=true`) và **không bao giờ** tuyên bố đang chạy CP-SAT thật trước khi tích hợp Giai đoạn 10.
