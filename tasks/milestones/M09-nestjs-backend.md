# M09 — Phase 9: Backend Thẩm quyền NestJS & Tích hợp

- **Milestone ID:** `M09`
- **Giai đoạn (Phase):** `Phase 9 — NestJS Backend Integration`
- **Trạng thái (Status):** `NOT_STARTED`
- **Phụ thuộc vào (Depends On):** [`M08-frontend-qa.md`](M08-frontend-qa.md) (`NOT_STARTED`)
- **Prompt thực thi (Execution Prompt):** [`prompts/phase-09-backend-integration.md`](../../prompts/phase-09-backend-integration.md)

---

## 1. Mục tiêu

Triển khai backend thẩm quyền **NestJS Modular Monolith** ([`ADR-004`](../../docs/decisions/ADR-004-nestjs-backend.md)) vận hành trên PostgreSQL + Prisma ORM (kèm ràng buộc loại trừ `btree_gist` của PostgreSQL), Redis và BullMQ, tuân thủ nghiêm ngặt `contracts/openapi.yaml`. Chuyển React frontend sang `VITE_ENABLE_MSW=false` và xác minh tính tương thích toàn trình mà không phải viết lại tầng dữ liệu frontend.

---

## 2. Tiêu chí đầu vào & đầu ra

- **Tiêu chí đầu vào (Entry Criteria):**
  - `M08` đã hoàn thành; frontend đạt toàn bộ cổng chất lượng theo `contracts/openapi.yaml`.
  - Môi trường Docker Compose (PostgreSQL + Redis) sẵn sàng cho kiểm thử tích hợp.
- **Tiêu chí đầu ra (Exit Criteria):**
  - [ ] Tất cả tác vụ `T-0901`..`T-0906` được đánh dấu `DONE`.
  - [ ] NestJS modular monolith nắm toàn quyền xác thực (Argon2id/bcrypt + JWT + xác thực thiết bị Kiosk), bộ bảo vệ RBAC + quyền sở hữu tài nguyên (`TC-30`), giao dịch cơ sở dữ liệu, khóa bất biến (idempotency keys), khóa lạc quan (`version`), sổ cái tín chỉ (`BR-M-01..10`) và nhật ký kiểm toán (`NFR-06`).
  - [ ] Ràng buộc `EXCLUDE USING gist` của PostgreSQL ngăn chặn chồng chéo lịch đặt PT/hội viên ngay tại tầng cơ sở dữ liệu (`TC-01`, `TC-02`, `NFR-07`).
  - [ ] Các bài kiểm thử đồng thời song song đều đạt cho đặt trùng (`TC-01`), chỗ cuối lớp nhóm (`TC-14`), hủy lịch lặp (`TC-15`), thanh toán trùng (`TC-32`) và hoàn tác dời lịch nguyên tử (`TC-16`, `TC-31`).
  - [ ] Frontend chạy mượt mà với `VITE_ENABLE_MSW=false` trực tiếp trên NestJS thật với độ tương thích OpenAPI đầy đủ.

---

## 3. Danh sách tác vụ

| Task ID | Tiêu đề | Phụ thuộc | Trạng thái |
| --- | --- | --- | --- |
| `T-0901` | Dựng khung NestJS Modular Monolith, PostgreSQL + Prisma Schema & Exclusion Constraints | `T-0805` | `NOT_STARTED` |
| `T-0902` | Triển khai Module Xác thực, JWT/Argon2id, RBAC, Bảo vệ Tài nguyên & Nhật ký Kiểm toán | `T-0901` | `NOT_STARTED` |
| `T-0903` | Triển khai các Module Hội viên, Gói tập, Sổ cái tín chỉ, PT & Tài nguyên | `T-0902` | `NOT_STARTED` |
| `T-0904` | Triển khai Bộ máy Đặt lịch giao dịch, Giữ chỗ, Dời lịch nguyên tử & Danh sách chờ (BullMQ) | `T-0903` | `NOT_STARTED` |
| `T-0905` | Triển khai Sổ đăng ký Chấp thuận Sinh trắc học, Bộ máy Điểm danh & Module Khiếu nại | `T-0903` | `NOT_STARTED` |
| `T-0906` | Chuyển Frontend sang `VITE_ENABLE_MSW=false` & Kiểm chứng Tương thích OpenAPI Toàn trình | `T-0904`, `T-0905` | `NOT_STARTED` |

---

## 4. Các mã yêu cầu được bao phủ

- **Cưỡng chế thẩm quyền:** `BR-M-01..10`, `BR-T-01..10`, `HC-01..20`, `NFR-01` (mục tiêu API P95 < 500ms), `NFR-06`, `NFR-07`, `NFR-08`, `NFR-09`, `NFR-13`.
- **Ca kiểm thử giao dịch:** `TC-01`..`TC-05`, `TC-12`..`TC-16`, `TC-21`, `TC-22`, `TC-25`..`TC-27`, `TC-29`..`TC-33`, `TC-38`, `TC-39`.

---

## 5. Rủi ro & Biện pháp giảm thiểu

| Rủi ro | Biện pháp giảm thiểu |
| --- | --- |
| Lệch hợp đồng giữa các NestJS DTO và `contracts/openapi.yaml` | Kiểm chứng đầu ra Swagger thực tế đối chiếu với `contracts/openapi.yaml` trong `T-0906` và chạy nguyên vẹn bộ kiểm thử E2E frontend hiện có. |
| Riêng Prisma schema không thể diễn đạt exclusion constraints của PostgreSQL | Bổ sung tệp SQL migration tường minh trong `prisma/migrations` để bật `btree_gist` và tạo `EXCLUDE USING gist` trên khoảng `[start_time, end_time)`. |
| Các chính sách nghiệp vụ chưa chốt (`OD-01..12`) cản trở quy tắc backend | Hiện thực hóa các ngưỡng chính sách qua bảng cấu hình `system_settings` kèm giá trị mặc định an toàn gắn với `OD-01..12`. |

---

## 6. Cổng kiểm chứng (Verification Gate)

- Bộ kiểm thử đơn vị Jest backend + tích hợp Supertest + kiểm thử đồng thời PostgreSQL chạy đạt.
- Frontend dựng với `VITE_ENABLE_MSW=false` và vượt qua bộ E2E Playwright kết nối trực tiếp NestJS + PostgreSQL + Redis thật.
