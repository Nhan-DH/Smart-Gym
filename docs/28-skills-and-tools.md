# 28 — Danh mục Skill Đã Xác minh & Công cụ Ngoài

Tài liệu này ghi nhận môi trường kỹ thuật đang hoạt động, toàn bộ các skill ngoài đã xác minh (kèm đúng commit SHA từ `skills-lock.json` và kết quả kiểm tra bảo mật), toàn bộ skill nội bộ của dự án và các công cụ MCP/ngoài được khuyến nghị theo từng giai đoạn.

> **Thứ tự Ưu tiên Thẩm quyền (`AGENTS.md`):** Các skill ngoài chỉ cung cấp hướng dẫn thực hành tốt chung. Chúng **tuyệt đối không được** ghi đè quy tắc nghiệp vụ của dự án (`OBJ`, `MEM`, `PT`, `ADM`, `SYS`, `HC-01..20`, `SC-01..08`), quy tắc bảo mật/quyền riêng tư (`docs/18-security-privacy.md`) hoặc `AGENTS.md`.

---

## 1. Môi trường Lập trình Đang Hoạt động Được Phát hiện

| Thuộc tính Môi trường | Giá trị Đã Xác minh |
| --- | --- |
| **Tác tử Lập trình / IDE Đang Dùng** | `Antigravity` |
| **Hệ điều hành** | Windows (PowerShell 5.1) |
| **Node.js** | `v24.15.0` |
| **npm** | `12.2.3` |
| **Python** | `3.13.7` |
| **Ghi chú Truyền tải Git** | Git trên Windows cấu hình `http.sslBackend=openssl` để hỗ trợ chứng chỉ CA của proxy nội bộ khi cài đặt skill |
| **Đường dẫn Phát hiện Skill** | `.agents/skills/<skill-name>/SKILL.md` |
| **Tệp Khóa Phiên bản Skill** | `skills-lock.json` (Lược đồ `v2`) |

---

## 2. Các Skill Ngoài Đã Cài đặt (7 Skill Đã Xác minh)

Mọi skill ngoài dưới đây đều được cài đặt qua Skills CLI nhắm tới `antigravity`, đã xác minh tồn tại trên ổ đĩa trong `.agents/skills/` và khóa phiên bản trong `skills-lock.json`:

| Tên Skill | Kho Mã Nguồn | Lệnh Cài đặt Chính xác | Vị trí Cài đặt | Commit SHA Chính xác (`skills-lock.json`) | Trạng thái | Đầu việc / Giai đoạn Áp dụng | Phụ thuộc |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `design-md` | `google-labs-code/stitch-skills` | `npx skills add google-labs-code/stitch-skills --skill design-md -a antigravity -y` | `.agents/skills/design-md` | `953d8f86cb1d19517afc93350e376b56778ee73e` | Đã cài & Xác minh | Duy trì/kiểm toán token ngữ nghĩa `DESIGN.md` (Ph 0–8) | Không |
| `frontend-design` | `anthropics/skills` | `npx skills add anthropics/skills --skill frontend-design -a antigravity -y` | `.agents/skills/frontend-design` | `c82f95bc9d46711013adb11f692bcd915f559ce0` | Đã cài & Xác minh | Bố cục chỉn chu, bảng điều khiển, Trung tâm Tối ưu hóa, giao diện Kiosk (Ph 1–7) | Không |
| `ponytail` | `DietrichGebert/ponytail` | `npx skills add DietrichGebert/ponytail --skill ponytail -a antigravity -y` | `.agents/skills/ponytail` | `5cc61361772831d090f2f4c37129580d3be692ff` | Đã cài & Xác minh | Tối giản thực dụng, tránh thiết kế thừa/phình mã ở mọi tác vụ lập trình & rà soát (Ph 1–11) | Không |
| `vercel-composition-patterns` | `vercel-labs/agent-skills` | `npx skills add vercel-labs/agent-skills --skill vercel-composition-patterns -a antigravity -y` | `.agents/skills/vercel-composition-patterns` | `18e8440f8e9eebe072fe1617bf19af957e942a97` | Đã cài & Xác minh | Thiết kế API component React lắp ghép linh hoạt, biểu mẫu/bảng/hộp thoại dùng chung (Ph 1–7) | React 18+/19 |
| `vercel-react-best-practices` | `vercel-labs/agent-skills` | `npx skills add vercel-labs/agent-skills --skill vercel-react-best-practices -a antigravity -y` | `.agents/skills/vercel-react-best-practices` | `18e8440f8e9eebe072fe1617bf19af957e942a97` | Đã cài & Xác minh | Hiệu năng render React, tránh waterfall gọi mạng, giữ gói bundle gọn nhẹ (Ph 1–8) | React + Vite |
| `web-design-guidelines` | `vercel-labs/agent-skills` | `npx skills add vercel-labs/agent-skills --skill web-design-guidelines -a antigravity -y` | `.agents/skills/web-design-guidelines` | `18e8440f8e9eebe072fe1617bf19af957e942a97` | Đã cài & Xác minh | Khả năng tiếp cận UI, ngữ nghĩa HTML, kiểm toán WCAG 2.2 AA & UX (Ph 2–8) | Không |
| `webapp-testing` | `anthropics/skills` | `npx skills add anthropics/skills --skill webapp-testing -a antigravity -y` | `.agents/skills/webapp-testing` | `c82f95bc9d46711013adb11f692bcd915f559ce0` | Đã cài & Xác minh (Có Quy tắc Dùng An toàn) | Kiểm thử Playwright E2E và xác minh trên trình duyệt (Ph 8–9) | Playwright + Python (trợ giúp tùy chọn) |

