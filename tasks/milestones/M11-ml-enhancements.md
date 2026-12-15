# M11 — Phase 11: Nâng cao Học máy (ML) & Đối chuẩn Phát hành

- **Milestone ID:** `M11`
- **Giai đoạn (Phase):** `Phase 11 — ML Enhancements`
- **Trạng thái (Status):** `NOT_STARTED`
- **Phụ thuộc vào (Depends On):** [`M10-python-ai-services.md`](M10-python-ai-services.md) (`NOT_STARTED`)

---

## 1. Mục tiêu

Bổ sung năng lực Học máy tùy chọn mang tính tham khảo (`services/ml-forecasting`)—Dự báo Mật độ phòng tập, Dự báo Vắng mặt buổi tập (No-Show) và Gợi ý PT lai ghép—chỉ đóng vai trò tín hiệu mềm làm giàu cho tối ưu hóa CP-SAT và lập kế hoạch của Admin mà không bao giờ vi phạm ràng buộc cứng, vượt quá sức chứa phòng thực tế (`TC-40`), hoặc tự động hủy/từ chối hội viên. Kết thúc bằng báo cáo đối chuẩn thực nghiệm toàn hệ thống và nghiệm thu sẵn sàng phát hành.

---

## 2. Tiêu chí đầu vào & đầu ra

- **Tiêu chí đầu vào (Entry Criteria):**
  - `M10` đã hoàn thành với các dịch vụ CP-SAT và Nhận diện khuôn mặt vận hành ổn định dưới NestJS.
  - Tập dữ liệu lịch sử điểm danh/đặt lịch tuân thủ quy định được thu thập có sự chấp thuận hợp lệ của người dùng (không dùng dữ liệu sinh trắc học trái phép để huấn luyện).
- **Tiêu chí đầu ra (Exit Criteria):**
  - [ ] Tất cả tác vụ `T-1101`..`T-1103` được đánh dấu `DONE`.
  - [ ] Phân chia tập huấn luyện/kiểm định theo trình tự thời gian ngăn ngừa rò rỉ dữ liệu tương lai; cơ chế dự phòng khởi động lạnh (cold-start fallback) tự động kích hoạt khi dữ liệu còn thưa (`TC-36`).
  - [ ] Bất biến cứng được chứng minh bằng kiểm thử: dự báo mật độ hoặc vắng mặt sai lệch KHÔNG BAO GIỜ dẫn đến đặt vượt sức chứa (`TC-40`) hoặc tự động từ chối/hủy lịch hội viên.
  - [ ] Báo cáo đối chuẩn thực nghiệm thay thế hoàn toàn các số liệu minh họa mô phỏng từ Phase 0 trên các mảng xếp lịch, nhận diện khuôn mặt và độ trễ API (`NFR-01`..`NFR-05`).

---

## 3. Danh sách tác vụ

| Task ID | Tiêu đề | Phụ thuộc | Trạng thái |
| --- | --- | --- | --- |
| `T-1101` | Xây dựng Pipeline Dự báo Mật độ & Vắng mặt (Chia dữ liệu theo thời gian + Dự phòng) | `T-1003` | `NOT_STARTED` |
| `T-1102` | Tích hợp Tín hiệu ML tham khảo vào Điểm mềm CP-SAT & Màn hình Dự báo Admin | `T-1101` | `NOT_STARTED` |
| `T-1103` | Thực hiện Đối chuẩn Toàn hệ thống, Rà soát Bảo mật & Cổng Sẵn sàng Phát hành | `T-1005`, `T-1102` | `NOT_STARTED` |

---

## 4. Các mã yêu cầu được bao phủ

- **Mục tiêu & Hệ thống:** `OBJ-08`, `SYS-15`, `SYS-16`, `SYS-17`.
- **Ca kiểm thử & NFR:** `TC-36` (dự phòng ML khởi động lạnh), `TC-40` (dự báo sức chứa sai vẫn cưỡng chế sức chứa cứng), `NFR-01`..`NFR-13`.

---

## 5. Rủi ro & Biện pháp giảm thiểu

| Rủi ro | Biện pháp giảm thiểu |
| --- | --- |
| Rò rỉ dữ liệu theo thời gian hoặc quá khớp (overfit) trên tập dữ liệu nhỏ ban đầu | Cưỡng chế phân chia theo trình tự thời gian, sử dụng các mô hình cơ sở đơn giản Logistic Regression / dựa trên quy tắc (`TC-36`), và giám sát hiệu chuẩn liên tục. |
| Coi xác suất vắng mặt như giấy phép để nhận đặt vượt sức chứa phòng | Cố định rào chắn kiến trúc trong NestJS và CP-SAT (`HC-08`): sức chứa phòng hoàn toàn tất định và không bao giờ điều chỉnh theo tỷ lệ dự đoán vắng mặt (`TC-40`). |

---

## 6. Cổng kiểm chứng (Verification Gate)

- `pytest` xác minh tính toàn vẹn của phân chia theo thời gian, cơ chế dự phòng khởi động lạnh (`TC-36`), và rào chắn sức chứa cứng (`TC-40`).
- Toàn bộ CI đầu-cuối (Frontend + NestJS + Python Solver + Vision + ML) đạt xanh kèm các số liệu đối chuẩn thực nghiệm được ghi nhận trong `docs/23-project-status.md`.
