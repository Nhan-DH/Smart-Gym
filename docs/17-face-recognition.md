# 17 — Đặc tả Nhận diện Khuôn mặt & Sinh trắc học Điểm danh

> **Thẩm quyền & Nhãn Tri thức:**  
> Tài liệu này quy định vòng đời đồng ý sinh trắc học, đường ống đăng ký khuôn mặt, xác thực khuôn mặt 1:1 cho MVP, tiêu chí mở rộng 1:N có kiểm soát, chống giả mạo (liveness), hiệu chỉnh ngưỡng, mô hình tách biệt 4 tầng điểm danh, toàn bộ 21 tình huống biên vận hành, quy chuẩn sử dụng camera trình duyệt và ranh giới chế độ mô phỏng.  
> Các nhãn: **[Original Spec]** (`docs/source/business-specification.md` Ch. XI, XII, XVIII, XX, XXI), **[Proposed Technical Decision]**, **[Assumption]**, **[Open Decision: OD-xx]**, **[Future Enhancement]**.

---

## 1. Vòng đời Đồng ý Sinh trắc học & Quản trị (`MEM-21`, `ADM-21`, `TC-29`)

Vector đặc trưng khuôn mặt (facial embeddings) xét cả về pháp lý lẫn kỹ thuật đều là **dữ liệu cá nhân sinh trắc học nhạy cảm** (**[Original Spec]** Ch. XVIII). Không bất kỳ thao tác đăng ký, lưu trữ mẫu hay quét khuôn mặt nào được phép diễn ra khi chưa có sự đồng ý rõ ràng, gắn phiên bản và được lưu vết đầy đủ.

### 1.1 Máy Trạng thái Đồng ý (`consentStatus`)

Tách biệt hoàn toàn khỏi `accountStatus` và `membershipStatus`:

- `NOT_GRANTED`: Trạng thái mặc định ban đầu cho mọi hội viên. Xác thực sinh trắc học bị tắt; hội viên sử dụng mã QR hoặc điểm danh thủ công có nhân viên hỗ trợ.
- `GRANTED`: Hội viên đã chủ động chấp thuận thông báo quyền riêng tư sinh trắc học hiện hành (`policyVersion`, `purpose`, `grantedAt`, `ipAddress`/`deviceMetadata`, `retentionPolicy`).
- `WITHDRAWN`: Hội viên thực hiện quyền `MEM-21` (rút lại đồng ý sinh trắc học).

**Thực thi Bắt buộc khi Rút Đồng ý (`TC-29`, `[Original Spec]` Ch. XVIII):**
1. Ngay khi chuyển `GRANTED → WITHDRAWN`, NestJS lập tức chuyển toàn bộ `face_templates` đang hoạt động của hội viên đó sang `REVOKED` / `DELETED`, gỡ bỏ khỏi mọi bộ nhớ đệm xác thực/chỉ mục vector đang chạy và lập lịch xóa mật mã học / xóa vật lý theo chính sách (`[Open Decision: OD-08]`).
2. Mọi lượt quét khuôn mặt kế tiếp tại Kiosk cho hội viên đó lập tức đóng an toàn (fail-closed vì `consentStatus != GRANTED`) và hướng dẫn hội viên dùng mã QR/điểm danh thủ công.
3. Muốn đăng ký lại về sau bắt buộc phải cấp bản ghi đồng ý `GRANTED` hoàn toàn mới và thực hiện lại quy trình đăng ký khuôn mặt đầy đủ (`UC-FACE-01`).
4. **Cấm Quét Thụ động (`[Original Spec]` Ch. XI):** Kiosk **không bao giờ** được tự quét thụ động người đi ngang hoặc khách chưa đồng ý. Nhận diện chỉ kích hoạt khi có chủ đích điểm danh rõ ràng (ví dụ hội viên đưa mã QR/nhập mã hội viên hoặc chạm nút "Bắt đầu điểm danh").

---

## 2. Đường ống Đăng ký Khuôn mặt (`UC-FACE-01`, `MEM-04`)

