# ADR-003: Hợp đồng OpenAPI Chuẩn kết hợp Mock Service Worker (MSW)

- **Trạng thái:** Đã phê duyệt (Accepted)
- **Ngày:** 2026-12-13
- **Người quyết định:** Kiến trúc sư Phần mềm Chính, Kỹ sư Frontend Cao cấp, Kỹ sư NestJS Cao cấp

---

## Bối cảnh

Trong quy trình phát triển frontend-first ([ADR-002](ADR-002-frontend-first.md)), việc giả lập dữ liệu trực tiếp trong React component hoặc tạo các stub dịch vụ rời rạc sẽ sinh ra mã nguồn bỏ đi, gây sai lệch hợp đồng ngầm và tốn kém công sức viết lại khi tích hợp backend.

## Quyết định

1. **`contracts/openapi.yaml` là hợp đồng HTTP API chuẩn duy nhất** được dùng chung cho cả frontend React và backend NestJS tương lai.
2. **Mock Service Worker (MSW)** chặn các yêu cầu `fetch` thật tại ranh giới mạng với đúng URL, phương thức HTTP, header (`Idempotency-Key`, `Authorization`, `If-Match`/version), mã trạng thái (`200`, `201`, `202`, `400`, `401`, `403`, `404`, `409`, `422`, `429`, `500`, `503`) và cấu trúc gói lỗi chuẩn (`code`, `message`, `details`, `fieldErrors`, `traceId`).
3. **Kho lưu trữ mock trong bộ nhớ có trạng thái và tất định** thực thi toàn vẹn quan hệ, kiểm tra phiên bản đồng thời lạc quan, phát lại lũy đẳng (idempotency replay) và chuyển đổi trạng thái — kèm khả năng đặt lại trạng thái tất định giữa các bài kiểm thử.
4. **Bộ điều khiển kịch bản chỉ dùng trong môi trường phát triển** cho phép kỹ sư và QA kích hoạt các tình huống biên (mất mạng, phản hồi chậm, quá giờ bộ giải/`UNKNOWN`, `INFEASIBLE`, snapshot lỗi thời, khuôn mặt không khớp, thất bại liveness, vượt sức chứa phòng gym, rút đồng ý sinh trắc học) mà không cần sửa mã ứng dụng.
5. **Rào chắn cho môi trường sản xuất:** MSW bị khóa chặt sau cờ `VITE_ENABLE_MSW=true` và hoàn toàn bị loại bỏ khỏi các bản dựng tích hợp sản xuất.

## Hệ quả

- **Tích cực:** Các component frontend và hook TanStack Query đạt chuẩn sản xuất 100%; chuyển sang NestJS ở Phase 9 chỉ cần đổi cấu hình môi trường thay vì viết lại lớp dữ liệu.
- **Tích cực:** Mọi phản hồi giả lập đều được kiểm định bằng cùng lược đồ Zod/OpenAPI như khi nhận từ NestJS.
- **Ràng buộc:** Các mock handler tuyệt đối không được nhúng dữ liệu cá nhân hoặc sinh trắc học thật (chỉ dùng hồ sơ tiếng Việt tổng hợp và siêu dữ liệu), và mọi phản hồi AI mô phỏng phải mang cờ `simulationMode: true` tường minh hoặc biểu ngữ chỉ báo trên giao diện.
