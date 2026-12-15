---
name: gym-frontend-builder
description: Hướng dẫn phát triển tính năng React + Vite + TypeScript strict, sử dụng design token từ DESIGN.md, TanStack Query, React Hook Form + Zod, tích hợp MSW và hoàn thiện giao diện tiếng Việt đạt chuẩn WCAG 2.2 AA cho Smart Gym.
---

# Gym Frontend Builder

## Điều kiện kích hoạt

Kích hoạt kỹ năng này bất cứ khi nào tạo mới hoặc chỉnh sửa React component, trang, hook, biểu mẫu, định tuyến (routing), stylesheet, hoặc MSW mock handler trong suốt Giai đoạn 1–8 (và bước chuyển đổi frontend ở Giai đoạn 9).

---

## Tài liệu bắt buộc

- [`AGENTS.md`](../../../AGENTS.md)
- [`DESIGN.md`](../../../DESIGN.md) & [`docs/12-design-system.md`](../../../docs/12-design-system.md)
- [`docs/10-route-map.md`](../../../docs/10-route-map.md) & [`docs/13-component-spec.md`](../../../docs/13-component-spec.md)
- [`docs/14-state-management.md`](../../../docs/14-state-management.md) & [`docs/15-mock-data-spec.md`](../../../docs/15-mock-data-spec.md)
- [`docs/26-coding-conventions.md`](../../../docs/26-coding-conventions.md)

---

## Quy trình làm việc

1. **Tuân thủ Ranh giới theo Tính năng (Feature-Based Boundaries):** Tách biệt rạch ròi tầng hiển thị (`components/`), logic tính năng (`features/<domain>/`), API client định kiểu chặt (`lib/api/`), bộ kiểm định nghiệp vụ thuần (`lib/domain/`), và các handler MSW (`mocks/`).
2. **Áp dụng Thẩm quyền Thị giác từ `DESIGN.md`:** Sử dụng semantic CSS token (`--bg-nav: #0F172A`, `--bg-canvas: #F8FAFC`, `--color-primary: #059669`, `--color-accent: #84CC16`), biểu tượng Lucide React (`1.75px` stroke), phông `Inter` + `JetBrains Mono` (`tabular-nums`), và nhãn tiếng Việt (`vi-VN`) với `line-height >= 1.35` cho tiêu đề / `>= 1.5` cho nội dung.
3. **Kết nối Server State đúng chuẩn:** Chỉ truy xuất dữ liệu qua OpenAPI client định kiểu chặt + TanStack Query; tuyệt đối không hardcode dữ liệu nghiệp vụ mẫu trong React component. Chỉ dùng Zustand cho trạng thái UI xuyên suốt tối thiểu khi thực sự cần thiết.
4. **Xây dựng Biểu mẫu & Trạng thái Bền bỉ:** Sử dụng React Hook Form + Zod khớp với OpenAPI schema; hiển thị gọn gàng `fieldErrors` chuẩn và `ErrorBanner` cấp trên; triển khai đầy đủ trạng thái loading, empty, error, xung đột (`409`), và cấm truy cập (`403`).
5. **Giữ vệ sinh Bundle & Hiệu năng:** Tải lười các route nặng (FullCalendar, Recharts, trình hướng dẫn camera Kiosk) bằng `React.lazy` và tránh truyền props nhiều tầng gây thác nước tải dữ liệu.

---

## Quy tắc & Bất biến Nghiệp vụ

- **Tuyến đường chuẩn (Canonical Routes):** Tuân thủ tuyệt đối `/login`, `/register`, `/unauthorized`, `/member/*`, `/trainer/*`, `/admin/*`, và `/kiosk` (`docs/10-route-map.md`).
- **Nhãn Trạng thái Dễ tiếp cận:** Luôn kết hợp **màu sắc + biểu tượng Lucide + văn bản tiếng Việt** trên tất cả 10 enum trạng thái nghiệp vụ (WCAG 1.4.1).
- **Công bố Chế độ Mô phỏng:** Hiển thị `SimulationModeBanner` mỗi khi `VITE_ENABLE_MSW === 'true'`, và loại bỏ sạch phần khởi chạy MSW khi `VITE_ENABLE_MSW === 'false'`.
- **Các Anti-Pattern bị cấm (`DESIGN.md`):** Không dùng dải màu gradient tím/chàm kiểu AI đại trà, không lồng thẻ trong thẻ quá dày gây rối, không dùng emoji làm icon UI, không vẽ biểu đồ trang trí vô nghĩa, không để nút bấm chết.

---

## Hành vi bị cấm

- Tuyệt đối không làm yếu TypeScript `strict: true` hoặc sử dụng `any`, `@ts-ignore`, `@ts-expect-error`, hay tắt cảnh báo lint.
- Tuyệt đối không hardcode mã màu hex bên trong JSX/TSX của tính năng hoặc nhúng thuật toán lập lịch/sinh trắc học vào React component.
- Tuyệt đối không hardcode fixture nghiệp vụ trực tiếp trong component thay vì đi qua API client / MSW.
- Tuyệt đối không bàn giao liên kết chết, nút bấm vô tác dụng, hoặc tự ý refactor ngoài phạm vi tác vụ đang thực hiện.

---

## Kịch bản Kiểm thử Liên quan

- **Đặc tả gốc:** `NFR-12` (giao diện web responsive), `NFR-13` (kiến trúc mô-đun hóa), `TC-30` (bảo vệ RBAC ở tầng UI/route).
- **Kiểm định Frontend:** `FE-UI-01` (các trạng thái loading/empty/error/409), `FE-UI-02` (điều hướng bàn phím & bẫy tiêu điểm WCAG 2.2 AA), `FE-UI-03` (tương thích desktop/tablet/mobile), `FE-UI-04` (bản build production với `VITE_ENABLE_MSW=false`).

---

## Danh sách Kiểm tra Hoàn thành

- [ ] TypeScript `strict` vượt qua (`npm run typecheck`) với 0 `any` và 0 lệnh bỏ qua lỗi.
- [ ] Toàn bộ giao diện dùng semantic token từ `DESIGN.md`, biểu tượng Lucide và nội dung tiếng Việt sắc nét (`vi-VN`).
- [ ] Luồng dữ liệu đi qua OpenAPI client định kiểu chặt + TanStack Query (không hardcode fixture trong component).
- [ ] Đã xác minh bố cục responsive (`1440px` / `1024px` / `390px`) và chuẩn tiếp cận WCAG 2.2 AA.
- [ ] Các thư viện nặng (FullCalendar, Recharts) đã được tách gói theo route và không còn điều khiển chết.
