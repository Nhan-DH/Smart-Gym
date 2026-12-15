# Hợp đồng API Smart Gym (Smart Gym API Contracts)

Thư mục này chứa **hợp đồng HTTP REST API chuẩn duy nhất** cho Hệ thống Quản lý Phòng Gym Thông minh.

## Danh sách Tệp

- [`openapi.yaml`](openapi.yaml) — Đặc tả **OpenAPI 3.0.3** chính thức bao phủ toàn bộ endpoint MVP trên các miền Auth, Members, Trainers, Plans & Subscriptions, Rooms & Equipment, Scheduling Requests & Optimization, Bookings & Waitlist, Biometrics & Attendance, Notifications, Dashboard KPIs, Audit Logs và Scheduling Settings.
- Tài liệu hướng dẫn chi tiết đi kèm: [`../docs/09-api-contract.md`](../docs/09-api-contract.md).

## Hợp đồng này Dẫn dắt Từng Giai đoạn Như thế nào

1. **Phases 1–8 (Frontend-First + MSW — `ADR-002`, `ADR-003`):**
   - Kiểu TypeScript request/response của API được sinh trực tiếp từ `contracts/openapi.yaml` bằng `openapi-typescript` vào `src/shared/api/generated/schema.d.ts`.
   - Các schema kiểm tra runtime bằng Zod phản chiếu đúng schema request/response định nghĩa tại đây.
   - Các MSW handler trong `src/mocks/handlers/*` chặn đúng đường dẫn, phương thức HTTP, header (`Authorization`, `Idempotency-Key`, `X-Kiosk-Device-Key`), mã trạng thái (`200`, `201`, `202`, `400`, `401`, `403`, `404`, `409`, `422`, `429`, `500`, `503`) và payload `ErrorResponse` chuẩn.
2. **Phase 9 (NestJS Modular Monolith — `ADR-004`):**
   - Các controller NestJS, DTO class-validator / Zod và annotation `@nestjs/swagger` triển khai chính xác hợp đồng định nghĩa trong `contracts/openapi.yaml`.
   - Kiểm thử hồi quy hợp đồng xác minh đầu ra Swagger của NestJS tương thích ngược hoàn toàn với `contracts/openapi.yaml` trước khi chuyển `VITE_ENABLE_MSW=false`.
3. **Phase 10–11 (Các Dịch vụ AI & Tối ưu hóa Python — `ADR-005`):**
   - Các dịch vụ Python cung cấp hợp đồng nội bộ riêng tư chỉ được gọi bởi NestJS; các ứng dụng client công khai tiếp tục tiêu thụ `contracts/openapi.yaml` không thay đổi.

## Lệnh Kiểm tra & Sinh Kiểu (Kích hoạt từ Phase 1)

```bash
# Validate OpenAPI 3.0.3 schema syntax & references
npx @redocly/cli lint contracts/openapi.yaml

# Generate strict TypeScript types for the frontend API client
npx openapi-typescript contracts/openapi.yaml -o apps/web/src/shared/api/generated/schema.d.ts
```

## Quy trình Xử lý Thay đổi Phá vỡ Tương thích (Breaking-Change Workflow)

1. **Ưu tiên Hợp đồng (Contract First):** Không bao giờ thay đổi trường request/response trong MSW handler hoặc NestJS controller mà chưa cập nhật `contracts/openapi.yaml` trước.
2. **Bổ sung không phá vỡ (Non-Breaking Additions):** Thêm trường phản hồi tùy chọn hoặc endpoint mới yêu cầu sinh lại kiểu TypeScript và bổ sung MSW handler + kiểm thử tương ứng.
3. **Thay đổi phá vỡ (Breaking Changes):** Đổi tên trường, đổi giá trị enum, đổi mã trạng thái hoặc xóa thuộc tính bắt buộc phải:
   - Cập nhật `contracts/openapi.yaml` và `docs/09-api-contract.md`,
   - Cập nhật `docs/CHANGELOG.md` và `docs/15-mock-data-spec.md`,
   - Sinh lại kiểu và vượt qua `typecheck`, unit tests và E2E tests trong cùng PR.
4. **Cổng An toàn Sinh trắc học (Biometric Safety Gate):** Mọi PR chạm tới schema `/biometrics/*` phải vượt qua bước rà soát bắt buộc xác nhận **không** lộ bất kỳ embedding sinh trắc học gốc hay URL ảnh gốc nào trong schema phản hồi.
