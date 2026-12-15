# 22 — Định nghĩa Hoàn thành (Definition of Done — DoD)

Một đầu việc, tính năng hoặc giai đoạn trong **Smart Gym Management System** **CHƯA được coi là Hoàn thành** cho đến khi mọi mục kiểm tra áp dụng dưới đây được kiểm chứng khách quan và ghi nhận đầy đủ. Hoàn thành một phần hoặc nhận định cảm tính ("chắc sẽ qua") **không** đáp ứng DoD.

---

## 1. DoD Chung (Áp dụng cho MỌI Đầu việc ở Tất cả Các Giai đoạn)

- [ ] **Đạt Phạm vi & Tiêu chí Nghiệm thu:** Mọi yêu cầu và mã `AC-xx` liệt kê trong `tasks/CURRENT_TASK.md` đều được thỏa mãn, không tự ý phát sinh phạm vi ngoài yêu cầu.
- [ ] **Bảo toàn Quy tắc Nghiệp vụ:** Không một mã yêu cầu gốc nào (`OBJ`, `MEM`, `PT`, `ADM`, `SYS`, `BR-M`, `BR-T`, `HC`, `SC`, `NFR`, `TC`) bị âm thầm thay đổi, làm yếu hoặc bỏ sót.
- [ ] **Tách biệt Miền Trạng thái:** Các trường trạng thái tuân thủ nghiêm 10 miền độc lập (`accountStatus`, `membershipStatus`, `bookingStatus`, `solverJobStatus`, `solverResultStatus`, `gymAttendanceStatus`, `sessionAttendanceStatus`, `recognitionStatus`, `livenessStatus`, `consentStatus`).
- [ ] **Tôn trọng Quyết định Mở:** Tuyệt đối không tự ý bịa chính sách còn bỏ ngỏ; mọi điểm chưa chốt phải tham chiếu mã `OD-01`..`OD-12` hiện có trong `docs/25-open-decisions.md` (hoặc bổ sung mục mới có người phụ trách và trạng thái `OPEN`).
- [ ] **Không Bí mật / Không Dữ liệu Sinh trắc học Thật:** Không commit lên Git hoặc ghi vào log bất kỳ bí mật `.env`, PII hội viên thật, ảnh khuôn mặt thật hay vector embedding thô nào.
- [ ] **Đồng bộ Tài liệu:** `docs/23-project-status.md`, `tasks/CURRENT_TASK.md` và `docs/CHANGELOG.md` được cập nhật chính xác theo phần việc đã hoàn thành.
- [ ] **Công bố Trung thực:** Các giới hạn hiện tại, ranh giới chế độ mô phỏng (mock) và các mục kiểm tra thuộc giai đoạn sau chưa chạy đều được nêu rõ trong báo cáo hoàn thành.

---

## 2. Phase 0 — DoD Nền tảng & Tài liệu Dự án

- [ ] Toàn bộ tệp tài liệu theo kế hoạch (`docs/00`..`28`, `docs/README.md`, `docs/CHANGELOG.md`, `docs/decisions/ADR-001..005.md`, `docs/diagrams/*.mmd`, `contracts/openapi.yaml`, `DESIGN.md`, `AGENTS.md`, `tasks/*`, `prompts/*`) đều tồn tại với nội dung chuyên sâu theo dự án và **không còn chỗ giữ chỗ chưa hoàn thiện**.
- [ ] Mọi liên kết tương đối Markdown nội bộ đều trỏ tới tệp có thật trong kho mã.
- [ ] `contracts/openapi.yaml` hợp lệ theo chuẩn OpenAPI YAML và bao phủ đầy đủ các miền tài nguyên cốt lõi, cấu trúc bao lỗi chuẩn và enum trạng thái.
- [ ] Toàn bộ 20 Ràng buộc Cứng (`HC-01..20`), 8 Ràng buộc Mềm (`SC-01..08`), 13 Yêu cầu Phi chức năng (`NFR-01..13`) và 40 Ca kiểm thử (`TC-01..40`) đều truy vết được trong `docs/24-traceability-matrix.md`.
- [ ] Mọi skill đã cài đặt được xác minh có thật trên ổ đĩa (`.agents/skills/`) và ghi nhận trong `docs/28-skills-and-tools.md` kèm đúng commit SHA từ `skills-lock.json` và kết quả rà soát bảo mật.

---

## 3. Phases 1–8 — DoD Tính năng Frontend-First

- [ ] **Tuân thủ Hợp đồng OpenAPI:** Tính năng gọi các endpoint đã định kiểu trong `contracts/openapi.yaml` và các handler MSW trả đúng cấu trúc lược đồ chuẩn (không tạo endpoint riêng chỉ dành cho mock, theo [ADR-003](decisions/ADR-003-mock-api.md)).
- [ ] **TypeScript Nghiêm ngặt & Lint Sạch:** Không có lỗi TypeScript mới (`strict: true`, không dùng `any`, không dùng `@ts-ignore` / `@ts-expect-error`) và không vi phạm ESLint/Prettier:
  - `npm run lint` đạt
  - `npm run format:check` đạt
  - `npm run typecheck` đạt
  - `npm run build` biên dịch sạch
- [ ] **Kiểm thử Tự động Đã Chạy & Đạt:**
  - Viết và **trực tiếp chạy** bộ kiểm thử đơn vị/thành phần bằng Vitest + RTL + MSW (`npm run test`) với kết quả xanh.
  - Viết và chạy kiểm thử Playwright E2E + `axe-core` (`npm run test:e2e`, từ Phase 8+).