Theo **[Original Spec]** Chương XI và `docs/diagrams/face-enrollment-flow.mmd`:

```text
Hội viên đã xác thực → Thông báo Chính sách & Đồng ý Tường minh (GRANTED)
  → Chụp Camera có Hướng dẫn (getUserMedia tường minh trên trình duyệt)
  → Phát hiện Khuôn mặt (RetinaFace / MTCNN)
  → Đánh giá Chất lượng Ảnh (độ sáng, độ nét, góc mặt, che khuất, duy nhất 1 khuôn mặt)
  → Kiểm tra Chống Giả mạo Liveness (thụ động + thử thách chủ động tùy chọn)
  → Căn chỉnh Điểm mốc Khuôn mặt (5-point facial landmarks)
  → Trích xuất Vector Đặc trưng (ArcFace / FaceNet pretrained qua ONNX Runtime)
  → Chống Trùng lặp Khuôn mặt (so khớp tương đồng với các mẫu hiện hữu)
  → Lưu trữ Mẫu Mã hóa (mã hóa phong bì; hủy ảnh gốc theo mặc định)
  → Thu hồi Mẫu Cũ (nếu đăng ký lại) → Kích hoạt Mẫu Mới + Nhật ký Kiểm toán
```

### 2.1 Đặc tả từng Giai đoạn Đường ống (`[Original Spec]` Ch. XI; `[Proposed Technical Decision]`)

| Giai đoạn | Công nghệ Đề xuất (Giai đoạn 10) | Quy tắc Từ chối / Bảo vệ |
| --- | --- | --- |
| **Tiền xử lý Ảnh** | OpenCV | Chuẩn hóa không gian màu, loại bỏ khung hình hỏng/quá kích thước |
| **Phát hiện Khuôn mặt** | RetinaFace / MTCNN | Từ chối `NO_FACE` (0 khuôn mặt) và `MULTIPLE_FACES` (>1 khuôn mặt trong khung hình, `TC-23`) |
| **Đánh giá Chất lượng** | Độ nhòe (phương sai Laplacian), ánh sáng, kích thước khung bao, góc quay yaw/pitch/roll, che khuất | Từ chối `POOR_QUALITY` (tối, mờ, ngược sáng, đeo khẩu trang/che mặt) kèm hướng dẫn tiếng Việt cụ thể |
| **Phát hiện Người thật (Liveness)** | Mô hình chống giả mạo thụ động + dự phòng thử thách chủ động (chớp mắt / xoay nhẹ đầu) | Từ chối `livenessStatus = FAIL` (ảnh in, phát lại qua màn hình điện thoại, mặt nạ, `TC-20`) |
| **Căn chỉnh (Alignment)** | Điểm mốc khuôn mặt (landmarks) | Biến đổi affine về kích thước chuẩn 112×112 (ArcFace) hoặc 160×160 (FaceNet) |
| **Trích xuất Embedding** | Pretrained ArcFace / FaceNet trên ONNX Runtime | Xuất vector float 512 chiều đã chuẩn hóa L2 + thẻ `modelVersion` (`TC-37`) |
| **Chống Trùng lặp Khuôn mặt** | So khớp tương đồng cosine với các mẫu đang hoạt động | Nếu độ tương đồng cao với một tài khoản hội viên **khác**, chặn tự động kích hoạt và gắn cờ để Admin xác minh thủ công — **TUYỆT ĐỐI KHÔNG tự động gộp tài khoản** (`[Original Spec]` Ch. XI) |
| **Đăng ký lại (Re-Enrollment)** | Chụp lại có xác thực | Yêu cầu xác thực lại chủ động; thu hồi nguyên tử mẫu cũ chỉ sau khi mẫu mới kích hoạt thành công. Nếu rớt mạng giữa chừng, không bao giờ để tồn tại mẫu kích hoạt dở dang (`[Original Spec]` Ch. XI) |

---

## 3. Chế độ Xác thực: 1:1 MVP so với Mở rộng 1:N Có Kiểm soát

