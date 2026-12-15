---
name: gym-scheduling
description: Hướng dẫn triển khai và kiểm chứng vòng đời đặt lịch Smart Gym (booking lifecycle), giao diện FullCalendar, lập lịch đa ràng buộc CP-SAT/Greedy, giải thích Matching Score, đổi lịch động (dynamic rescheduling) và danh sách chờ công bằng (waiting list).
---

# Gym Scheduling

## Điều kiện kích hoạt

Kích hoạt kỹ năng này bất cứ khi nào tác vụ liên quan đến:
- Đặt lịch thủ công, màn hình FullCalendar, giữ chỗ tạm thời (booking holds), xác nhận hai chiều, hủy lịch, hoặc đổi lịch nguyên tử.
- Yêu cầu xếp lịch tự động của hội viên, Trung tâm Điều khiển Tối ưu hóa cho Admin, polling tác vụ solver bất đồng bộ, hoặc so sánh Greedy với CP-SAT.
- Diff đổi lịch động, cửa sổ khóa (`HC-15`), xử lý xung đột, hoặc hàng đợi danh sách chờ thông minh.
- Điều phối đặt lịch/lập lịch trên NestJS (Giai đoạn 9) hoặc triển khai solver Python OR-Tools CP-SAT / Greedy (Giai đoạn 10).

---

## Tài liệu bắt buộc

- [`AGENTS.md`](../../../AGENTS.md)
- [`docs/16-scheduling-engine.md`](../../../docs/16-scheduling-engine.md)
- [`docs/03-business-rules.md`](../../../docs/03-business-rules.md) (`HC-01..20`, `SC-01..08`)
- [`docs/05-user-flows.md`](../../../docs/05-user-flows.md) & [`docs/06-edge-cases.md`](../../../docs/06-edge-cases.md)
- [`contracts/openapi.yaml`](../../../contracts/openapi.yaml)
- [`docs/25-open-decisions.md`](../../../docs/25-open-decisions.md) (`OD-02`..`OD-07`, `OD-10`, `OD-11`)

---

## Quy trình làm việc

1. **Thực thi Ràng buộc Cứng trước tiên (`HC-01..20`):** Xác nhận 0 vi phạm ràng buộc cứng (`hardViolations = 0`, `NFR-05`) trước khi đánh giá bất kỳ ưu tiên mềm hay Matching Score nào.
2. **Tách biệt Vòng đời Tác vụ và Kết quả Solver:** Polling `solverJobStatus` (`QUEUED`, `RUNNING`, `COMPLETED`, `FAILED`, `CANCELLED`) độc lập hoàn toàn với `solverResultStatus` (`OPTIMAL`, `FEASIBLE`, `INFEASIBLE`, `UNKNOWN`, `MODEL_INVALID`).
3. **Đảm bảo Khả năng Giải thích (`NFR-10`):** Hiển thị rõ kết quả xếp lịch một phần, mã lý do chưa xếp được chuẩn máy đọc, và Matching Score 5 nhân tố (`0.35` chuyên môn, `0.30` độ khớp thời gian, `0.15` PT mong muốn, `0.10` đánh giá, `0.10` độ khả dụng).
4. **Bảo vệ Tính ổn định & Tính nguyên tử:** Giữ nguyên buổi đã xác nhận trong trạng thái `RESCHEDULE_PENDING` (`TC-16`), kiểm tra `inputVersion` chống snapshot cũ trước khi phát hành đề xuất (`TC-17`), và tôn trọng các cửa sổ khóa (`>48h`, `24–48h`, `2–24h`, `<2h`, `in-progress`, `HC-15`).
5. **Đảm bảo Công bằng & An toàn Đồng thời:** Áp dụng `Idempotency-Key`, kiểm soát `version` lạc quan, và công thức ưu tiên danh sách chờ (`W`, `E`, `F`, `P`) cùng thời hạn giữ chỗ có giới hạn (`SYS-07`, `SYS-14`).

---

## Quy tắc & Bất biến Nghiệp vụ

- **Ưu tiên theo Thứ tự Từ điển (Lexicographic Priority):** Tối đa hóa số yêu cầu được đáp ứng trước, sau đó mới tối ưu ràng buộc mềm (`SC-01..08`), tính công bằng và chi phí xáo trộn; tuyệt đối không vi phạm ràng buộc cứng để đổi lấy điểm mềm cao hơn.
- **Trung thực khi Quá thời gian (`TC-09`):** `solverResultStatus === 'UNKNOWN'` nghĩa là đã chạm giới hạn thời gian mà chưa có chứng minh — TUYỆT ĐỐI KHÔNG gắn nhãn là `INFEASIBLE` và TUYỆT ĐỐI KHÔNG ghi đè lịch đang hoạt động.
- **Thang Đổi lịch Động (Dynamic Rescheduling Ladder):** Giữ nguyên → đổi phòng → đổi PT cùng khung giờ (nếu `HC-20` cho phép) → giờ lân cận gần nhất → chuyển ngày khác → hủy + hoàn tín chỉ + đưa vào danh sách chờ.
- **Ranh giới Tính toán (`ADR-005`):** Các dịch vụ Python CP-SAT/Greedy là phi trạng thái (stateless); NestJS phải kiểm định lại mọi đề xuất trước khi tạo hold hoặc chốt booking. Tín hiệu ML (Giai đoạn 11) chỉ mang tính tham khảo mềm và không bao giờ vượt quyền sức chứa `HC-08` (`TC-40`).

---

## Hành vi bị cấm

- Tuyệt đối không cài đặt thuật toán Greedy, CP-SAT hay giải ràng buộc bên trong React component.
- Tuyệt đối không tự ý thay đổi các buổi có `isLocked === true` (`HC-15`, `TC-11`).
- Tuyệt đối không hủy buổi đặt hiện có trước khi khung giờ đổi mới được khóa và kiểm định nguyên tử (`TC-16`).
- Tuyệt đối không tuyên bố kết quả mô phỏng Greedy/CP-SAT của MSW (ví dụ 72% so với 96%) là benchmark thực nghiệm thực tế.

---

## Kịch bản Kiểm thử Liên quan

- **Đặc tả gốc:** `TC-01`, `TC-02`, `TC-05`..`TC-17`, `TC-33`, `TC-34`, `TC-35`, `TC-38`, `TC-39`, `TC-40`.
- **Kiểm định Frontend:** `FE-SCH-01` (polling solver bất đồng bộ + phân biệt `UNKNOWN` với `INFEASIBLE`), `FE-SCH-02` (đề xuất một phần + mã lý do), `FE-SCH-03` (phục hồi lỗi `409` do `inputVersion` cũ), `FE-SCH-04` (đổi lịch thất bại vẫn giữ nguyên lịch cũ).

---

## Danh sách Kiểm tra Hoàn thành

- [ ] 0 vi phạm ràng buộc cứng (`HC-01..20`); `hardViolations = 0` được hiển thị và cưỡng chế.
- [ ] `solverJobStatus` và `solverResultStatus` được tách biệt chặt chẽ (`UNKNOWN != INFEASIBLE`).
- [ ] Các yêu cầu chưa xếp được hiển thị mã lý do chuẩn máy đọc và hành động vào danh sách chờ (`NFR-10`).
- [ ] Đổi lịch động hiển thị diff Cũ so với Mới và tuân thủ các cửa sổ khóa (`HC-15`).
- [ ] Mọi đầu ra solver mô phỏng bởi MSW đều gắn badge Chế độ Mô phỏng rõ ràng (`ADR-003`).