### 2.1 Kiểm tra Bảo mật & Quy tắc Sử dụng An toàn cho Skill Ngoài

Cả 7 skill ngoài đều đã trải qua quét tự động (Socket / Snyk) và kiểm tra mã nguồn thủ công trước khi chấp nhận:

1. **`webapp-testing` (`scripts/with_server.py`):**
   - **Phát hiện:** Công cụ quét tự động cảnh báo lệnh `subprocess.Popen(..., shell=True)` trong `scripts/with_server.py`, dùng để chạy lệnh khởi động máy chủ dev cục bộ truyền qua cờ CLI.
   - **Kết quả Kiểm toán Thủ công:** Xác nhận **không rò rỉ dữ liệu ra mạng, không truy cập thông tin xác thực/bí mật, không có mã ẩn/làm rối**. Tệp trợ giúp chỉ khởi chạy lệnh máy chủ dev do người dùng chỉ định và chờ cổng cục bộ mở.
   - **Quy tắc Sử dụng An toàn Bắt buộc:** Không bao giờ truyền đầu vào không tin cậy hoặc động vào `with_server.py`; ưu tiên cấu hình `webServer` gốc của Playwright trong `playwright.config.ts` ở Phases 8–9 thay vì chạy wrapper có `shell=True`.
2. **`design-md`:**
   - **Phát hiện:** Snyk ghi nhận cảnh báo mức trung bình liên quan tới phạm vi văn bản hướng dẫn rộng trong mẫu prompt.
   - **Kết quả Kiểm toán Thủ công:** Xác nhận **chỉ gồm hướng dẫn Markdown thuần** (không có script thực thi, không truy cập bí mật hay mạng). An toàn để duy trì `DESIGN.md` dưới thứ tự ưu tiên của `AGENTS.md`.
3. **5 Skill Còn lại (`frontend-design`, `ponytail`, `vercel-composition-patterns`, `vercel-react-best-practices`, `web-design-guidelines`):**
   - Hướng dẫn Markdown thuần sạch sẽ; không có mã thực thi, không có kết nối mạng ngoài.

---

## 3. Các Skill Nội bộ Dự án (6 Skill Chuyên biệt Nghiệp vụ)

Được biên soạn riêng cho **Smart Gym Management System** tại `.agents/skills/` nhằm thực thi các bất biến nghiệp vụ và ngăn trôi lệch kiến trúc:

