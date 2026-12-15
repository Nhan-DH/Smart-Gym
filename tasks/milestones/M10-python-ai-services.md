# M10 — Phase 10: Dịch vụ Tối ưu hóa & Nhận diện Khuôn mặt Python

- **Milestone ID:** `M10`
- **Giai đoạn (Phase):** `Phase 10 — Python AI Services`
- **Trạng thái (Status):** `NOT_STARTED`
- **Phụ thuộc vào (Depends On):** [`M09-nestjs-backend.md`](M09-nestjs-backend.md) (`NOT_STARTED`)

---

## 1. Mục tiêu

Thay thế các bộ chuyển đổi solver/thị giác tạm thời bằng các **dịch vụ tính toán Python phi trạng thái (stateless)** cô lập ([`ADR-005`](../../docs/decisions/ADR-005-python-ai-services.md)): Google OR-Tools CP-SAT + Greedy cơ sở + dời lịch động cục bộ (`services/scheduling-solver`) và OpenCV + RetinaFace/MTCNN + ArcFace/FaceNet ONNX Runtime + chống giả mạo liveness thụ động/tương tác (`services/face-recognition`). Các dịch vụ Python TUYỆT ĐỐI KHÔNG ghi trực tiếp vào các bảng giao dịch của NestJS.

---

## 2. Tiêu chí đầu vào & đầu ra

- **Tiêu chí đầu vào (Entry Criteria):**
  - `M09` đã hoàn thành; cơ chế điều phối BullMQ, quản lý phiên bản snapshot và mã hóa mẫu/chấp thuận sinh trắc học của NestJS đã sẵn sàng.
  - Rà soát pháp lý/tuân thủ về thời hạn lưu trữ sinh trắc học và ngưỡng nhận diện (`OD-08`) được theo dõi chặt trước khi triển khai production.
- **Tiêu chí đầu ra (Exit Criteria):**
  - [ ] Tất cả tác vụ `T-1001`..`T-1005` được đánh dấu `DONE`.
  - [ ] Bộ giải CP-SAT cưỡng chế trọn vẹn 20 ràng buộc cứng (`HC-01..20`) với `hardViolations = 0` (`NFR-05`), tối ưu hóa thứ tự từ điển trên `SC-01..08`, báo cáo chính xác trạng thái solver (`OPTIMAL`, `FEASIBLE`, `INFEASIBLE`, `UNKNOWN`, `MODEL_INVALID`), và xuất mã lý do chưa xếp được có thể đọc bằng máy (`NFR-10`).
  - [ ] NestJS kiểm tra hợp lệ `inputVersion` của snapshot và xác minh lại ràng buộc trước khi tạo giữ chỗ đặt lịch (`TC-17`).
  - [ ] Dịch vụ nhận diện khuôn mặt thực thi xác thực 1:1 + liveness mà mặc định không lưu trữ ảnh thô, xử lý tương thích phiên bản mô hình (`TC-37`), và cô lập lỗi chuyển êm sang dự phòng QR/thủ công (`TC-24`).
  - [ ] Các số liệu độ trễ và độ chính xác thực nghiệm được ghi nhận tách biệt khỏi các minh họa mô phỏng ở Phase 0.

---

## 3. Danh sách tác vụ

| Task ID | Tiêu đề | Phụ thuộc | Trạng thái |
| --- | --- | --- | --- |
| `T-1001` | Xây dựng Dịch vụ Solver Xếp lịch Python phi trạng thái — Greedy cơ sở & Bộ xác minh ràng buộc cứng | `T-0904` | `NOT_STARTED` |
| `T-1002` | Triển khai Bộ giải đa ràng buộc Google OR-Tools CP-SAT & Dời lịch động | `T-1001` | `NOT_STARTED` |
| `T-1003` | Kết nối Bộ điều phối xếp lịch BullMQ của NestJS tới Python Solver kèm Kiểm tra lại Snapshot cũ | `T-0906`, `T-1002` | `NOT_STARTED` |
| `T-1004` | Xây dựng Dịch vụ Nhận diện Khuôn mặt & Chống giả mạo Liveness Python phi trạng thái | `T-0905` | `NOT_STARTED` |
| `T-1005` | Kết nối Module Sinh trắc học NestJS tới Dịch vụ Thị giác Python & Đối chuẩn Bảo mật/Độ trễ | `T-0906`, `T-1004` | `NOT_STARTED` |

---

## 4. Các mã yêu cầu được bao phủ

- **Trí tuệ cốt lõi:** `OBJ-01..07`, `OBJ-09`, `OBJ-10`, `SYS-03..06`, `SYS-08..10`, `HC-01..20`, `SC-01..08`.
- **NFR & Ca kiểm thử:** `NFR-02` (Face P95 < 2s), `NFR-03` (Weekly solver < 60s), `NFR-04` (Local re-opt < 10s), `NFR-05`, `NFR-10`, `TC-06`..`TC-11`, `TC-17`..`TC-24`, `TC-28`, `TC-34`, `TC-37`.
- **Quyết định mở:** `OD-05`, `OD-06`, `OD-07`, `OD-08`.

---

## 5. Rủi ro & Biện pháp giảm thiểu

| Rủi ro | Biện pháp giảm thiểu |
| --- | --- |
| Worker Python tìm cách ghi trực tiếp vào cơ sở dữ liệu | Cưỡng chế cô lập mạng và thông tin xác thực: các dịch vụ Python không được cấp bất kỳ quyền ghi giao dịch PostgreSQL nào (`ADR-005`). |
| Ngưỡng khuôn mặt chưa được hiệu chuẩn gây FAR/FRR hoặc APCER/BPCER cao | Thiết kế ngưỡng có thể cấu hình theo từng phiên bản mô hình (`OD-08`), kiểm thử đa dạng ánh sáng/góc chụp/camera, và duy trì vùng mơ hồ yêu cầu xác minh bước hai (`TC-28`). |

---

## 6. Cổng kiểm chứng (Verification Gate)

- `pytest` chạy đạt trên cả `services/scheduling-solver` và `services/face-recognition` (bao gồm bằng chứng tối ưu CP-SAT cho M1/M2/M3 và từ chối giả mạo liveness).
- Kiểm thử tích hợp toàn ngăn xếp NestJS + Python xác minh `TC-09`, `TC-17`, `TC-20`, `TC-21`, `TC-24`, và `TC-37`.
