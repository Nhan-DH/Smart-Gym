---
name: gym-api-contract
description: Duy trì tính tương đương hợp đồng OpenAPI 3.1 chuẩn giữa contracts/openapi.yaml, React API client định kiểu chặt, MSW mock handler và NestJS controller/DTO cho Smart Gym.
---

# Gym API Contract

## Điều kiện kích hoạt

Kích hoạt kỹ năng này bất cứ khi nào tác vụ liên quan đến:
- Đọc, kiểm định hoặc đề xuất chỉnh sửa `contracts/openapi.yaml` hoặc `docs/09-api-contract.md`.
- Xây dựng hoặc cập nhật HTTP client định kiểu chặt phía frontend, schema Zod request/response, hoặc bộ phân tích cấu trúc lỗi (error envelope parser).
- Viết hoặc bảo trì handler MSW (`ADR-003`) hay controller/DTO/Swagger decorator trên NestJS (`ADR-004`).
- Chuyển đổi chế độ chạy frontend từ MSW (`VITE_ENABLE_MSW=true`) sang NestJS thật (`VITE_ENABLE_MSW=false`).

---

## Tài liệu bắt buộc

- [`AGENTS.md`](../../../AGENTS.md)
- [`contracts/openapi.yaml`](../../../contracts/openapi.yaml) & [`contracts/README.md`](../../../contracts/README.md)
- [`docs/09-api-contract.md`](../../../docs/09-api-contract.md)
- [`docs/15-mock-data-spec.md`](../../../docs/15-mock-data-spec.md)
- [`docs/decisions/ADR-003-mock-api.md`](../../../docs/decisions/ADR-003-mock-api.md)
- [`docs/decisions/ADR-004-nestjs-backend.md`](../../../docs/decisions/ADR-004-nestjs-backend.md)

---

## Quy trình làm việc

1. **Kiểm tra Hợp đồng trước tiên (Contract-First Inspection):** Đối chiếu chính xác đường dẫn URL, phương thức HTTP, tham số truy vấn, schema request/response, header và mã trạng thái trong `contracts/openapi.yaml` trước khi viết bất kỳ client, handler MSW hay controller NestJS nào.
2. **Thực thi Header Chuẩn & Kiểm soát Đồng thời:**
   - `Authorization: Bearer <token>` (hoặc header xác thực thiết bị Kiosk cho các endpoint `/kiosk`).
   - `Idempotency-Key` trên các endpoint thanh toán, xác nhận đặt lịch, hủy lịch, check-in và hoàn thành buổi tập (`TC-15`, `TC-22`, `TC-32`).
   - Kiểm tra `version` / `If-Match` lạc quan và snapshot `inputVersion` (`TC-17`).
3. **Chuẩn hóa Cấu trúc Lỗi Chuẩn (Canonical Error Envelope):** Luôn phát sinh và tiếp nhận thống nhất `{ code, message, details, fieldErrors, traceId }` kèm mã trạng thái HTTP chính xác (`200`, `201`, `202`, `400`, `401`, `403`, `404`, `409`, `422`, `429`, `500`, `503`).
4. **Cập nhật Hợp đồng Nguyên tử:** Nếu thực sự cần điều chỉnh hình dạng API, phải cập nhật đồng thời `contracts/openapi.yaml`, `docs/09-api-contract.md`, client định kiểu chặt, handler MSW, DTO NestJS (từ Giai đoạn 9+) và test trong cùng một thay đổi — tuyệt đối không để lệch âm thầm.
5. **Kiểm chứng Tương đương:** Xác nhận các phản hồi từ MSW vượt qua chính xác cùng một bộ kiểm định Zod/OpenAPI như phản hồi từ NestJS.

---

## Quy tắc & Bất biến Nghiệp vụ

- **Một Hợp đồng Chuẩn Duy nhất (`ADR-003`):** Không có endpoint chỉ tồn tại trên mock, không có trường phản hồi chỉ tồn tại trên mock ngoài siêu dữ liệu `simulationMode` đã được định nghĩa rõ trong hợp đồng.
- **Tương đương Enum Nghiêm ngặt:** Cả 10 miền trạng thái sử dụng giá trị enum `UPPER_SNAKE_CASE` giống hệt nhau trên OpenAPI, TypeScript, MSW, Prisma và NestJS.
- **An toàn Sinh trắc học:** Tuyệt đối không định nghĩa hay trả về liên kết tải ảnh khuôn mặt thô hoặc vector biometric embedding thô trên các REST endpoint frontend thông thường.
- **Ranh giới Backend Chính thức NestJS (`ADR-004`):** NestJS phục vụ REST API công khai chuẩn; các dịch vụ Python (`ADR-005`) chỉ là endpoint tính toán nội bộ.

---

## Hành vi bị cấm

- Tuyệt đối không thay đổi âm thầm hình dạng request/response mà không cập nhật `contracts/openapi.yaml` cùng toàn bộ thành phần tiêu thụ.
- Tuyệt đối không tự tạo định dạng lỗi tùy hứng (ví dụ chuỗi lỗi thô hoặc payload chưa ánh xạ của NestJS/MSW).
- Tuyệt đối không để handler MSW thay đổi trạng thái toàn cục mà thiếu hook reset tất định cho kiểm thử.
- Tuyệt đối không nhận header `Idempotency-Key` nhưng bỏ qua ngữ nghĩa chống lặp (replay semantics) trong MSW hoặc NestJS.

---

## Kịch bản Kiểm thử Liên quan

- **Đặc tả gốc:** `TC-01`, `TC-14`, `TC-15`, `TC-17`, `TC-22`, `TC-30`, `TC-32`, `TC-39`, `NFR-01`.
- **Kiểm định Frontend:** `FE-API-01` (ánh xạ cấu trúc lỗi chuẩn), `FE-API-02` (chèn & xử lý lặp `Idempotency-Key`), `FE-API-03` (tương đương schema OpenAPI từ MSW sang NestJS).

---

## Danh sách Kiểm tra Hoàn thành

- [ ] Mọi URL endpoint, phương thức, mã trạng thái và payload đều khớp chính xác `contracts/openapi.yaml`.
- [ ] Header/trường `Idempotency-Key` và `version` / `inputVersion` lạc quan đã được nối đầy đủ ở mọi nơi bắt buộc.
- [ ] Cấu trúc lỗi chuẩn (`code`, `message`, `details`, `fieldErrors`, `traceId`) được xử lý đồng nhất.
- [ ] Tất cả 10 enum trạng thái khớp từng ký tự với định nghĩa trong OpenAPI.
- [ ] Không tồn tại bất kỳ sai lệch hợp đồng chỉ-có-ở-mock nào giữa MSW và kỳ vọng của NestJS.
