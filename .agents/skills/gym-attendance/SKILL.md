---
name: gym-attendance
description: "Cưỡng chế quyền riêng tư sinh trắc học Smart Gym (biometric privacy), vòng đời chấp thuận (consent), giải phóng camera trình duyệt an toàn, xác thực khuôn mặt 1:1 kèm liveness, tách biệt điểm danh phòng gym và buổi tập, dự phòng QR/thủ công và khiếu nại có kiểm toán."
---

# Gym Attendance & Biometrics

## Điều kiện kích hoạt

Kích hoạt kỹ năng này bất cứ khi nào tác vụ liên quan đến:
- Thu thập chấp thuận sinh trắc học, quản lý phiên bản chính sách, hoặc rút lại chấp thuận (`MEM-21`, `TC-29`).
- Đăng ký khuôn mặt (`MEM-04`), điều khiển camera trình duyệt qua `getUserMedia`, hoặc xác thực 1:1 tại Kiosk (`MEM-15`, `MEM-16`).
- Check-in/check-out vào phòng gym (`gymAttendanceStatus`) hoặc điểm danh buổi tập (`sessionAttendanceStatus`, `PT-12`, `PT-13`).
- Bất thường điểm danh, khiếu nại (`MEM-20`, `ADM-15`, `ADM-16`), quản lý thiết bị camera (`ADM-14`), hoặc tích hợp dịch vụ Python OpenCV/ArcFace/Liveness (Giai đoạn 10).

---

## Tài liệu bắt buộc

- [`AGENTS.md`](../../../AGENTS.md) (Mục 8 — Quy tắc Bảo mật, Quyền riêng tư & Sinh trắc học)
- [`docs/17-face-recognition.md`](../../../docs/17-face-recognition.md)
- [`docs/18-security-privacy.md`](../../../docs/18-security-privacy.md)
- [`docs/06-edge-cases.md`](../../../docs/06-edge-cases.md)
- [`contracts/openapi.yaml`](../../../contracts/openapi.yaml)
- [`docs/25-open-decisions.md`](../../../docs/25-open-decisions.md) (`OD-08`, `OD-09`, `OD-12`)

---

## Quy trình làm việc

1. **Chặn theo Chấp thuận Tường minh:** Kiểm tra `consentStatus === 'GRANTED'` (kèm phiên bản chính sách và dấu thời gian) trước khi cho phép chụp camera hoặc xác thực khuôn mặt. Rút lại chấp thuận (`WITHDRAWN`) lập tức thu hồi toàn bộ mẫu đã lưu (`TC-29`).
2. **Quản lý Camera An toàn:** Chỉ gọi `getUserMedia` sau thao tác chủ động của người dùng; đảm bảo mọi `MediaStreamTrack.stop()` đều chạy khi nhấn hủy, đóng hộp thoại, unmount và điều hướng sang trang khác.
3. **Tách biệt Xác thực Danh tính với Cấp quyền Vào phòng:**
   - **Giai đoạn 1 (Danh tính):** `recognitionStatus` (`VERIFIED`, `AMBIGUOUS`, `MISMATCH`, `NO_FACE`, `MULTIPLE_FACES`, `POOR_QUALITY`, `SERVICE_UNAVAILABLE`) + `livenessStatus` (`PASS`, `FAIL`, `INDETERMINATE`, `NOT_RUN`).
   - **Giai đoạn 2 (Cấp quyền Vào phòng):** Kiểm tra `accountStatus === 'ACTIVE'`, `membershipStatus === 'ACTIVE'`, quyền truy cập chi nhánh, giờ mở cửa và sức chứa phòng gym (`TC-18`..`TC-21`).