- [ ] **Đầy đủ Trạng thái UX:** Đã triển khai khung tải (loading skeleton), trạng thái rỗng có ngữ nghĩa, lỗi kiểm tra đầu vào (`vi-VN`), trạng thái lỗi API/thử lại, khôi phục `409 Conflict` và chống gửi trùng (`FE-01`..`FE-04`).
- [ ] **Kỷ luật Hệ thống Thiết kế:** Sử dụng đúng token ngữ nghĩa của `DESIGN.md` và thành phần gốc shadcn/ui — không viết cứng mã màu hex tùy tiện, không để nút bấm hay liên kết chết.
- [ ] **Responsive & Khả năng Tiếp cận (WCAG 2.2 AA):** Đã kiểm chứng trên các ngưỡng màn hình `375px`, `768px`, `1280px`, `1440px`; điều hướng bàn phím & quản lý tiêu điểm (focus) hoạt động chuẩn; không có vi phạm `axe-core` mức nghiêm trọng/rất nghiêm trọng.
- [ ] **Rào chắn An toàn Sinh trắc học & AI Mô phỏng:**
  - Các màn hình camera kiểm tra `window.isSecureContext`, yêu cầu đồng thuận tường minh + thao tác bấm của người dùng, dừng vô điều kiện toàn bộ `MediaStreamTrack` khi đóng/unmount/chuyển trang, và có sẵn phương án dự phòng QR/thủ công (`TC-24`).
  - Các màn hình tối ưu hóa và sinh trắc học hiển thị rõ biểu ngữ chế độ mô phỏng khi `VITE_ENABLE_MSW=true` và không bao giờ khẳng định đang chạy CP-SAT/ArcFace thật.

---

## 4. Phase 9 — DoD Backend Thẩm quyền NestJS

- [ ] **Thực thi Thẩm quyền Độc quyền:** NestJS độc quyền quản lý xác thực, phân quyền RBAC + mức đối tượng (`TC-30`), giao dịch ACID, sổ cái buổi PT, máy trạng thái đặt lịch/điểm danh và nhật ký kiểm toán ([ADR-004](decisions/ADR-004-nestjs-backend.md)).
- [ ] **Đảm bảo CSDL & Đồng thời:** Migration Prisma chạy sạch trên PostgreSQL trắng; ràng buộc loại trừ trùng giờ `EXCLUDE USING gist` hoạt động; các ca kiểm thử đặt trùng/suất cuối cùng (`TC-01`, `TC-14`), idempotency (`TC-15`, `TC-22`, `TC-32`), bản chụp dữ liệu cũ (`TC-17`) và hoàn tác giao dịch (`TC-31`) đạt trên PostgreSQL + Redis thật.
- [ ] **Xác minh Tương thích OpenAPI:** Tài liệu Swagger sinh từ NestJS khớp hoàn toàn với `contracts/openapi.yaml`; Frontend vượt qua bộ kiểm thử E2E khi `VITE_ENABLE_MSW=false`.
- [ ] **Xác minh Bảo mật & Kiểm toán:** Mật khẩu băm bằng Argon2id/bcrypt; refresh token đặt trong cookie `HttpOnly` an toàn; giới hạn tần suất (rate limiting) đã bật; vector sinh trắc học mã hóa khi lưu trữ; bảng `audit_logs` chỉ cho ghi thêm (append-only) và đã lọc sạch bí mật/embedding.

---

## 5. Phases 10–11 — DoD Các Dịch vụ AI, Tối ưu hóa & ML Python

- [ ] **Cô lập Phi trạng thái Nghiêm ngặt:** Các dịch vụ Python không có quyền ghi trực tiếp vào bất kỳ bảng giao dịch nào của NestJS ([ADR-005](decisions/ADR-005-python-ai-services.md)).
- [ ] **Kiểm chứng Bộ giải Xếp lịch (`services/scheduling-solver`):**
  - `pytest` xác minh `0` vi phạm ràng buộc cứng (`HC-01..20`, `NFR-05`) trên các bộ dữ liệu benchmark tổng hợp.
  - Xác minh đúng phân biệt `UNKNOWN` (hết thời gian) với `INFEASIBLE`, `MODEL_INVALID` và `FEASIBLE` (`0` buổi được xếp) (`TC-09`).
  - Xuất báo cáo benchmark thực tế so sánh CP-SAT và Greedy kèm thời gian chạy thực tế (`NFR-03` `<60s`, `NFR-04` `<10s`) — thay thế rõ ràng cho các số liệu minh họa ở Chương XX.
- [ ] **Kiểm chứng Dịch vụ Sinh trắc học (`services/face-recognition`):**
  - Kiểm thử bằng `pytest` các tình huống phát hiện khuôn mặt (`NO_FACE`, `MULTIPLE_FACES`), chất lượng ảnh, chống giả mạo liveness (`TC-20`), độ tương đồng cosine, khoảng cách biên top-2 (`TC-28`) và tương thích `modelVersion` (`TC-37`).
  - Có báo cáo hiệu chỉnh thực nghiệm ghi rõ `FAR`, `FRR`, `TAR`, `EER`, `APCER`, `BPCER` và độ trễ P95 (`NFR-02` `<2s`) qua nhiều điều kiện ánh sáng/góc mặt trước khi bật vận hành thật (`OD-08`).
- [ ] **An toàn Dự báo ML (`services/ml-forecasting`, Phase 11):**
  - Tách tập huấn luyện/kiểm định theo trục thời gian (không rò rỉ dữ liệu tương lai); xác minh cơ chế dự phòng khởi động lạnh (`TC-36`); đầu ra ML tuyệt đối không ghi đè ràng buộc cứng (`HC-08`, `TC-40`).
