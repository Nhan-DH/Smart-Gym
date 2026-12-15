# 27 — Quy trình Phát triển Hằng ngày & Cộng tác AI

Quy trình này quy định cách kỹ sư và tác tử lập trình AI thực thi đầu việc một cách nhất quán từ **Phase 1** đến **Phase 11**, bảo đảm không trôi lệch hợp đồng API, tuân thủ chặt các cổng chất lượng và chuyển đổi mượt mà từ dữ liệu giả lập MSW sang Backend thẩm quyền NestJS.

---

## 1. Chu trình Thực thi Đầu việc Chuẩn (8 Bước)

### Bước 1: Chọn Đầu việc Đang Hoạt động
1. Mở `tasks/CURRENT_TASK.md` để xác nhận chính xác Mã đầu việc (ví dụ `T-0101`), phạm vi thực hiện, giới hạn ngoài phạm vi và tiêu chí nghiệm thu.
2. Kiểm tra `docs/23-project-status.md` để xác nhận các đầu việc tiên quyết và trạng thái giai đoạn hiện tại.

### Bước 2: Chỉ Nạp Tài liệu & Skill Phù hợp Đầu việc
- Tuân thủ ma trận đọc tài liệu ở `AGENTS.md` Mục 4 (**không** nạp toàn bộ 28 tài liệu vào ngữ cảnh khi chỉ làm một tính năng hẹp).
- Chỉ kích hoạt các skill nội bộ (`.agents/skills/gym-*`) và skill ngoài (`ponytail`, `vercel-react-best-practices`, `web-design-guidelines`, v.v.) tương ứng theo `AGENTS.md` Mục 6 và `docs/28-skills-and-tools.md`.

### Bước 3: Kiểm tra Hợp đồng Trước (`contracts/openapi.yaml`)
- Trước khi xây dựng tính năng UI hoặc handler MSW, rà soát các endpoint và lược đồ đích trong `contracts/openapi.yaml` và `docs/09-api-contract.md`.
- Nếu thực sự cần điều chỉnh lược đồ:
  1. Cập nhật `contracts/openapi.yaml` **trước tiên** (tuyệt đối không tự tạo cấu trúc mock ngoài hợp đồng).
  2. Sinh lại các kiểu API TypeScript.
  3. Cập nhật `docs/09-api-contract.md` và ghi chú thay đổi vào `docs/CHANGELOG.md`.

### Bước 4: Triển khai Tính năng Theo hướng MSW-First (Phases 1–8)
1. Thêm/cập nhật handler MSW tất định và bộ dữ liệu tổng hợp (`src/mocks/`) khớp với `contracts/openapi.yaml` — bao phủ đầy đủ luồng chuẩn, lỗi kiểm tra `422`, xung đột `409`, không đủ quyền `403` và lỗi mạng/hết thời gian chờ.
2. Xây dựng module dịch vụ API định kiểu, lược đồ biểu mẫu Zod, hook TanStack Query và component UI dùng token từ `DESIGN.md` kèm nội dung hiển thị `vi-VN`.
3. Xử lý tường minh khung tải (loading skeleton), trạng thái rỗng, thử lại khi lỗi, chống gửi trùng, điều hướng bàn phím và biểu ngữ chế độ mô phỏng ở các màn hình liên quan (`FE-01`..`FE-16`).

### Bước 5: Viết & Chạy Kiểm thử Tự động
- Viết kiểm thử đơn vị cho hàm tiện ích/lược đồ thuần (`Vitest`), kiểm thử component/tích hợp với MSW (`React Testing Library`) và kiểm thử Playwright + `axe-core` E2E (từ Phase 8+).
- Chạy **toàn bộ** các cổng chất lượng cục bộ (có sẵn từ Phase 1):
  ```bash
  npm run lint
  npm run format:check
  npm run typecheck
  npm run test
  npm run test:e2e   # Từ Phase 8+
  npm run build
  ```
