---
name: gym-business-validator
description: Kiểm định quy tắc nghiệp vụ Smart Gym (business rules), phân quyền RBAC, chuyển đổi máy trạng thái (state-machine), truy vết yêu cầu và tuân thủ các tình huống biên (edge cases) trên frontend, MSW, NestJS và tài liệu.
---

# Gym Business Validator

## Điều kiện kích hoạt

Kích hoạt kỹ năng này bất cứ khi nào tác vụ liên quan đến:
- Kiểm định quy tắc nghiệp vụ (`BR-M-01..10`, `BR-T-01..10`, `HC-01..20`, `SC-01..08`).
- Phân quyền theo vai trò (`MEMBER`, `TRAINER`, `ADMIN`) hoặc quyền sở hữu ở mức bản ghi tài nguyên (`TC-30`).
- Chuyển đổi trạng thái vòng đời trên bất kỳ miền nào trong 10 miền trạng thái tách biệt.
- Quản trị quyết định mở (`OD-01..12`), các tình huống biên (edge cases), hoặc truy vết yêu cầu (`OBJ/MEM/PT/ADM/SYS/NFR/TC`).

---

## Tài liệu bắt buộc

Chỉ tải đúng phần tài liệu liên quan đến tác vụ trước khi kiểm định:
- [`AGENTS.md`](../../../AGENTS.md)
- [`docs/02-business-requirements.md`](../../../docs/02-business-requirements.md)
- [`docs/03-business-rules.md`](../../../docs/03-business-rules.md)
- [`docs/06-edge-cases.md`](../../../docs/06-edge-cases.md)
- [`docs/11-permission-matrix.md`](../../../docs/11-permission-matrix.md)
- [`docs/24-traceability-matrix.md`](../../../docs/24-traceability-matrix.md)
- [`docs/25-open-decisions.md`](../../../docs/25-open-decisions.md)

---

## Quy trình làm việc

1. **Xác định Mã Yêu cầu (Requirement IDs):** Ánh xạ tác vụ tới chính xác các mã nguồn (`MEM-xx`, `PT-xx`, `ADM-xx`, `SYS-xx`, `BR-M-xx`, `BR-T-xx`, `HC-xx`, `SC-xx`, `NFR-xx`).
2. **Xác minh Thứ tự Ưu tiên Nguồn chân lý:** `AGENTS.md` & các ADR → Đặc tả Nghiệp vụ Gốc (`docs/source/business-specification.md`) → Tài liệu dẫn xuất & OpenAPI → `OD-01..12` → Kỹ năng bên ngoài.
3. **Kiểm tra Ranh giới Phân quyền:** Xác nhận vai trò tác nhân, quyền sở hữu tài nguyên, và đảm bảo `SYSTEM` không có tài khoản đăng nhập hay route giao diện nào.
4. **Kiểm định Chuyển đổi Trạng thái:** Đảm bảo mọi thao tác thay đổi dữ liệu đều đi qua bộ kiểm định chuyển trạng thái nghiệp vụ tường minh và ghi lại bản ghi kiểm toán (`NFR-06`).
5. **Rà soát Tình huống biên & Quyết định mở:** Đối chiếu `docs/06-edge-cases.md` và `docs/25-open-decisions.md`; giữ các ngưỡng chưa chốt ở dạng cấu hình được qua `system_settings` thay vì hardcode giả định chính sách âm thầm.

---

## Quy tắc & Bất biến Nghiệp vụ

- **Tách biệt nghiêm ngặt 10 Miền Trạng thái (tuyệt đối không gộp):**
  - `accountStatus`: `ACTIVE | SUSPENDED | CLOSED`
  - `membershipStatus`: `PENDING | ACTIVE | EXPIRED | FROZEN | SUSPENDED | TERMINATED`
  - `bookingStatus`: `REQUESTED | PROPOSED | WAITLISTED | CONFIRMED | CHECKED_IN | IN_PROGRESS | COMPLETED | CANCELLED | EXPIRED | NO_SHOW | RESCHEDULE_PENDING`
  - `solverJobStatus`: `QUEUED | RUNNING | COMPLETED | FAILED | CANCELLED`
  - `solverResultStatus`: `OPTIMAL | FEASIBLE | INFEASIBLE | UNKNOWN | MODEL_INVALID`
  - `gymAttendanceStatus`: `CHECKED_IN | CHECKED_OUT | OPEN_MISSING_CHECKOUT | DENIED`
  - `sessionAttendanceStatus`: `PRESENT | LATE | ABSENT | EXCUSED | PENDING_VERIFICATION`
  - `recognitionStatus`: `VERIFIED | AMBIGUOUS | MISMATCH | NO_FACE | MULTIPLE_FACES | POOR_QUALITY | SERVICE_UNAVAILABLE`
  - `livenessStatus`: `PASS | FAIL | INDETERMINATE | NOT_RUN`
  - `consentStatus`: `NOT_GRANTED | GRANTED | WITHDRAWN`
