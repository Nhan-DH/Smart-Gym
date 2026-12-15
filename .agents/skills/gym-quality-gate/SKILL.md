---
name: gym-quality-gate
description: Thực thi các cổng kiểm chứng chất lượng trước khi hoàn thành gồm lint, format, typecheck strict, unit/component/E2E test, khả năng tiếp cận WCAG 2.2 AA, vệ sinh bảo mật và báo cáo trạng thái trung thực cho Smart Gym.
---

# Gym Quality Gate

## Điều kiện kích hoạt

Kích hoạt kỹ năng này trước khi đánh dấu **bất kỳ** tác vụ hoặc cột mốc nào là `DONE` — xuyên suốt bước rà soát tài liệu Giai đoạn 0, các cổng chất lượng frontend Giai đoạn 1–8, kiểm chứng NestJS Giai đoạn 9, và kiểm chứng Python/ML Giai đoạn 10–11.

---

## Tài liệu bắt buộc

- [`AGENTS.md`](../../../AGENTS.md) (Mục 10 — Quy trình Kiểm thử & Định nghĩa Hoàn thành)
- [`docs/19-testing-strategy.md`](../../../docs/19-testing-strategy.md)
- [`docs/21-acceptance-criteria.md`](../../../docs/21-acceptance-criteria.md)
- [`docs/22-definition-of-done.md`](../../../docs/22-definition-of-done.md)
- [`docs/23-project-status.md`](../../../docs/23-project-status.md)
- [`tasks/CURRENT_TASK.md`](../../../tasks/CURRENT_TASK.md)

---

## Quy trình làm việc

1. **Xác minh Tiêu chí Nghiệm thu & Truy vết:** Đối chiếu từng mục `AC-x` trong `tasks/CURRENT_TASK.md` với thay đổi mã nguồn/tài liệu thực tế và các mã yêu cầu liên kết (`TC-01..40`, `NFR-01..13`).
2. **Thực thi Đầy đủ Kiểm tra Tự động Bắt buộc (Chạy thực tế & Kiểm tra Đầu ra):**
   - Frontend (Giai đoạn 1–8+):
     ```bash
     npm run lint
     npm run format:check
     npm run typecheck
     npm run test
     npm run test:e2e
     npm run build
     ```
   - Backend (Giai đoạn 9+): `npm --prefix apps/api run lint`, `typecheck`, `test`, `test:e2e`, `build`, cùng bộ kiểm thử đồng thời trên PostgreSQL.
   - Python AI (Giai đoạn 10–11): `pytest` trên `services/scheduling-solver`, `services/face-recognition`, và `services/ml-forecasting`.
3. **Kiểm toán Khả năng Tiếp cận & Responsive:** Xác nhận 0 lỗi `critical`/`serious` từ `axe-core`, điều hướng bàn phím hoàn chỉnh, hiển thị dấu tiếng Việt rõ nét, và bố cục chuẩn trên `1440px`/`1024px`/`390px`.
4. **Kiểm toán Bảo mật, Quyền riêng tư & Ranh giới Mô phỏng:** Xác nhận 0 secrets, 0 ảnh thô/embedding trong bộ nhớ trình duyệt/log/fixture, cơ chế giải phóng `MediaStreamTrack.stop()` hoạt động đúng, và công bố rõ ranh giới giữa mô phỏng MSW với backend/AI thật.
5. **Cập nhật Theo dõi Dự án Trung thực:** Cập nhật `tasks/BACKLOG.md`, tệp cột mốc tương ứng, `tasks/CURRENT_TASK.md`, `tasks/completed/`, `docs/23-project-status.md`, và `docs/CHANGELOG.md`.

---

## Quy tắc & Bất biến Nghiệp vụ

- **Quy tắc Kiểm chứng Trung thực:** Tuyệt đối không báo cáo một lệnh, bản build hay bộ test là đạt trừ khi đã thực sự chạy lệnh đó trong phiên làm việc hiện tại và đầu ra xác nhận mã thoát `0`.
- **Trung thực giữa Mô phỏng và Production:** Luôn phân tách rạch ròi kết quả kiểm chứng mô phỏng frontend bằng MSW (Giai đoạn 1–8) với bằng chứng đồng thời trên PostgreSQL (Giai đoạn 9) và benchmark thực nghiệm CP-SAT / ArcFace (Giai đoạn 10).
- **Chính sách Không Hồi quy (Zero Regression Policy):** Toàn bộ các bài kiểm thử hiện có phải giữ nguyên vẹn và xanh; tuyệt đối không làm yếu câu khẳng định (assertion) để che giấu lỗi.

---

## Hành vi bị cấm

- Tuyệt đối không bỏ qua (`skip`), xóa hoặc làm yếu các bài test thất bại chỉ để ép CI xanh.
- Tuyệt đối không tắt quy tắc ESLint, TypeScript `strict: true`, hoặc kiểm tra `axe-core` để dập cảnh báo.
- Tuyệt đối không tuyên bố kiểm thử frontend Giai đoạn 8 chứng minh được ràng buộc loại trừ trong cơ sở dữ liệu hay độ chính xác FAR/FRR sinh trắc học.
- Tuyệt đối không để `tasks/CURRENT_TASK.md` hoặc `docs/23-project-status.md` bị lệch đồng bộ sau khi hoàn tất tác vụ.

---

## Kịch bản Kiểm thử Liên quan

- **Đặc tả gốc:** `TC-01`..`TC-40` ánh xạ đúng tầng kiểm chứng tương ứng (`Frontend Simulation`, `NestJS + PostgreSQL`, `Python CP-SAT/Vision/ML`), `NFR-01`..`NFR-13`.
- **Kiểm định Frontend:** `FE-QA-01` (cả 6 npm script đều vượt qua), `FE-QA-02` (0 lỗi `axe-core` mức critical/serious), `FE-QA-03` (bản build production `VITE_ENABLE_MSW=false` sạch), `FE-QA-04` (0 lỗi console & 0 khóa sinh trắc học trong bộ nhớ trình duyệt).

---

## Danh sách Kiểm tra Hoàn thành

- [ ] Mọi tiêu chí nghiệm thu trong `tasks/CURRENT_TASK.md` đã được xác minh trên hiện thực thực tế.
- [ ] Tất cả các lệnh lint, format, typecheck, unit/integration, E2E, a11y và build áp dụng đều đã chạy thực tế và vượt qua.
- [ ] Đã kiểm chứng bảo mật, quyền riêng tư sinh trắc học và ranh giới chế độ mô phỏng MSW.
- [ ] Đã cập nhật `tasks/BACKLOG.md`, tệp cột mốc, `tasks/CURRENT_TASK.md`, `docs/23-project-status.md` và `docs/CHANGELOG.md`.
- [ ] Mọi giới hạn còn tồn đọng, ranh giới mock hoặc phụ thuộc vào `OD-01..12` đều được báo cáo tường minh.