- Tuyệt đối không tuyên bố lệnh đã đạt nếu chưa thực sự chạy và kiểm tra mã thoát (exit code) cùng kết quả đầu ra.

### Bước 6: Tự Rà soát theo DoD
- Đối chiếu toàn bộ mục tương ứng trong `docs/22-definition-of-done.md` (tách biệt miền trạng thái, bảo vệ quyền truy cập, giải phóng luồng camera, không lưu bí mật/sinh trắc học vào bộ nhớ trình duyệt/log, responsive và WCAG 2.2 AA).

### Bước 7: Cập nhật Tài liệu Theo dõi Dự án
- Đánh dấu hoàn thành đầu việc trong `tasks/BACKLOG.md` (và lưu ghi chú hoàn tất cột mốc vào `tasks/completed/` khi xong một milestone).
- Chuyển `tasks/CURRENT_TASK.md` sang đầu việc sẵn sàng tiếp theo theo thứ tự phụ thuộc.
- Cập nhật `docs/23-project-status.md` và bổ sung các mục thay đổi đáng chú ý vào `docs/CHANGELOG.md`.

### Bước 8: Pull Request & Báo cáo Hoàn thành
- Báo cáo đầy đủ: danh sách tệp đã thay đổi, các mã yêu cầu truy vết (`MEM-*`, `HC-*`, `TC-*`), danh sách lệnh kiểm tra đã chạy kèm kết quả thực tế, giới hạn hiện tại/ranh giới chế độ mock và bất kỳ Quyết định Mở (`OD-xx`) mới phát sinh.

---

## 2. Danh sách Bàn giao Phase 8 → Phase 9 (`VITE_ENABLE_MSW=false`)

Việc chuyển Frontend đã hoàn thiện từ mô phỏng MSW (Phases 1–8) sang **Backend Thẩm quyền NestJS** chạy thật (Phase 9) phải là một thao tác chuyển đổi cấu hình gọn nhẹ — không phải viết lại giao diện ([ADR-002](decisions/ADR-002-frontend-first.md), [ADR-003](decisions/ADR-003-mock-api.md)):

1. **Chốt các Quyết định Mở:** Giải quyết `OD-01`..`OD-12` trong `docs/25-open-decisions.md` và đưa chính sách đã phê duyệt vào cấu hình/migration NestJS.
2. **Xác minh Tương thích OpenAPI:** Đối chiếu tài liệu Swagger của NestJS với `contracts/openapi.yaml` (đường dẫn, mã trạng thái HTTP, bao phân trang, mã lỗi và toàn bộ 10 enum trạng thái).
3. **Chuyển Cấu hình Môi trường:**
   - Đặt `VITE_ENABLE_MSW=false`
   - Trỏ `VITE_API_BASE_URL` về máy chủ NestJS đang chạy (ví dụ `http://localhost:3000/api/v1`)
4. **Xác minh Xác thực & Cookie:** Kiểm tra luồng JWT access token thật + cookie refresh `HttpOnly`, cấu hình CORS credentials và phân quyền mức đối tượng trả `403` (`TC-30`).
5. **Chạy lại Toàn bộ Bộ E2E trên NestJS + PostgreSQL Thật:** Chạy Playwright E2E (`npm run test:e2e`) và bộ kiểm thử đồng thời NestJS (`TC-01`, `TC-14`, `TC-15`, `TC-17`, `TC-31`, `TC-32`, `TC-38`, `TC-39`) mà không có bất kỳ sự chặn gọi nào từ MSW.
6. **Gỡ Nhãn Mô phỏng trên Các Module Đã Chạy Thật:** Nhãn chế độ mô phỏng tự động ẩn khi `VITE_ENABLE_MSW=false`; các endpoint stub tối ưu hóa/sinh trắc học trong Phase 9 vẫn giữ nhãn phân biệt rõ ràng cho đến khi Phase 10 kết nối dịch vụ Python thật.
