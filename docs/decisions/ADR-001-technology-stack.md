# ADR-001: Lựa chọn Công nghệ (Technology Stack Selection)

- **Trạng thái:** Đã phê duyệt (Accepted)
- **Ngày:** 2026-12-13
- **Người quyết định:** Chủ dự án (Project Owner), Kiến trúc sư Phần mềm Chính (Principal Software Architect)
- **Thay thế cho:** Chương XXII của `Dac_ta_nghiep_vu_Smart_Gym.docx` (đề xuất nháp FastAPI/Next.js/Celery)

---

## Bối cảnh

Tài liệu đặc tả nghiệp vụ gốc (`docs/source/business-specification.md`, Chương XXII) đề xuất React/Next.js, FastAPI, SQLAlchemy/Alembic, Redis/Celery, PostgreSQL + pgvector, OR-Tools CP-SAT, OpenCV và ArcFace/FaceNet + ONNX Runtime. Chủ dự án sau đó đã xác lập các ràng buộc kiến trúc bắt buộc:

1. **Thực thi theo chiến lược Frontend-first** với bộ công cụ dựng SPA tốc độ cao và TypeScript nghiêm ngặt.
2. **NestJS** làm backend thẩm quyền chính (thay thế FastAPI ở vai trò backend chính).
3. **Python** được giữ lại riêng biệt cho các bài toán tối ưu hóa tổ hợp, thị giác máy tính và học máy (tùy chọn).
4. Khả năng kiểm thử toàn diện trên các lớp unit, component, accessibility, E2E, backend và bộ giải Python.

## Quyết định

Áp dụng ngăn xếp công nghệ phân lớp sau đây:

| Lớp | Công nghệ Bắt buộc | Giai đoạn Đưa vào |
| --- | --- | --- |
| **Frontend** | React, Vite, TypeScript (`strict: true`), Tailwind CSS, shadcn/ui, React Router, TanStack Query, React Hook Form, Zod, MSW, Lucide React, `date-fns`, FullCalendar, Recharts, Zustand (chỉ khi trạng thái phía client thực sự cần) | Phase 1–7 |
| **Backend Thẩm quyền** | NestJS, TypeScript, PostgreSQL, Prisma ORM, Redis, BullMQ, REST API, OpenAPI/Swagger | Phase 9 |
| **Dịch vụ AI & Tối ưu hóa** | Python, Google OR-Tools CP-SAT, Greedy baseline, OpenCV, ArcFace/FaceNet, ONNX Runtime, Liveness anti-spoofing, Scikit-learn/XGBoost (tùy chọn ở Phase 11) | Phase 10–11 |
| **Kiểm thử & Chất lượng** | ESLint, Prettier, Vitest, React Testing Library, Playwright, `axe-core`, GitHub Actions, Jest (NestJS), Pytest (Python) | Phase 1, 8, 9, 10 |
| **Triển khai (Deployment)** | Docker, Docker Compose, cấu hình theo biến môi trường, Nginx (khi cần) | Phase 9–10 |

## Lý do

- **Vite + React SPA** phù hợp với cổng SaaS vận hành chuyên sâu có xác thực (Member, Trainer, Admin, Kiosk) mà không gánh phức tạp của SSR trong giai đoạn phát triển Frontend-first.
- **TypeScript xuyên suốt Frontend + NestJS** cho phép dùng chung kiểu dữ liệu từ hợp đồng OpenAPI chuẩn (`contracts/openapi.yaml`), giảm thiểu độ lệch hợp đồng giữa Phase 1–8 và Phase 9.
- **Prisma + PostgreSQL** cung cấp tính toàn vẹn quan hệ mạnh mẽ, cơ chế migration và hỗ trợ SQL thuần cho ràng buộc PostgreSQL `EXCLUDE USING gist` ngăn trùng lịch (`TC-01`, `TC-02`, `NFR-07`).
- **Redis + BullMQ** tích hợp tự nhiên với NestJS cho các tác vụ tối ưu hóa bất đồng bộ, bộ đếm hết hạn giữ chỗ đặt lịch và worker gửi thông báo/outbox.
- **Các worker tính toán Python** vẫn là lựa chọn tốt nhất cho Google OR-Tools CP-SAT và thị giác máy tính ONNX Runtime / OpenCV.

## Hệ quả

- **Tích cực:** Ranh giới ngôn ngữ rành mạch (TypeScript cho hệ thống nghiệp vụ/sản phẩm, Python cho toán học/CV/ML), kiểu dữ liệu chặt chẽ xuyên suốt UI và backend, chuyển đổi mượt từ MSW mock sang NestJS.
- **Tiêu cực / Đánh đổi:** Vận hành song song hai runtime (Node.js + Python) từ Phase 10 đòi hỏi kỷ luật nghiêm ngặt về hợp đồng liên dịch vụ và điều phối Docker Compose.
- **Hàng rào bảo vệ:** Phiên bản gói chính xác sẽ được xác minh tương thích tại thời điểm khởi tạo khung ở Phase 1/9/10; mỗi runtime dùng duy nhất một trình quản lý gói và bắt buộc commit lockfile.