### 3.1 Phạm vi MVP: Xác thực Khuôn mặt 1:1 Dựa trên Đồng ý (`[Original Spec]` Ch. XI)

- **Quy trình:** Hội viên định danh tại Kiosk bằng Mã hội viên, mã QR hoặc số điện thoại, sau đó nhìn vào camera Kiosk. NestJS chỉ truy xuất đúng mẫu đã mã hóa đang hoạt động của hội viên đó (kèm kiểm tra `consentStatus == GRANTED`) rồi gửi khung hình chụp + mẫu đối chiếu tới dịch vụ Python Biometric phi trạng thái.
- **Lý do 1:1 Bắt buộc cho MVP:** Giảm mạnh rủi ro nhận nhầm (`FAR`), tối ưu độ trễ (`NFR-02`: P95 `< 2s`), tôn trọng nguyên tắc đồng ý chủ động (opt-in) và tránh quét hàng loạt người không cấp quyền.

### 3.2 Mở rộng Tương lai: Nhận diện 1:N Có Kiểm soát (`[Future Enhancement]`)

- Đòi hỏi phê duyệt vận hành riêng, đánh giá chuyên sâu trên đa dạng nhóm người/ánh sáng, chỉ mục tìm kiếm vector (`pgvector` / `FAISS`) và bắt buộc **Kiểm tra Biên cách Top-2 (Top-2 Margin Check)** (`TC-28`):
  - Ngay cả khi độ tương đồng top-1 vượt `thresholdHigh`, nếu $(\text{sim}_1 - \text{sim}_2) < \Delta_{\text{margin}}$ (ví dụ cặp song sinh hoặc người giống nhau), hệ thống BẮT BUỘC trả về `recognitionStatus = AMBIGUOUS` và yêu cầu xác thực cấp 2 (QR/PIN/nhân viên xác minh).

---

## 4. Điểm Tương đồng, Ngưỡng, Phiên bản hóa Mô hình & Chỉ số Đánh giá

### 4.1 Độ Tương đồng Cosine & Ngưỡng Minh họa (`[Original Spec]` Ch. XI; `[Open Decision: OD-08]`)

$$\text{CosineSimilarity}(A, B) = \frac{A \cdot B}{\|A\|\,\|B\|}$$

| Dải Tương đồng | Kết quả Liveness | `recognitionStatus` | Quyết định |
| --- | --- | --- | --- |
| `< 0.55` (`thresholdLow` minh họa) | Bất kỳ | `MISMATCH` | Từ chối xác thực danh tính (`TC-19`) |
| `[0.55, 0.75)` (vùng mơ hồ) | `PASS` | `AMBIGUOUS` | Yêu cầu xác thực cấp 2 (QR/OTP/nhân viên) (`TC-28`) |
| `>= 0.75` (`thresholdHigh` minh họa) | `PASS` | `VERIFIED` | **CHỈ xác thực xong danh tính** — chuyển tiếp sang Cấp quyền Vào phòng Gym |
| Bất kỳ | `FAIL` | `MISMATCH` (lỗi liveness) | Từ chối & ghi nhật ký sự cố giả mạo (`TC-20`) |
| Bất kỳ | `INDETERMINATE` | `AMBIGUOUS` | Yêu cầu thử thách liveness chủ động hoặc điểm danh dự phòng |

> **Cảnh báo Hiệu chỉnh Ngưỡng (`[Original Spec]` Ch. XI, `[Open Decision: OD-08]`):** Các giá trị `0.55` và `0.75` **chỉ là giá trị minh họa**, KHÔNG phải ngưỡng đã hiệu chỉnh cho môi trường thực tế. Ngưỡng thật phải được hiệu chỉnh thực nghiệm trên đúng mô hình ONNX đích, điều kiện ánh sáng, phần cứng camera và điểm làm việc `FAR`/`FRR` chấp nhận được trước khi vận hành chính thức.

### 4.2 Phiên bản hóa Mô hình & Di trú Nâng cấp (`TC-37`)

