# ADR-002: Chiến lược Phát triển Frontend-First

- **Trạng thái:** Đã phê duyệt (Accepted)
- **Ngày:** 2026-12-13
- **Người quyết định:** Chủ dự án (Project Owner), Kiến trúc sư Phần mềm Chính (Principal Software Architect)

---

## Bối cảnh

Smart Gym Management System gồm bốn trải nghiệm người dùng riêng biệt (Cổng Hội viên, Cổng Huấn luyện viên, Cổng Vận hành Quản trị kèm Trung tâm Điều khiển Tối ưu hóa, và Kiosk Điểm danh Camera) cùng các luồng xếp lịch và sinh trắc học phức tạp với hàng chục tình huống biên nghiệp vụ. Triển khai theo hướng backend-first truyền thống sẽ làm chậm việc thẩm định giao diện, chậm nhận phản hồi từ các bên liên quan về các chính sách nghiệp vụ chưa chốt (`docs/25-open-decisions.md`) và chậm kiểm thử khả năng sử dụng đầu cuối.

## Quyết định

Thực hiện dự án theo chiến lược **Frontend-First** trong suốt Phase 1–8 trước khi triển khai backend NestJS (Phase 9) và các dịch vụ AI Python (Phase 10–11):

1. **Phase 0 (Nền tảng):** Đóng băng quy tắc miền, máy trạng thái, hợp đồng OpenAPI (`contracts/openapi.yaml`), hệ thống thiết kế (`DESIGN.md`), kịch bản dữ liệu giả lập (`docs/15-mock-data-spec.md`) và backlog tác vụ.
2. **Phase 1–8 (Frontend + MSW):** Xây dựng trọn vẹn ứng dụng React + TypeScript cấu trúc chuẩn sản xuất kết nối với Mock Service Worker (MSW) phục vụ chính xác hợp đồng OpenAPI, phủ đầy đủ kiểm thử unit, component, accessibility và Playwright E2E.
3. **Phase 9 (Tích hợp NestJS):** Triển khai backend NestJS modular monolith khớp với `contracts/openapi.yaml`, chuyển `VITE_ENABLE_MSW=false` và xác nhận không phải viết lại hợp đồng phía frontend.
4. **Phase 10–11 (Python AI/ML):** Kết nối NestJS với các dịch vụ thực tế gồm OR-Tools CP-SAT, ArcFace/ONNX liveness và dịch vụ dự báo ML tùy chọn.

## Hệ quả

- **Tích cực:** Thẩm định sớm các luồng UX phức tạp (khả năng giải thích tại Trung tâm Điều khiển Tối ưu hóa, độ ưu tiên hàng chờ, xem trước sai khác khi đổi lịch, đồng ý sinh trắc học và phương án dự phòng tại Kiosk camera) trước khi đầu tư hạ tầng.
- **Tích cực:** Kỹ sư frontend làm việc độc lập với các kịch bản tất định về lỗi, xung đột, quá giờ bộ giải và thất bại liveness.
- **Rủi ro & Biện pháp giảm thiểu:**
  - *Rủi ro:* Lệch pha giữa hành vi giả lập và hành vi NestJS tương lai. *Giảm thiểu:* `contracts/openapi.yaml` là hợp đồng chuẩn duy nhất ([ADR-003](ADR-003-mock-api.md)).
  - *Rủi ro:* Nhầm lẫn kiểm thử mô phỏng frontend là bằng chứng về xử lý đồng thời backend hay độ chính xác sinh trắc học. *Giảm thiểu:* `docs/19-testing-strategy.md` tách bạch rõ kiểm thử mô phỏng frontend với kiểm chứng giao dịch backend và độ chính xác bộ giải/sinh trắc học Python; UI luôn hiển thị nhãn chế độ demo/mock dễ nhận biết khi `VITE_ENABLE_MSW=true`.