| Skill Nội bộ | Vị trí | Mục đích Chính | Quy tắc Kích hoạt |
| --- | --- | --- | --- |
| `gym-business-validator` | `.agents/skills/gym-business-validator/SKILL.md` | Thực thi `OBJ`, `MEM`, `PT`, `ADM`, `SYS`, `BR-M-01..10`, `BR-T-01..10`, toàn bộ 10 miền trạng thái, phân quyền RBAC/mức đối tượng và Quyết định Mở `OD-01..12` | Mọi đầu việc chạm tới quy tắc nghiệp vụ, phân quyền, máy trạng thái hoặc truy vết |
| `gym-scheduling` | `.agents/skills/gym-scheduling/SKILL.md` | Thực thi `HC-01..20`, `SC-01..08`, Điểm Phù hợp, khoảng nửa mở `[start, end)` (`Asia/Ho_Chi_Minh`), `solverJobStatus` vs `solverResultStatus` (`UNKNOWN != INFEASIBLE`), danh sách chờ và đổi lịch động | Mọi đầu việc chạm tới lịch biểu, đặt lịch, xếp lịch tự động, Trung tâm Tối ưu hóa, xung đột hoặc CP-SAT |
| `gym-attendance` | `.agents/skills/gym-attendance/SKILL.md` | Thực thi vòng đời đồng thuận sinh trắc học (`NOT_GRANTED`/`GRANTED`/`WITHDRAWN`), tách biệt 4 tầng điểm danh, giải phóng track camera `getUserMedia`, cấm lưu sinh trắc học ở client và dự phòng QR/thủ công (`TC-24`) | Mọi đầu việc chạm tới đăng ký khuôn mặt, kiosk, lịch sử điểm danh, khiếu nại hoặc chính sách sinh trắc học |
| `gym-frontend-builder` | `.agents/skills/gym-frontend-builder/SKILL.md` | Thực thi kiến trúc theo tính năng React + Vite + TS strict, TanStack Query, RHF + Zod, token `DESIGN.md`, đa ngôn ngữ `vi-VN` và mô phỏng MSW chuẩn (`VITE_ENABLE_MSW`) | Mọi đầu việc khởi tạo hoặc xây dựng tính năng Frontend ở Phases 1–8 |
| `gym-api-contract` | `.agents/skills/gym-api-contract/SKILL.md` | Thực thi `contracts/openapi.yaml` làm nguồn sự thật duy nhất, cấu trúc bao lỗi chuẩn RFC-7807, header idempotency và tương thích NestJS ở Phase 9 | Mọi đầu việc chỉnh sửa lược đồ API, client sinh tự động, handler MSW hoặc controller NestJS |
| `gym-quality-gate` | `.agents/skills/gym-quality-gate/SKILL.md` | Kiểm tra Định nghĩa Hoàn thành (`docs/22-definition-of-done.md`), xác minh `FE-01..16`, `TC-01..40`, khả năng tiếp cận WCAG 2.2 AA và công bố trung thực chế độ mô phỏng | Bước kiểm chứng trước khi hoàn tất mọi PR hoặc cột mốc giai đoạn |

---

## 4. Các Công cụ MCP & Ngoài Khuyến nghị (Tùy chọn / Theo Giai đoạn)

Không cần máy chủ MCP hay khóa API trả phí nào cho Phase 0 hoặc Phase 1. Các công cụ dưới đây là **bổ trợ khuyến nghị** ở từng giai đoạn tương ứng (không commit tệp cấu hình MCP cục bộ giả định vào kho mã):

| Công cụ / MCP | Trạng thái | Mục đích | Giai đoạn Hữu ích Nhất |
| --- | --- | --- | --- |
| **Playwright MCP** | Khuyến nghị / Không bắt buộc ở Phase 0 | Kiểm tra trình duyệt tương tác, rà soát luồng hiển thị và gỡ lỗi selector E2E | Phases 2–9 |
| **Context7 MCP** | Khuyến nghị / Không bắt buộc ở Phase 0 | Tra cứu tài liệu chính thức mới nhất của React Router, TanStack Query, FullCalendar, shadcn/ui, Prisma, NestJS, OR-Tools | Phases 1, 4, 9, 10 |
| **shadcn MCP** | Khuyến nghị / Không bắt buộc ở Phase 0 | Tìm kiếm và cài đặt gọn gàng các thành phần gốc shadcn/ui đã xác minh | Phases 1–3 |
| **Chrome DevTools MCP** | Khuyến nghị / Không bắt buộc ở Phase 0 | Phân tích waterfall mạng, lỗi console/MSW, dịch chuyển bố cục (layout shift) và khả năng tiếp cận DOM trực tiếp | Phases 4–8 |
| **Google Stitch MCP** | Tùy chọn / Không bắt buộc ở Phase 0 | Gợi ý wireframe/bố cục giao diện đồng bộ với `DESIGN.md` (yêu cầu tài khoản ngoài; không bao giờ bắt buộc) | Phases 2–5 (tùy chọn) |