- Vector embedding tạo ra bởi các kiến trúc mô hình hoặc bộ trọng số khác nhau là **không tương thích** trong không gian vector.
- Mọi bản ghi `face_templates` đều lưu `modelVersion` (ví dụ `arcface-r100-onnx-v1.0`).
- Khi xác thực, NestJS đối chiếu `template.modelVersion == activeInferenceModelVersion`. Khi có bản nâng cấp mô hình phá vỡ tương thích (`TC-37`), các mẫu cũ bị đánh dấu `REENROLL_REQUIRED` (hoặc chỉ so khớp bằng runtime cũ ghim phiên bản trong cửa sổ di trú hữu hạn), đồng thời điều hướng hội viên dùng QR dự phòng + nhắc đăng ký lại khuôn mặt.

### 4.3 Chỉ số Đánh giá Sinh trắc học (`[Original Spec]` Ch. XX)

Kiểm thử phải phủ đa dạng điều kiện ánh sáng, góc máy, phần cứng, đeo kính/râu và nhóm nhân khẩu học — không bao giờ chỉ thử trên ảnh studio lý tưởng:

| Chỉ số | Định nghĩa |
| --- | --- |
| **FAR** (False Accept Rate) | Tỷ lệ kẻ mạo danh bị chấp nhận nhầm là chính chủ |
| **FRR** (False Reject Rate) | Tỷ lệ chính chủ bị từ chối nhầm |
| **TAR** (True Accept Rate) | $1 - \text{FRR}$ — tỷ lệ chính chủ được chấp nhận đúng |
| **EER** (Equal Error Rate) | Điểm cân bằng tại đó $\text{FAR} = \text{FRR}$ |
| **Rank-1 Accuracy** | Tỷ lệ ứng viên top-1 chính xác (cho chế độ 1:N tương lai) |
| **Latency** | Độ trễ xác thực đầu-cuối (`NFR-02`: mục tiêu P95 `< 2s`) |
| **APCER** | Attack Presentation Classification Error Rate (mẫu giả mạo bị nhận nhầm là người thật) |
| **BPCER** | Bona Fide Presentation Classification Error Rate (người thật bị nhận nhầm là giả mạo) |

---

## 5. Kiến trúc Điểm danh Tách biệt Nghiêm ngặt 4 Tầng (`UC-ATT-01`)

Theo **[Original Spec]** Chương XII, hệ thống thực thi **4 giai đoạn tách biệt tuyệt đối**. Vượt qua giai đoạn trước KHÔNG BAO GIỜ tự động cấp quyền cho giai đoạn sau:

```text
[1] Xác thực Danh tính (Python CV/ONNX: khuôn mặt + liveness HOẶC QR/Thủ công)
        │  recognitionStatus = VERIFIED, livenessStatus = PASS
        ▼
[2] Cấp quyền Vào phòng Gym (Kiểm tra Chính sách Thẩm quyền tại NestJS)
        │  accountStatus == ACTIVE
        │  && membershipStatus == ACTIVE (không EXPIRED / FROZEN / SUSPENDED)
        │  && đúng chi nhánh && chi nhánh đang mở cửa && mật độ gym < sức chứa
        ▼
[3] Điểm danh Phòng Gym (NestJS: gym_attendances)
        │  Chống quét trùng + kiểm tra phiên mở → CHECKED_IN / CHECKED_OUT
        │  KHÔNG trừ lượt PT!
        ▼
[4] Điểm danh Buổi Tập (NestJS: session_attendances)
           Chỉ thực hiện khi có buổi CONFIRMED của hội viên trong khung giờ điểm danh hợp lệ!
           Ghi nhận PRESENT / LATE / ABSENT / EXCUSED / PENDING_VERIFICATION
```

### 5.1 Điểm danh Phòng Gym so với Điểm danh Buổi Tập (`[Original Spec]` Ch. XII)

