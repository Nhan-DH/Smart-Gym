# 23 — Bảng Theo dõi Trạng thái Dự án

> **Cập nhật lần cuối:** `2026-12-13`  
> **Giai đoạn hiện tại:** **Phase 1 — Nền tảng Frontend (`ĐÃ HOÀN THÀNH`)**  
> **Giai đoạn & Đầu việc hành động tiếp theo:** **Phase 2 — Khung Ứng dụng & Xác thực** → [`T-0201` (`tasks/CURRENT_TASK.md`)](../tasks/CURRENT_TASK.md)  
> **Hiện trạng Mã nguồn Trung thực:** Nền tảng frontend React + Vite + TypeScript `strict` + Tailwind v4 + shadcn/ui + OpenAPI HTTP Client + MSW (23 kịch bản) + Vitest/Playwright/`axe-core` + GitHub Actions CI đã hoàn chỉnh và vượt qua toàn bộ 7 cổng kiểm chứng. Chưa có NestJS backend hay dịch vụ Python AI thật (theo chiến lược Frontend-First `ADR-002`).

---

## 1. Tổng quan Tiến độ Từng Giai đoạn

| Giai đoạn | Cột mốc (Milestone) | Trạng thái | Tỷ lệ hoàn thành | Ghi chú / Cổng kiểm soát |
| --- | --- | --- | --- | --- |
| **Phase 0** | Nền tảng Dự án (`M00`) | **Hoàn thành** | `100%` | Đã hoàn tất toàn bộ ADR kiến trúc, 29 tài liệu cốt lõi, 10 sơ đồ Mermaid, hợp đồng OpenAPI `3.0.3`, `DESIGN.md`, 7 skill ngoài + 6 skill nội bộ, backlog, các milestone và prompt từng giai đoạn |
| **Phase 1** | Nền tảng Frontend (`M01`) | **Hoàn thành** | `100%` | Đã hoàn tất `T-0101`..`T-0106`; đạt `lint`, `format:check`, `typecheck`, `test` (13/13), `test:e2e` (2/2 + 0 lỗi `axe-core`), `build` (`VITE_ENABLE_MSW=false/true`) |
| **Phase 2** | Xác thực, Vai trò & Khung Ứng dụng (`M02`) | Chưa bắt đầu | `0%` | Đầu việc tiếp theo: `T-0201` (`prompts/phase-02-application-shell.md`) |
| **Phase 3** | Các Module Nghiệp vụ Cốt lõi (`M03`) | Chưa bắt đầu | `0%` | Phụ thuộc Phase 2 |
| **Phase 4** | Đặt lịch Thủ công, Lịch rảnh & Lịch biểu (`M04`) | Chưa bắt đầu | `0%` | Phụ thuộc Phase 3 |
| **Phase 5** | Xếp lịch Thông minh, Trung tâm Tối ưu hóa & Danh sách Chờ (`M05`) | Chưa bắt đầu | `0%` | Phụ thuộc Phase 4 |
| **Phase 6** | Sinh trắc học, Kiosk & Điểm danh (`M06`) | Chưa bắt đầu | `0%` | Phụ thuộc Phase 3 & Phase 4 |
| **Phase 7** | Phân tích, Thông báo, Nhật ký Kiểm toán & Cài đặt (`M07`) | Chưa bắt đầu | `0%` | Phụ thuộc Phase 5 & Phase 6 |
| **Phase 8** | QA Frontend, Khả năng Tiếp cận & Gia cố E2E (`M08`) | Chưa bắt đầu | `0%` | Phụ thuộc Phase 7 |
| **Phase 9** | Backend Thẩm quyền NestJS & PostgreSQL (`M09`) | Chưa bắt đầu | `0%` | Phụ thuộc Phase 8 + Phê duyệt từ các bên liên quan cho `OD-01..OD-12` |
| **Phase 10** | Các Dịch vụ Python: Bộ giải CP-SAT & Nhận diện Khuôn mặt (`M10`) | Chưa bắt đầu | `0%` | Phụ thuộc Phase 9 + Phê duyệt pháp lý/hiệu chỉnh ngưỡng cho `OD-08` |
| **Phase 11** | Mở rộng Dự báo ML & Triển khai Đa chi nhánh (`M11`) | Chưa bắt đầu | `0%` | Phụ thuộc Phase 10 + Đủ dữ liệu vận hành lịch sử |

---

## 2. Danh mục Sản phẩm Phase 0 Đã Hoàn thành

