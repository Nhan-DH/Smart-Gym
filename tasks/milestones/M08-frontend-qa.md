# M08 — Phase 8: Đảm bảo Chất lượng, Khả năng Tiếp cận & Gia cố Frontend

- **Milestone ID:** `M08`
- **Giai đoạn (Phase):** `Phase 8 — Frontend QA`
- **Trạng thái (Status):** `NOT_STARTED`
- **Phụ thuộc vào (Depends On):** [`M07-analytics.md`](M07-analytics.md) (`NOT_STARTED`)
- **Prompt thực thi (Execution Prompt):** [`prompts/phase-08-quality-assurance.md`](../../prompts/phase-08-quality-assurance.md)

---

## 1. Mục tiêu

Gia cố toàn bộ ứng dụng frontend-first đạt chất lượng sẵn sàng phát hành production trước khi tích hợp backend: bao phủ kiểm thử E2E Playwright toàn diện trên mọi vai trò người dùng và tình huống biên, kiểm toán tự động WCAG 2.2 AA (`axe-core`) và bố cục responsive, xác minh ranh giới phân quyền, kiểm tra sức chịu tải với lỗi/xung đột/quá thời gian, và xác minh bản dựng production sạch khi `VITE_ENABLE_MSW=false`.

---

## 2. Tiêu chí đầu vào & đầu ra

- **Tiêu chí đầu vào (Entry Criteria):**
  - `M01`..`M07` đã hoàn thành; tất cả các route Hội viên, PT, Quản trị và Kiosk đã được triển khai và chạy thông suốt với MSW.
- **Tiêu chí đầu ra (Exit Criteria):**
  - [ ] Tất cả tác vụ `T-0801`..`T-0805` được đánh dấu `DONE`.
  - [ ] Toàn bộ bộ kiểm thử E2E Playwright chạy đạt ổn định, bao phủ Xác thực/RBAC, Đặt lịch thủ công, Giữ chỗ, Hủy lịch, Dời lịch nguyên tử, Danh sách chờ, Thăm dò CP-SAT (`OPTIMAL`/`FEASIBLE`/`INFEASIBLE`/`UNKNOWN`), Snapshot cũ, Buổi tập đã khóa, Chấp thuận/Rút lại sinh trắc học, Kiosk 1:1 + Dự phòng, Tách biệt điểm danh, và Khiếu nại.
  - [ ] 0 vi phạm khả năng tiếp cận `axe-core` mức `critical` hoặc `serious` trên tất cả route chính ở các khung nhìn desktop (`1440px`), tablet (`1024px`) và mobile (`390px`).
  - [ ] 0 nút chết, 0 liên kết hỏng, 0 lỗi console chưa được bắt, và 0 mã MSW kích hoạt khi `VITE_ENABLE_MSW=false`.
  - [ ] Ghi nhận tách bạch rõ ràng giữa các bài kiểm thử mô phỏng frontend đã xác minh ở Phase 8 với các bài kiểm thử giao dịch backend/độ chính xác AI chờ thực hiện ở Phases 9–10.

---

## 3. Danh sách tác vụ

| Task ID | Tiêu đề | Phụ thuộc | Trạng thái |
| --- | --- | --- | --- |
| `T-0801` | Xây dựng Bộ kiểm thử E2E Playwright — Xác thực, RBAC & Luồng nghiệp vụ cốt lõi | `T-0704` | `NOT_STARTED` |
| `T-0802` | Xây dựng Bộ kiểm thử E2E Playwright — Đặt lịch, Tối ưu hóa, Danh sách chờ & Dời lịch | `T-0801` | `NOT_STARTED` |
| `T-0803` | Xây dựng Bộ kiểm thử E2E Playwright — Sinh trắc học, Kiosk, Điểm danh & Khiếu nại | `T-0801` | `NOT_STARTED` |
| `T-0804` | Thực hiện Kiểm toán Khả năng tiếp cận WCAG 2.2 AA (`axe-core`) & Bố cục Responsive | `T-0801`..`T-0803` | `NOT_STARTED` |
| `T-0805` | Kiểm chứng bản dựng Production, Rà soát gói Bundle & Nghiệm thu Cổng Phase 8 | `T-0804` | `NOT_STARTED` |

---

## 4. Các mã yêu cầu được bao phủ

- **Ca kiểm thử xác minh được ở tầng Frontend:** `TC-01`..`TC-30` (tầng UI/mô phỏng hợp đồng), `TC-32`, `TC-33`, `TC-35`, `TC-38`, `TC-39`.
- **NFR & Quản trị:** `NFR-05` (cưỡng chế ở UI), `NFR-10`, `NFR-11`, `NFR-12`, `NFR-13`, [`docs/21-acceptance-criteria.md`](../../docs/21-acceptance-criteria.md), [`docs/22-definition-of-done.md`](../../docs/22-definition-of-done.md).

---

## 5. Rủi ro & Biện pháp giảm thiểu

| Rủi ro | Biện pháp giảm thiểu |
| --- | --- |
| Các bài kiểm thử E2E Playwright không ổn định do bộ hẹn giờ bất đồng bộ hoặc dùng chung trạng thái mock | Đặt lại kho dữ liệu trong bộ nhớ của MSW trước mỗi bài test thông qua test hook tất định và tránh gọi `waitForTimeout()` tùy tiện. |
| Nhầm lẫn giữa việc đạt mô phỏng ở Phase 8 với bằng chứng khóa đồng thời ở backend hoặc độ chính xác ArcFace | Dán nhãn nghiệm thu Phase 8 rõ ràng là **Hoàn tất Frontend + Mô phỏng Hợp đồng**; khóa DB backend và đối chuẩn AI thực nghiệm được triển khai trong `M09` và `M10`. |

---

## 6. Cổng kiểm chứng (Verification Gate)

```bash
npm run lint
npm run format:check
npm run typecheck
npm run test
npm run test:e2e
VITE_ENABLE_MSW=false npm run build
```