| Tiêu chí | Điểm danh Phòng Gym (`gymAttendanceStatus`) | Điểm danh Buổi Tập (`sessionAttendanceStatus`) |
| --- | --- | --- |
| **Mục đích** | Theo dõi lượt ra/vào vật lý của cơ sở | Theo dõi sự có mặt tại buổi PT hoặc lớp nhóm đã đặt |
| **Yêu cầu Lịch đặt?** | Không (hỗ trợ Tự tập hoặc vào phòng sớm) | **Có** (phải khớp một buổi `CONFIRMED`) |
| **Có Trừ Lượt PT?** | **Không bao giờ** | Chỉ trừ khi hoàn thành hợp lệ (`BR-M-05`) hoặc phạt vắng mặt hợp lệ (`OD-09`) |
| **Các Trạng thái** | `CHECKED_IN`, `CHECKED_OUT`, `OPEN_MISSING_CHECKOUT`, `DENIED` | `PRESENT`, `LATE`, `ABSENT`, `EXCUSED`, `PENDING_VERIFICATION` |

### 5.2 Cửa sổ Thời gian Điểm danh Buổi Tập (`[Original Spec]` Ch. XII; `[Open Decision: OD-09]`)

Quy tắc minh họa cho buổi PT lúc **18:00** (ngưỡng chính xác chốt tại `OD-09`):
- **Trước `17:45` (`< -15 phút`):** Vào phòng gym lúc `16:00` **CHỈ** ghi nhận **Điểm danh Phòng Gym (`CHECKED_IN`)** — **KHÔNG** đánh dấu đã điểm danh buổi PT lúc `18:00` (`[Original Spec]` Ch. XII). Nếu hội viên rời phòng trước `17:45`, buổi PT không được tính là `PRESENT`.
- **`17:45–18:05` (`[-15m, +5m]`):** Điểm danh đúng giờ hợp lệ → `sessionAttendanceStatus = PRESENT`, lịch đặt chuyển `CONFIRMED → CHECKED_IN`.
- **`18:05–18:15` (`(+5m, +15m]`):** Đến trễ (`TC-25`) → `sessionAttendanceStatus = LATE`, lịch đặt chuyển `CONFIRMED → CHECKED_IN`.
- **Sau `18:15` (`> +15m`):** Yêu cầu HLV/Admin xác minh thủ công (`PENDING_VERIFICATION`) trước khi ghi nhận `LATE`, `ABSENT` hoặc `NO_SHOW`.
- **Nhiều Buổi Tập Trong Cùng Ngày:** Lượt điểm danh chỉ gắn duy nhất với buổi tập có cửa sổ thời gian khớp giờ server — không bao giờ điểm danh hàng loạt các buổi không liên quan.
- **Mốc Thời gian Thẩm quyền:** Luôn dùng **giờ UTC của server** (hoặc giờ Kiosk đồng bộ mật mã), tuyệt đối không tin đồng hồ cục bộ của camera (`[Original Spec]` Ch. XII).

---

## 6. Xử lý Đầy đủ Toàn bộ 21 Tình huống Biên Vận hành