4. **Tách biệt Điểm danh Vào phòng với Điểm danh Buổi tập:** Vào phòng lúc 16:00 chỉ ghi nhận `gymAttendanceStatus = CHECKED_IN`; buổi tập PT lúc 18:00 yêu cầu xác minh riêng trong cửa sổ check-in buổi tập (`-15m/+5m/+15m`, `OD-09`, `TC-25`).
5. **Đảm bảo Dự phòng & Khả năng Kiểm toán:** Luôn giữ sẵn lối check-in bằng QR và thủ công có ủy quyền khi xảy ra bất kỳ lỗi camera/liveness/chấp thuận/mạng nào (`TC-24`), chống quét trùng liên tiếp (`TC-22`), và bắt buộc nhập lý do kiểm toán cho mọi thao tác ghi đè thủ công hoặc giải quyết khiếu nại (`NFR-06`).

---

## Quy tắc & Bất biến Nghiệp vụ

- **Ưu tiên Xác thực 1:1 trong MVP:** Kết hợp mã hội viên/QR + chụp khuôn mặt trực tiếp nhằm giảm thiểu rủi ro chấp nhận nhầm (false-accept); các điểm số mơ hồ nằm giữa ngưỡng thấp và ngưỡng cao bắt buộc xác minh bổ sung (`TC-28`).
- **Quyền riêng tư Sinh trắc học:** Vector embedding là dữ liệu sinh trắc học được bảo vệ (`OD-08`); mặc định không lưu ảnh khuôn mặt thô; không bao giờ trả về embedding qua các endpoint frontend thông thường; không bao giờ ghi khung hình thô hoặc embedding vào bộ nhớ trình duyệt, log hay MSW fixture.
- **Bảo vệ Hội viên khi PT Vắng mặt (`TC-26`):** Nếu Huấn luyện viên vắng mặt, ghi nhận hội viên có mặt mà không trừ tín chỉ hay áp dụng hình phạt với hội viên.
- **Tương thích khi Nâng cấp Mô hình (`TC-37`):** Theo dõi `modelVersion` trên từng mẫu khuôn mặt và nhắc đăng ký lại khi phiên bản không còn tương thích.

---

## Hành vi bị cấm

- Tuyệt đối không lưu ảnh khuôn mặt hay embedding vào `localStorage`, `sessionStorage`, Zustand persistence, console log, analytics, MSW fixture hoặc Git.
- Tuyệt đối không tự động mở webcam khi chưa có chấp thuận hoặc để camera track tiếp tục chạy sau khi unmount/chuyển trang.
- Tuyệt đối không cho vào phòng gym chỉ vì `recognitionStatus === 'VERIFIED'` (`TC-21`), hay tự động đánh dấu điểm danh PT từ lượt check-in phòng gym sớm.
- Tuyệt đối không khẳng định điểm nhận diện/liveness mô phỏng trên MSW là kết quả suy luận ArcFace/chống giả mạo thật.

---

## Kịch bản Kiểm thử Liên quan

- **Đặc tả gốc:** `TC-18`..`TC-29`, `TC-37`.
- **Kiểm định Frontend:** `FE-BIO-01` (chặn theo chấp thuận & rút lại chấp thuận), `FE-BIO-02` (`MediaStreamTrack.stop()` khi unmount), `FE-BIO-03` (nhận diện đúng mặt nhưng gói hết hạn bị từ chối), `FE-BIO-04` (dự phòng QR/thủ công khi mất camera), `FE-ATT-01` (check-in phòng gym không tự động đánh dấu buổi PT tương lai là `PRESENT`).

---

## Danh sách Kiểm tra Hoàn thành

- [ ] Cổng chấp thuận (`NOT_GRANTED -> GRANTED -> WITHDRAWN`) được thực thi kèm thu hồi mẫu tức thì (`TC-29`).
- [ ] Giải phóng camera track được xác minh bằng bài kiểm thử tự động khi unmount, đóng modal và chuyển trang.
- [ ] Không có bất kỳ ảnh thô hay biometric embedding nào xuất hiện trong bộ nhớ trình duyệt, log gỡ lỗi mạng, chi tiết kiểm toán hoặc fixture.
- [ ] Xác thực danh tính, cấp quyền vào phòng, điểm danh phòng gym và điểm danh buổi tập luôn được tách biệt hoàn toàn.
- [ ] Phương án dự phòng QR/thủ công và thông báo Chế độ Mô phỏng MSW luôn hiển thị rõ ràng khi áp dụng.
