# Mẫu Đặc Tả Tác Vụ (Task Template) — Hệ Thống Quản Lý Smart Gym

Sử dụng mẫu này khi đưa bất kỳ hạng mục nào từ [`BACKLOG.md`](BACKLOG.md) vào [`CURRENT_TASK.md`](CURRENT_TASK.md) hoặc khi lưu trữ tác vụ đã hoàn thành trong [`completed/`](completed/README.md).

---

```markdown
# T-XXXX — <Tiêu đề tác vụ ngắn gọn, mở đầu bằng động từ mệnh lệnh>

- **Task ID:** `T-XXXX`
- **Giai đoạn / Cột mốc (Phase / Milestone):** `Phase N — <Tên giai đoạn>` ([`M0N-<slug>.md`](milestones/M0N-<slug>.md))
- **Trạng thái (Status):** `NOT_STARTED | IN_PROGRESS | BLOCKED | DONE`
- **Vai trò phụ trách (Owner Role):** `<Vai trò kỹ thuật chính>`
- **Phụ thuộc (Dependencies):** `T-YYYY`, `T-ZZZZ` (hoặc `Không có`)
- **Quyết định mở tham chiếu (Open Decisions Referenced):** `OD-xx` (hoặc `Không có — tuân thủ đặc tả Phase 0 đã chốt`)

---

## 1. Mục tiêu

Nêu rõ kết quả kỹ thuật và nghiệp vụ cụ thể mà tác vụ này bàn giao trong 2–4 câu súc tích. Tham chiếu chính xác các mã yêu cầu (`OBJ-xx`, `MEM-xx`, `PT-xx`, `ADM-xx`, `SYS-xx`, `BR-M-xx`, `BR-T-xx`, `HC-xx`, `SC-xx`, `NFR-xx`) khi áp dụng.

---

## 2. Tài liệu bắt buộc (Đọc trước khi lập trình)

Chỉ nạp đúng phần tài liệu liên quan đến tác vụ theo [`AGENTS.md`](../AGENTS.md):

- [`AGENTS.md`](../AGENTS.md)
- [`docs/23-project-status.md`](../docs/23-project-status.md)
- `<Bổ sung 2–6 tài liệu cụ thể cho tác vụ, ví dụ: contracts/openapi.yaml, DESIGN.md, docs/03-business-rules.md>`

---

## 3. Kỹ năng áp dụng (Applicable Skills)

Chỉ chọn các kỹ năng thực sự cần thiết cho tác vụ này (xem [`docs/28-skills-and-tools.md`](../docs/28-skills-and-tools.md)):

- **Kỹ năng tùy chỉnh của dự án (Custom Project Skills):** `<ví dụ: gym-frontend-builder, gym-api-contract>`
- **Kỹ năng bên ngoài (External Skills):** `<ví dụ: ponytail, vercel-react-best-practices>`

---

## 4. Phạm vi triển khai (Scope)

Liệt kê các hạng mục bàn giao rõ ràng và có thể kiểm chứng:

1. `<Hạng mục 1 — module/tệp/component/endpoint/handler cụ thể>`
2. `<Hạng mục 2 — kiểm tra quy tắc nghiệp vụ / cưỡng chế chuyển đổi trạng thái>`
3. `<Hạng mục 3 — MSW handler hoặc NestJS service / đồng bộ schema>`
4. `<Hạng mục 4 — kiểm thử tự động & độ phủ khả năng tiếp cận (accessibility)>`

---

## 5. Ngoài phạm vi (Out of Scope)

Nêu rõ những gì **không** được xây dựng hoặc tái cấu trúc trong tác vụ này để tránh phình phạm vi:

- `<Hạng mục ngoài phạm vi 1>`
- `<Hạng mục ngoài phạm vi 2>`
- Không tự ý tái cấu trúc các module tính năng không liên quan hoặc sửa đổi `contracts/openapi.yaml` khi chưa qua rà soát hợp đồng API.

---

## 6. Tiêu chí nghiệm thu (Ánh xạ tới Mã Yêu Cầu)

Mỗi tiêu chí phải có tính nhị phân (đạt/không đạt) và truy vết được:

- [ ] **AC-1 (`<Req ID>`):** `<Hành vi quan sát được, ràng buộc hoặc bất biến cụ thể>`
- [ ] **AC-2 (`<Req ID>`):** `<Hành vi quan sát được, trạng thái lỗi hoặc kiểm tra phân quyền cụ thể>`
- [ ] **AC-3 (`NFR-12` / WCAG 2.2 AA):** `<Điều hướng bàn phím, hiển thị dấu tiếng Việt rõ nét, bố cục responsive>`
- [ ] **AC-4 (`ADR-003`):** `<Tương thích chuẩn hợp đồng OpenAPI; hiển thị nhãn mô phỏng nếu chạy qua MSW>`

---

## 7. Yêu cầu kiểm thử

Chỉ rõ các bài kiểm thử tự động bắt buộc và mã ca kiểm thử ánh xạ (`TC-01..40`, `FE-xx`):

- **Kiểm thử đơn vị / Logic miền nghiệp vụ (Vitest):** `<Các hàm kiểm tra hợp lệ, chuyển đổi trạng thái, logic khoảng thời gian [start, end)>`
- **Kiểm thử Component / Tích hợp (Vitest + RTL + MSW):** `<Luồng thành công, xung đột 409, lỗi hợp lệ 422, cấm truy cập 403, các trạng thái rỗng/đang tải/lỗi>`
- **Kiểm thử E2E / Khả năng tiếp cận (Playwright + axe-core):** `<Luồng người dùng trọng yếu, điều hướng bàn phím, 0 lỗi a11y mức critical/serious>`
- **Ca kiểm thử ánh xạ:** `TC-xx`, `TC-yy`, `FE-zz`

---

## 8. Lệnh kiểm chứng

Chạy thực tế và kiểm tra kết quả đầu ra trước khi đánh dấu `DONE` (tuyệt đối không xác nhận đã chạy nếu chưa thực thi):

```bash
npm run lint
npm run format:check
npm run typecheck
npm run test
npm run test:e2e
npm run build
```

*(Điều chỉnh lệnh cho Phase 9 NestJS `npm run test:e2e` / Prisma migrations hoặc Phase 10 Python `pytest` khi áp dụng.)*

---

## 9. Ghi chú hoàn thành & bàn giao

- **Kết quả đã kiểm chứng:** `<Dán tóm tắt ngắn gọn kết quả đạt của từng lệnh kiểm chứng đã chạy>`
- **Tài liệu đã cập nhật:** `docs/23-project-status.md`, `tasks/BACKLOG.md`, `tasks/CURRENT_TASK.md`, `docs/CHANGELOG.md`
- **Giới hạn đã biết / Ranh giới mô phỏng:** `<Công bố rõ các ranh giới MSW/mô phỏng hoặc các mục OD-xx đang chờ chốt>`
```
