# ADR-005: Các Dịch vụ AI và Tối ưu hóa Python Không trạng thái Độc lập

- **Trạng thái:** Đã phê duyệt (Accepted)
- **Ngày:** 2026-12-13
- **Người quyết định:** Kiến trúc sư Phần mềm Chính, Kỹ sư Tối ưu hóa, Kỹ sư Học máy (ML Engineer)

---

## Bối cảnh

Smart Gym đòi hỏi hai năng lực tính toán chuyên sâu phụ thuộc vào hệ sinh thái Python trưởng thành:
1. **Tối ưu hóa Xếp lịch Tổ hợp:** Bộ giải Google OR-Tools CP-SAT + Greedy baseline + đổi lịch động cục bộ.
2. **Thị giác Máy tính & Sinh trắc học:** Tiền xử lý OpenCV, phát hiện khuôn mặt RetinaFace/MTCNN, căn chỉnh mốc khuôn mặt, trích xuất vector đặc trưng ArcFace/FaceNet qua ONNX Runtime, và phát hiện chống giả mạo thụ động/chủ động (liveness).
3. **Học máy Mở rộng Tùy chọn (Phase 11):** Dự báo mật độ phòng tập, dự báo vắng mặt (no-show) và gợi ý PT lai ghép bằng Scikit-learn / XGBoost.

## Quyết định

Triển khai các **dịch vụ tính toán Python không trạng thái (stateless)** cách ly hoàn toàn phía sau backend NestJS ([ADR-004](ADR-004-nestjs-backend.md)):

1. **Dịch vụ Tối ưu hóa (`services/scheduling-solver`):** Tiếp nhận một ảnh chụp (snapshot) xếp lịch bất biến (yêu cầu, PT, ca làm việc, đơn nghỉ phép, phòng, thiết bị, buổi tập đã khóa, trọng số, giới hạn thời gian) từ NestJS qua HTTP nội bộ (ví dụ: FastAPI nội bộ) hoặc worker hàng đợi Redis. Trả về các phân công đề xuất, mã lý do chưa xếp được, điểm ghép cặp, phân rã hàm mục tiêu và đúng trạng thái kết quả bộ giải (`OPTIMAL`, `FEASIBLE`, `INFEASIBLE`, `UNKNOWN`, `MODEL_INVALID`).
2. **Dịch vụ Suy luận Sinh trắc học (`services/face-recognition`):** Tiếp nhận khung hình/dữ liệu chụp (kèm vector đặc trưng tham chiếu đã mã hóa hoặc mã tham chiếu mẫu do NestJS cung cấp cho xác thực 1:1). Thực hiện phát hiện khuôn mặt, kiểm tra chất lượng, kiểm tra liveness, căn chỉnh, trích xuất vector và tính độ tương đồng cosine. Trả về điểm suy luận có cấu trúc cùng mã lý do chất lượng/liveness — mặc định không bao giờ lưu trữ ảnh gốc.
3. **Dịch vụ Dự báo ML (`services/ml-forecasting`, Phase 11):** Tạo ra xác suất mật độ, xác suất vắng mặt và điểm gợi ý PT mang tính tham khảo.

### Quy tắc Cách ly Nghiêm ngặt

- Các dịch vụ Python **tuyệt đối không được** ghi trực tiếp vào các bảng giao dịch của NestJS (`bookings`, `sessions`, `subscriptions`, `credit_transactions`, `gym_attendances`, `session_attendances`).
- NestJS bắt buộc kiểm định lại mọi đề xuất từ bộ giải (kiểm tra `inputVersion` của snapshot, các ràng buộc cứng, số buổi PT và các buổi đã khóa) trước khi tạo giữ chỗ đặt lịch hoặc xuất bản lịch (`TC-17`).
- NestJS tách biệt đầu ra xác thực danh tính từ Python khỏi quyết định cấp quyền vào phòng gym và quyết định điểm danh buổi tập (`TC-21`).
- Đầu ra ML chỉ đóng vai trò tín hiệu tham khảo hoặc đầu vào ràng buộc mềm; **tuyệt đối không được** ghi đè ràng buộc cứng, vượt sức chứa phòng (`TC-40`) hoặc tự động hủy/từ chối lịch đặt của hội viên.

## Hệ quả

- **Tích cực:** Cô lập lỗi sạch sẽ (nếu dịch vụ sinh trắc học hoặc bộ giải ngừng hoạt động, NestJS tự động chuyển sang điểm danh QR/thủ công hoặc đặt lịch thủ công/giữ lịch cũ mà không mất toàn vẹn giao dịch, `TC-09`, `TC-24`).
- **Tích cực:** Mở rộng quy mô CPU/bộ nhớ độc lập cho các worker CP-SAT và suy luận ONNX Runtime.
- **Tiêu cực / Đánh đổi:** Đòi hỏi kỷ luật chặt chẽ trong quản lý phiên bản lược đồ nội bộ và kênh truyền nội bộ có xác thực (`AI_SERVICE_INTERNAL_TOKEN` + mạng riêng).