| # | Tình huống Biên | Trạng thái / Mã Kết quả | Quy tắc Xử lý Thẩm quyền | Tham chiếu |
| --- | --- | --- | --- | --- |
| 1 | Trình duyệt từ chối quyền camera | `NotAllowedError` của trình duyệt | Hiển thị hướng dẫn tiếng Việt cách bật camera + chuyển ngay QR/thủ công | `MEM-04`, `TC-24` |
| 2 | Phần cứng camera không có / đang bận | `NotFoundError` / `NotReadableError` | Hạ cấp mượt sang QR/điểm danh thủ công bởi nhân viên; ghi cảnh báo thiết bị Kiosk | `ADM-14`, `TC-24` |
| 3 | Ngữ cảnh trình duyệt không an toàn (không HTTPS) | `window.isSecureContext === false` | Chặn bật camera, hiển thị biểu ngữ yêu cầu HTTPS, cho phép dùng QR/thủ công | Ch. XVIII |
| 4 | Không phát hiện khuôn mặt | `recognitionStatus = NO_FACE` | Nhắc người dùng bước vào khung hướng dẫn; cho phép thử lại | Ch. XI |
| 5 | Nhiều khuôn mặt trong khung hình | `recognitionStatus = MULTIPLE_FACES` | Từ chối lượt quét; hướng dẫn chỉ một người đứng trong khung (`TC-23`) | `TC-23` |
| 6 | Ánh sáng yếu / ngược sáng | `recognitionStatus = POOR_QUALITY` | Hướng dẫn điều chỉnh ánh sáng; cho phép thử lại hoặc dùng QR dự phòng | Ch. XI |
| 7 | Ảnh bị nhòe / người di chuyển | `recognitionStatus = POOR_QUALITY` | Nhắc đứng yên; tự thử lại trong giới hạn số lần cho phép | Ch. XI |
| 8 | Sai khuôn mặt / người lạ | `recognitionStatus = MISMATCH` | Từ chối xác thực; tăng bộ đếm giới hạn tốc độ; gợi ý QR/kiểm tra nhân viên (`TC-19`) | `TC-19` |
| 9 | Lỗi liveness (ảnh in/màn hình/mặt nạ) | `livenessStatus = FAIL` | Từ chối vào cửa ngay lập tức; ghi sự kiện an ninh chống giả mạo & phát cảnh báo (`TC-20`) | `SYS-09`, `TC-20` |
| 10 | Độ tương đồng mơ hồ / song sinh | `recognitionStatus = AMBIGUOUS` | Bắt buộc xác thực cấp 2 (QR/OTP/nhân viên); không bao giờ tự cho vào (`TC-28`) | `TC-28` |
| 11 | Mất mạng khi đang quét/đăng ký | `SERVICE_UNAVAILABLE` / offline | Đăng ký: không bao giờ kích hoạt mẫu dở dang. Check-in: chuyển nhân viên/QR; chính sách hàng đợi offline theo `[Open Decision: OD-12]` | `SYS-18`, `TC-24` |
| 12 | Quét lặp liên tiếp trong vài giây | Cửa sổ chống trùng (ví dụ `60–120s`) | Trả về phiên check-in đang mở một cách idempotent; **không bao giờ tạo bản ghi điểm danh trùng** (`TC-22`) | `TC-22`, Ch. XVII |
| 13 | Khuôn mặt khớp nhưng gói hết hạn/đóng băng | `VERIFIED` + `gymAttendanceStatus = DENIED` | Tách danh tính khỏi quyền vào: từ chối kèm lý do rõ ràng (`MEMBERSHIP_EXPIRED` / `FROZEN`) (`TC-21`) | `BR-M-07`, `TC-21` |
| 14 | Tài khoản bị đình chỉ/đã đóng | `gymAttendanceStatus = DENIED` | Từ chối vào cửa ngay bất kể khuôn mặt khớp (`BR-M-08`) | `BR-M-08`, Ch. XII |
| 15 | Sai chi nhánh được phép truy cập | `gymAttendanceStatus = DENIED` | Kiểm tra quyền chi nhánh của gói tập; từ chối nếu chi nhánh không nằm trong phạm vi | Ch. XII |
| 16 | Phòng gym đạt đầy sức chứa | `gymAttendanceStatus = DENIED` (`GYM_CAPACITY_FULL`) | Đưa vào hàng chờ vào cửa hoặc báo lễ tân; không bao giờ vượt sức chứa an toàn (`TC-40`) | Ch. XII, XIV |
| 17 | Quên check-out từ lượt vào trước | `gymAttendanceStatus = OPEN_MISSING_CHECKOUT` | Gắn cờ phiên mở để Admin đối soát (`ADM-15`) trước khi mở/đóng lượt mới (`TC-27`) | `TC-27` |
| 18 | Đã rút đồng ý sinh trắc học | `consentStatus = WITHDRAWN` | Chặn ngay nhận diện khuôn mặt; thu hồi/xóa mẫu; chuyển sang QR/thủ công (`TC-29`) | `MEM-21`, `TC-29` |
| 19 | Dịch vụ suy luận sinh trắc học gián đoạn | `recognitionStatus = SERVICE_UNAVAILABLE` | Circuit-breaker ngắt mạch; Kiosk tự chuyển sang điểm danh QR/thủ công (`TC-24`) | `ADR-005`, `TC-24` |
| 20 | HLV vắng mặt tại buổi tập đã xếp | `sessionAttendanceStatus = PRESENT` (hội viên) + sự cố | Ghi nhận hội viên có mặt; **không bao giờ trừ/phạt lượt PT hội viên**; hoàn lượt/xếp lại + ghi sự cố HLV (`TC-26`) | `PT-13`, `TC-26` |
| 21 | Khiếu nại điểm danh (từ chối nhầm/sai lệch) | Phiếu `attendance_disputes` | Hội viên gửi `MEM-20`; Admin kiểm tra nhật ký & giải quyết (`ADM-16`) kèm dấu vết kiểm toán bất biến (`NFR-06`) | `MEM-20`, `ADM-16` |