| Nhóm sản phẩm bàn giao | Đường dẫn tài liệu / tệp | Trạng thái |
| --- | --- | --- |
| **Thư mục Gốc & Quản trị Kho mã** | `README.md`, `AGENTS.md`, `DESIGN.md`, `.editorconfig`, `.env.example`, `.gitignore` | Hoàn thành |
| **Đặc tả Nguồn Nguyên văn** | `docs/source/business-specification.md` (trích xuất từ `Dac_ta_nghiep_vu_Smart_Gym.docx`) | Hoàn thành |
| **Hồ sơ Quyết định Kiến trúc (ADR)** | `docs/decisions/ADR-001`..`ADR-005` (Công nghệ, Frontend-First, Hợp đồng MSW, Backend NestJS, Dịch vụ AI Python) | Hoàn thành |
| **Tài liệu Kỹ thuật & Nghiệp vụ Cốt lõi** | `docs/00-project-overview.md` đến `docs/28-skills-and-tools.md`, `docs/README.md`, `docs/CHANGELOG.md` | Hoàn thành |
| **Sơ đồ Kiến trúc & Luồng Mermaid** | `docs/diagrams/*.mmd` (10 sơ đồ: `system-context`, `architecture`, `use-case`, `erd`, `booking-state`, `booking-flow`, `optimization-flow`, `rescheduling-flow`, `face-enrollment-flow`, `attendance-flow`) | Hoàn thành |
| **Hợp đồng API Chuẩn** | `contracts/openapi.yaml` (OpenAPI `3.0.3`, 4.722 dòng) + `contracts/README.md` | Hoàn thành |
| **Hệ sinh thái Skill** | 7 skill ngoài đã xác minh và khóa phiên bản trong `skills-lock.json` + 6 skill nội bộ `gym-*` tại `.agents/skills/` | Hoàn thành |
| **Backlog & Các Cột mốc (Milestone)** | `tasks/BACKLOG.md`, `tasks/CURRENT_TASK.md` (`T-0101`), `tasks/TASK_TEMPLATE.md`, `tasks/milestones/M00`..`M11`, `tasks/completed/README.md` | Hoàn thành |
| **Prompt Thực thi Từng Giai đoạn** | `prompts/phase-01-frontend-foundation.md` đến `prompts/phase-09-backend-integration.md` | Hoàn thành |

---

## 3. Tóm tắt Hệ sinh thái Skill Đã Cài đặt

- **Skill Ngoài (7 Skill Đã Cài đặt & Xác minh):** `design-md`, `frontend-design`, `ponytail`, `vercel-composition-patterns`, `vercel-react-best-practices`, `web-design-guidelines`, `webapp-testing` (khóa phiên bản tại [`skills-lock.json`](../skills-lock.json); chi tiết kiểm tra bảo mật tại [`docs/28-skills-and-tools.md`](28-skills-and-tools.md)).
- **Skill Nội bộ Dự án (6 Skill Đã Tạo):** `gym-business-validator`, `gym-scheduling`, `gym-attendance`, `gym-frontend-builder`, `gym-api-contract`, `gym-quality-gate`.

---

## 4. Các Quyết định Mở & Điểm Chặn Trước Backend (`OD-01`..`OD-12`)

Không có mục nào dưới đây chặn **Phases 1–8** (các giá trị mặc định tạm thời cho chế độ mock đã được ghi rõ trong [`docs/25-open-decisions.md`](25-open-decisions.md)), nhưng cả 12 mục đều cần phê duyệt chính thức về nghiệp vụ/pháp lý trước khi đưa vào quy tắc vận hành ở **Phase 9–10**:

- `OD-01`: Mô hình Buổi PT (Credit) & Gói tập (`OPEN`)
- `OD-02`: Khung phạt Hủy lịch & Quy tắc Miễn trừ (`OPEN`)
- `OD-03`: Chính sách Xác nhận Hai bên & Thời hạn Giữ chỗ (Hold TTL) (`OPEN`)
- `OD-04`: Giới hạn Khối lượng Công việc & Thời gian Nghỉ của PT (`OPEN`)
- `OD-05`: Trọng số Ràng buộc Mềm & Điểm Phù hợp (Matching Score) (`OPEN`)
- `OD-06`: Quy mô Vận hành Mục tiêu & Lộ trình Triển khai Đa chi nhánh (`OPEN`)
- `OD-07`: Giới hạn Tần suất Đổi lịch & Trọng số Chi phí Xáo trộn (`OPEN`)
- `OD-08`: Hiệu chỉnh Ngưỡng Sinh trắc học & Rà soát Tuân thủ Pháp lý Việt Nam — Nghị định 13/2023/NĐ-CP (`OPEN`)
- `OD-09`: Khung giờ Check-in Buổi tập & Chính sách Đi trễ/Vắng mặt (`OPEN`)
- `OD-10`: Sĩ số Tối thiểu Lớp Nhóm & Chính sách Tự động Hủy lớp (`OPEN`)
- `OD-11`: Trọng số Ưu tiên Danh sách Chờ & Giới hạn Lời mời Đồng thời (`OPEN`)
- `OD-12`: Hành vi Kiosk Ngoại tuyến & Chính sách Hàng đợi Cục bộ khi Mất mạng (`OPEN`)
