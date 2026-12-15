# M00 — Phase 0: Nền tảng Dự án

- **Milestone ID:** `M00`
- **Giai đoạn (Phase):** `Phase 0 — Project Foundation`
- **Trạng thái (Status):** `DONE`
- **Ngày hoàn thành:** `2026-12-13`
- **Cột mốc tiếp theo:** [`M01-frontend-foundation.md`](M01-frontend-foundation.md)

---

## 1. Mục tiêu

Thiết lập nền tảng kỹ thuật đầy đủ, rõ ràng và sẵn sàng cho AI đối với **Hệ thống Quản lý Smart Gym** trước khi viết mã nguồn ứng dụng: bảo toàn nguyên văn đặc tả nghiệp vụ gốc gồm 26 chương, chốt các quyết định kiến trúc cốt lõi (`ADR-001`..`ADR-005`), đóng băng hợp đồng OpenAPI chuẩn (`contracts/openapi.yaml`) và hệ thống thiết kế trực quan (`DESIGN.md`), đặc tả đầy đủ 10 vòng đời trạng thái miền nghiệp vụ cùng 12 quyết định mở (`OD-01..12`), đồng thời chuẩn bị kế hoạch tác vụ khả thi, prompt theo giai đoạn và các kỹ năng tùy chỉnh của dự án.

---

## 2. Tiêu chí đầu vào & đầu ra

- **Tiêu chí đầu vào (Entry Criteria):**
  - Tài liệu đặc tả gốc `Dac_ta_nghiep_vu_Smart_Gym.docx` sẵn có tại thư mục gốc workspace.
  - Các chỉ đạo kiến trúc của chủ dự án đã được xác nhận (Frontend-First cho Phases 1–8, Backend thẩm quyền NestJS ở Phase 9, Dịch vụ Python AI/Tối ưu hóa phi trạng thái ở Phases 10–11, giao diện mặc định tiếng Việt, múi giờ `Asia/Ho_Chi_Minh`).
- **Tiêu chí đầu ra (Exit Criteria — Đã đạt toàn bộ):**
  - [x] Mọi mã yêu cầu gốc (`OBJ-01..10`, `MEM-01..21`, `PT-01..17`, `ADM-01..21`, `SYS-01..19`, `BR-M-01..10`, `BR-T-01..10`, `HC-01..20`, `SC-01..08`, `NFR-01..13`, `TC-01..40`) đều được bảo toàn và truy vết đầy đủ.
  - [x] `AGENTS.md`, `README.md`, `DESIGN.md`, `contracts/openapi.yaml`, `docs/00`..`28`, 5 ADR và 10 sơ đồ Mermaid đã được biên soạn hoàn chỉnh không còn phần giữ chỗ dang dở.
  - [x] Danh sách tác vụ tổng thể (`tasks/BACKLOG.md`), 12 cột mốc (`M00`..`M11`), 9 prompt thực thi theo giai đoạn (`prompts/phase-01..09.md`), và 6 Agent Skills tùy chỉnh đã được tạo lập.
  - [x] `tasks/CURRENT_TASK.md` đã được dàn sẵn tại `T-0101` (`READY`).

---

## 3. Danh sách tác vụ

| Task ID | Tiêu đề | Trạng thái |
| --- | --- | --- |
| `T-0001` | Trích xuất đặc tả nghiệp vụ nguồn & thiết lập quản trị gốc | `DONE` |
| `T-0002` | Biên soạn các ADR & tài liệu hệ thống/miền nghiệp vụ (`docs/00`..`08`) | `DONE` |
| `T-0003` | Biên soạn hợp đồng OpenAPI chuẩn & đặc tả frontend/UI (`docs/09`..`15`, `DESIGN.md`) | `DONE` |
| `T-0004` | Biên soạn tài liệu AI/sinh trắc học, bảo mật, QA & quản trị (`docs/16`..`28`) | `DONE` |
| `T-0005` | Vẽ 10 sơ đồ kiến trúc, ERD & luồng nghiệp vụ bằng Mermaid | `DONE` |
| `T-0006` | Tạo backlog tác vụ, các cột mốc, 9 prompt theo giai đoạn & 6 kỹ năng tùy chỉnh | `DONE` |

---

## 4. Các mã yêu cầu được bao phủ

- **Đường cơ sở truy vết toàn diện:** `OBJ-01..10`, `MEM-01..21`, `PT-01..17`, `ADM-01..21`, `SYS-01..19`, `BR-M-01..10`, `BR-T-01..10`, `HC-01..20`, `SC-01..08`, `NFR-01..13`, `TC-01..40`.
- **Các quyết định mở đã ghi nhận:** `OD-01`..`OD-12` trong [`docs/25-open-decisions.md`](../../docs/25-open-decisions.md).

---

## 5. Rủi ro & Biện pháp giảm thiểu

| Rủi ro | Biện pháp giảm thiểu đã áp dụng trong M00 |
| --- | --- |
| Xung đột FastAPI vs. NestJS với Chương XXII của tài liệu gốc | Đã giải quyết rõ ràng qua [`ADR-004`](../../docs/decisions/ADR-004-nestjs-backend.md) và [`ADR-005`](../../docs/decisions/ADR-005-python-ai-services.md). |
| Giả định ngầm về các chính sách phòng tập chưa chốt | Cô lập thành 12 hạng mục được theo dõi (`OD-01..12`) trong [`docs/25-open-decisions.md`](../../docs/25-open-decisions.md). |
| Lệch pha giữa mock frontend và API NestJS tương lai | Khóa chặt một hợp đồng chuẩn duy nhất `contracts/openapi.yaml` qua [`ADR-003`](../../docs/decisions/ADR-003-mock-api.md). |

---

## 6. Cổng kiểm chứng (Verification Gate)

- Đã xác minh mọi liên kết Markdown nội bộ đều trỏ tới các tệp tồn tại thực tế trong kho mã nguồn.
- Đã xác minh YAML frontmatter và các mục bắt buộc trên cả 6 kỹ năng tùy chỉnh trong `.agents/skills/gym-*`.
- Đã xác minh `tasks/BACKLOG.md` chỉ đánh dấu các tác vụ `M00` là `DONE` và toàn bộ tác vụ `M01`..`M11` là `NOT_STARTED`.