---

## 7. Vòng đời Camera Frontend, Quyền Riêng tư & Ranh giới Mock

### 7.1 Vòng đời Camera Trình duyệt Bắt buộc (`[Proposed Technical Decision]`)

1. **Đồng ý Tường minh & Hành động Chủ động:** Không bao giờ tự gọi `navigator.mediaDevices.getUserMedia()` ngay khi tải trang. Bắt buộc đồng thời có `consentStatus == GRANTED` (với đăng ký/xác thực khuôn mặt) và thao tác nhấp chuột chủ động của người dùng (ví dụ *"Bật camera"*).
2. **Kiểm tra Ngữ cảnh An toàn:** Xác minh `window.isSecureContext` và `navigator.mediaDevices?.getUserMedia` trước khi yêu cầu luồng video.
3. **Giải phóng Track Bắt buộc:** Lưu `MediaStream` đang hoạt động trong React ref và **gọi vô điều kiện `track.stop()` trên mọi track** bên trong:
   - Hàm xử lý đóng modal/dialog
   - Chuyển bước rời khỏi màn hình chụp
   - Cleanup khi unmount component (`useEffect`)
   - Điều hướng route / sự kiện `visibilitychange` (ẩn tab)
   - Hàm xử lý khôi phục lỗi
4. **Không Lưu trữ Sinh trắc học Phía Client:** Các khung hình canvas chỉ tồn tại tạm thời trong bộ nhớ RAM khi đang tải lên/mô phỏng rồi được giải phóng ngay. **TUYỆT ĐỐI KHÔNG** ghi ảnh, chuỗi base64 khung hình hay vector embedding vào `localStorage`, `sessionStorage`, IndexedDB, Zustand persist, console logs, công cụ theo dõi lỗi, fixture JSON của MSW hay Git.

### 7.2 Bắt buộc Có Dự phòng & Công bố Chế độ Mô phỏng

- **Bắt buộc Điểm danh Thay thế (`TC-24`):** Mọi giao diện điểm danh (`/kiosk`, `/member/attendance`) BẮT BUỘC luôn hiển thị sẵn đường dẫn điểm danh bằng mã QR hoặc thủ công qua nhân viên song song với xác thực khuôn mặt.
- **Ranh giới Mô phỏng MSW Giai đoạn 1–8:** Trong Giai đoạn 1–8, `/kiosk` và `/member/face-enrollment` gọi các endpoint OpenAPI chuẩn được MSW chặn và phản hồi chỉ bằng **siêu dữ liệu tổng hợp** (điểm chất lượng giả lập, tương đồng cosine, trạng thái liveness và mã lý do — không có ảnh khuôn mặt thật hay vector thật). Giao diện BẮT BUỘC hiển thị rõ chỉ báo *"Chế độ mô phỏng sinh trắc học (MSW Demo)"* và không bao giờ tuyên bố đang suy luận ArcFace/ONNX thật trước Giai đoạn 10.
