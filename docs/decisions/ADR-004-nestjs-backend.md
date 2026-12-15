# ADR-004: NestJS Modular Monolith làm Backend Thẩm quyền Duy nhất

- **Trạng thái:** Đã phê duyệt (Accepted)
- **Ngày:** 2026-12-13
- **Người quyết định:** Chủ dự án (Project Owner), Kiến trúc sư Phần mềm Chính (Principal Software Architect)
- **Thay thế cho:** Đề xuất backend tại Chương XXII đặc tả gốc (`FastAPI + SQLAlchemy + Alembic + Celery`)

---

## Bối cảnh

Tài liệu đặc tả nghiệp vụ gốc (`docs/source/business-specification.md`, Chương XXII) gợi ý dùng FastAPI làm backend chính. Tuy nhiên, chủ dự án đã chỉ định rõ ràng **NestJS** làm backend chính cho Smart Gym Management System.

## Quyết định

Xây dựng backend chính ở **Phase 9** theo kiến trúc **NestJS Modular Monolith** sử dụng TypeScript, PostgreSQL, Prisma ORM, Redis và BullMQ.

### Ranh giới Sở hữu Thẩm quyền

NestJS độc quyền sở hữu và cưỡng chế thực thi:
1. Xác thực (JWT access/refresh token, băm mật khẩu Argon2id/bcrypt, xác thực thiết bị cho kiosk).
2. Phân quyền theo vai trò (`MEMBER`, `TRAINER`, `ADMIN`) và phân quyền sở hữu ở cấp từng tài nguyên.
3. Vòng đời gói tập, hiệu lực đăng ký và sổ cái buổi tập PT có giao dịch (`BR-M-01`..`BR-M-10`).
4. Ca làm việc của PT, phân tích tác động đơn nghỉ phép, phòng tập, thiết bị và giờ mở cửa chi nhánh (`BR-T-01`..`BR-T-10`).
5. Máy trạng thái vòng đời đặt lịch, giữ chỗ tạm thời, xác nhận, hủy lịch, đổi lịch nguyên tử và hàng chờ.
6. Kiểm soát đồng thời lạc quan (`version`), khóa bi quan / ràng buộc loại trừ PostgreSQL và khóa lũy đẳng (idempotency key).
7. Điểm danh phòng gym, điểm danh buổi tập, khiếu nại điểm danh, sổ đăng ký đồng ý sinh trắc học và nhật ký kiểm toán bất biến.
8. Điều phối các phiên chạy tối ưu hóa bất đồng bộ qua BullMQ và kiểm định cuối cùng trước khi ghi nhận bất kỳ đề xuất nào từ AI.

### Cấu trúc Module (Modular Monolith)

Sắp xếp các module miền NestJS tương ứng với Chương III của đặc tả: `auth`, `members`, `memberships`, `trainers`, `resources`, `bookings`, `scheduling`, `waitlist`, `biometrics`, `attendance`, `notifications`, `analytics`, và `audit`. Tránh tách microservice quá sớm.

## Hệ quả

- **Tích cực:** Một ranh giới giao dịch duy nhất trên PostgreSQL loại bỏ sự phức tạp của giao dịch phân tán khi trừ buổi PT, kiểm tra sức chứa phòng và chống đặt trùng lịch (`TC-01`, `TC-14`, `TC-31`).
- **Tích cực:** Đồng bộ TypeScript chặt chẽ với frontend React và đặc tả OpenAPI.
- **Lưu ý về FastAPI:** FastAPI **không** phải là backend chính. Các dịch vụ tính toán Python ([ADR-005](ADR-005-python-ai-services.md)) có thể mở một giao diện HTTP nội bộ dùng FastAPI thuần túy cho tác vụ tính toán không trạng thái do NestJS gọi tới.
