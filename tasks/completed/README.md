# Kho Lưu Trữ Tác Vụ Đã Hoàn Thành — Hệ Thống Quản Lý Smart Gym

Thư mục này bảo toàn các hồ sơ hoàn thành bất biến cho những tác vụ đã hoàn tất và được chuyển ra khỏi [`../CURRENT_TASK.md`](../CURRENT_TASK.md).

---

## Quy ước lưu trữ

1. Khi một tác vụ trong [`../CURRENT_TASK.md`](../CURRENT_TASK.md) thỏa mãn mọi kiểm tra trong [`../../docs/22-definition-of-done.md`](../../docs/22-definition-of-done.md), sao chép bản ghi tác vụ đã hoàn thành vào `tasks/completed/T-XXXX.md` (hoặc `MXX-summary.md` cho bản tổng hợp cấp cột mốc).
2. Trong mỗi hồ sơ lưu trữ bắt buộc phải có:
   - Chính xác Task ID, Milestone, ngày hoàn thành và các mã yêu cầu đã đáp ứng.
   - Kết quả đầu ra thực tế của các lệnh kiểm chứng đã chạy (`lint`, `format:check`, `typecheck`, `test`, `test:e2e`, `build`, hoặc các kiểm tra tài liệu/hợp đồng ở Phase 0).
   - Công bố rõ ràng các ranh giới mô phỏng (mock), giới hạn đã biết và mọi quyết định mở `OD-xx` được tham chiếu.
3. Cập nhật ngay lập tức [`../BACKLOG.md`](../BACKLOG.md), tệp cột mốc tương ứng trong [`../milestones/`](../milestones/M00-project-foundation.md), [`../../docs/23-project-status.md`](../../docs/23-project-status.md), và [`../../docs/CHANGELOG.md`](../../docs/CHANGELOG.md).
4. Tuyệt đối không xóa hoặc sửa ngược hồ sơ hoàn thành lịch sử—chỉ bổ sung phụ lục (addendum) nếu các giai đoạn sau thay thế một giả định trước đó.

---

## Nhật ký Cột mốc đã hoàn thành

### `M00 / Phase 0 — Project Foundation` — `DONE`

- **Ngày hoàn thành:** `2026-12-13`
- **Các tác vụ đã hoàn thành:** `T-0001`, `T-0002`, `T-0003`, `T-0004`, `T-0005`, `T-0006`
- **Hồ sơ cột mốc:** [`../milestones/M00-project-foundation.md`](../milestones/M00-project-foundation.md)
- **Tóm tắt sản phẩm đã bàn giao:**
  - Bộ quy tắc quản trị & hiến chương kỹ thuật gốc: [`AGENTS.md`](../../AGENTS.md), [`README.md`](../../README.md), [`DESIGN.md`](../../DESIGN.md), `.editorconfig`, `.env.example`, `.gitignore`.
  - Đặc tả nguồn trích xuất nguyên văn: [`docs/source/business-specification.md`](../../docs/source/business-specification.md) bảo toàn đầy đủ tất cả mã yêu cầu gốc (`OBJ-01..10`, `MEM-01..21`, `PT-01..17`, `ADM-01..21`, `SYS-01..19`, `BR-M-01..10`, `BR-T-01..10`, `HC-01..20`, `SC-01..08`, `NFR-01..13`, `TC-01..40`).
  - Năm bản ghi Quyết định Kiến trúc (ADR) đã phê duyệt: `ADR-001` (Ngăn xếp công nghệ), `ADR-002` (Frontend-First), `ADR-003` (OpenAPI chuẩn + MSW), `ADR-004` (NestJS Modular Monolith thay thế FastAPI), `ADR-005` (Các dịch vụ Python AI/Tối ưu hóa phi trạng thái).
  - Trọn bộ đặc tả Phase 0 (`docs/00`..`28`, `docs/CHANGELOG.md`, `docs/README.md`), 10 sơ đồ Mermaid (`docs/diagrams/*.mmd`), và hợp đồng REST API chuẩn (`contracts/openapi.yaml`).
  - Danh sách tác vụ tổng thể (`tasks/BACKLOG.md`), 12 kế hoạch cột mốc (`tasks/milestones/M00`..`M11`), 9 prompt thực thi theo giai đoạn (`prompts/phase-01`..`09.md`), và 6 Agent Skills tùy chỉnh của dự án (`.agents/skills/gym-*`).
- **Tác vụ khả thi tiếp theo:** `T-0101` đã được dàn sẵn trong [`../CURRENT_TASK.md`](../CURRENT_TASK.md).