- **Gói tập & Tín chỉ (`BR-M-01..10`):** Gói tập phải bao phủ trọn vẹn khoảng thời gian `[start, end)` của buổi tập; tín chỉ được tạm giữ khi đặt lịch, trừ đúng một lần khi hoàn thành/bị phạt hợp lệ, hoàn đúng một lần khi hủy đúng hạn, tuyệt đối không trừ kép hay hoàn kép; tài khoản đang bảo lưu/đình chỉ không được đặt lịch hay vào phòng.
- **Quy tắc Huấn luyện viên (`BR-T-01..10`):** Không chồng lấn lịch, nằm trong ca làm việc, nằm trong giới hạn khối lượng công việc (`OD-04`), đảm bảo khoảng nghỉ giữa buổi, không phân công khi đang nghỉ phép, yêu cầu chứng chỉ hợp lệ, HLV không được tự xóa buổi đã xác nhận, bắt buộc xem trước tác động trước khi duyệt đổi ca/nghỉ phép.
- **Mô hình Thời gian:** Hiển thị UI theo `Asia/Ho_Chi_Minh` (`UTC+07:00`); lưu trữ theo UTC ISO-8601 (`TIMESTAMPTZ`); khoảng thời gian nửa mở `[start, end)`.

---

## Hành vi bị cấm

- Tuyệt đối không tự bịa chính sách nghiệp vụ không có tài liệu hoặc sửa âm thầm yêu cầu trong `docs/source/business-specification.md`.
- Tuyệt đối không cho phép chỉnh sửa thẳng cột trạng thái đi vòng qua bộ kiểm định chuyển trạng thái nghiệp vụ.
- Tuyệt đối không đánh đồng `accountStatus` với `membershipStatus`, hay `gymAttendanceStatus` với `sessionAttendanceStatus`.
- Tuyệt đối không cấp quyền đăng nhập tương tác hay bảng điều khiển UI cho `SYSTEM`.

---

## Kịch bản Kiểm thử Liên quan

- **Đặc tả gốc:** `TC-01`..`TC-05`, `TC-12`..`TC-16`, `TC-21`, `TC-29`, `TC-30`, `TC-32`, `TC-33`, `TC-38`, `TC-39`.
- **Kiểm định Frontend:** `FE-RBAC-01` (từ chối truy cập chéo vai trò), `FE-MEM-01` (cảnh báo bảo lưu khi còn lịch đặt), `FE-TRN-01` (xem trước tác động nghỉ phép), `FE-STATE-01` (chặn chuyển trạng thái trái phép).

---

## Danh sách Kiểm tra Hoàn thành

- [ ] Toàn bộ mã yêu cầu bị ảnh hưởng (`BR-*`, `HC-*`, `MEM-*`, `PT-*`, `ADM-*`) đã được xác minh tường minh.
- [ ] Cả 10 miền trạng thái vẫn tách biệt hoàn toàn với cơ chế chuyển trạng thái được bảo vệ.
- [ ] Các chính sách chưa chốt đều liên kết tới `OD-01..12` và vận hành dựa trên cấu hình.
- [ ] Mọi nỗ lực truy cập trái phép đều bị từ chối (`403` / `/unauthorized`) và ghi kiểm toán (`TC-30`).
- [ ] Tính lũy đẳng (idempotency) và quy tắc khoảng nửa mở `[start, end)` được đảm bảo (bao gồm trường hợp vắt qua nửa đêm `TC-33`).
