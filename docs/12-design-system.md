# 12 — Cầu nối Kỹ thuật Hệ thống Thiết kế (Design System Engineering Bridge)

**Đặc tả Thị giác Chính thức:** [DESIGN.md](../DESIGN.md) *(nguồn chân lý duy nhất cho toàn bộ mã màu hex, thang kiểu chữ, thang khoảng cách, hình học, độ nổi, điểm gãy responsive và quy tắc bề mặt tối Kiosk — cố ý KHÔNG lặp lại tại đây)*  
**Hợp đồng Thành phần:** [13-component-spec.md](13-component-spec.md)

---

## 1. Mục đích Tài liệu

Trong khi [DESIGN.md](../DESIGN.md) định nghĩa nhận diện thị giác, bảng màu ngữ nghĩa, thang kiểu chữ và tiêu chuẩn bề mặt miền nghiệp vụ, tài liệu này quy định **cách kỹ sư ở Giai đoạn 1–8 ánh xạ các token đó vào Tailwind CSS, CSS custom properties, shadcn/ui, phông chữ tiếng Việt, bộ biểu tượng Lucide và các bài kiểm tra khả năng tiếp cận (accessibility) tự động**.

---

## 2. CSS Custom Properties & Kết nối Token vào Tailwind CSS

Ở Giai đoạn 1 (`src/styles/tokens.css` được import trước các directive Tailwind trong `src/index.css`), khai báo mọi token từ [DESIGN.md](../DESIGN.md) dưới dạng biến CSS tùy chỉnh trong `:root` (mặc định Nền Sáng Cổng Thông tin + Thanh bên Tối) và `[data-theme="kiosk"]` / `[data-theme="dark"]` (khung nền tối cho Kiosk):

```css
/* Bản đồ ánh xạ kiến trúc — mã hex chính thức nằm trong DESIGN.md */
:root {
  --bg-nav: #0F172A;
  --bg-nav-hover: #1E293B;
  --bg-canvas: #F8FAFC;
  --bg-surface: #FFFFFF;
  --bg-surface-muted: #F1F5F9;
  --border-default: #E2E8F0;
  --border-strong: #CBD5E1;
  --text-primary: #0F172A;
  --text-secondary: #475569;
  --text-muted: #64748B;
  --color-primary: #059669;
  --color-primary-hover: #047857;
  --color-primary-subtle: #ECFDF5;
  --color-accent: #84CC16;

  /* Token trạng thái ngữ nghĩa (foreground / fill / border) */
  --status-success-fg: #047857;
  --status-success-bg: #ECFDF5;
  --status-success-border: #A7F3D0;
  --status-info-fg: #1D4ED8;
  --status-info-bg: #EFF6FF;
  --status-info-border: #BFDBFE;
  --status-warning-fg: #B45309;
  --status-warning-bg: #FFFBEB;
  --status-warning-border: #FDE68A;
  --status-danger-fg: #B91C1C;
  --status-danger-bg: #FEF2F2;
  --status-danger-border: #FECACA;
  --status-locked-fg: #334155;
  --status-locked-bg: #F1F5F9;
  --status-locked-border: #CBD5E1;
}
```

### Quy tắc Mở rộng Lớp Tiện ích Ngữ nghĩa của Tailwind

- Ánh xạ các tên lớp ngữ nghĩa trong Tailwind (`bg-nav`, `bg-canvas`, `bg-surface`, `bg-surface-muted`, `border-default`, `border-strong`, `text-ink`, `text-slate-body`, `text-muted`, `bg-brand`, `bg-brand-hover`, `text-accent-signal`) trực tiếp tới các biến CSS ở trên.
- **Quy tắc Kiểm soát bằng Lint:** Mã nguồn tính năng trong `src/features/**` **không bao giờ** được gán cứng mã màu hex tùy tiện (`bg-[#...]`, `text-[#...]`) hoặc các dải màu gradient tím/chàm kiểu AI đại trà. Mọi màu sắc phải dùng lớp ngữ nghĩa hoặc biến thể của shadcn/ui.
- **Kỷ luật về Độ nổi (Elevation):** Dùng `border border-default` (`--shadow-none`) cho các panel và bảng thông thường; chỉ sử dụng `--shadow-sm`/`md`/`lg` cho thanh tiêu đề cố định (sticky header), popover, ngăn kéo (drawer) và hộp thoại (modal) theo [DESIGN.md §4.3](../DESIGN.md).

---

## 3. Quy ước Chủ đề cho Thành phần shadcn/ui

1. **Các Primitives thuộc sở hữu dự án tại `src/shared/ui/`:** Cài đặt gọn gàng các thành phần cơ sở shadcn/ui vào `src/shared/ui/` và căn chỉnh trực tiếp các biến CSS (`--background`, `--foreground`, `--primary`, `--destructive`, `--border`, `--ring`, `--radius: 0.5rem`) theo token ngữ nghĩa của Smart Gym.
2. **Đảm bảo Độ tương phản Nút CTA Chính (`DESIGN.md §2.1 & §6.1`):** Nhãn nút màu trắng cỡ chuẩn sử dụng `--color-primary-hover` (`#047857`, tỷ lệ tương phản `5.48:1` trên nền `#FFFFFF`) làm nền cho nút chính tô đặc, nhằm đảm bảo đạt chuẩn WCAG AA `4.5:1` vô điều kiện với chữ `14px` nét thường/trung bình.
3. **Chuẩn hóa Vòng lấy nét (Focus Ring):** Cấu hình mọi thành phần tương tác shadcn/ui với `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2` trên bề mặt sáng và `focus-visible:ring-lime-400` trên thanh điều hướng tối / bề mặt Kiosk.
4. **Không Lồng Thẻ (No Nested Cards):** Bên trong panel hoặc drawer, phân tách các phần bằng `divide-y divide-default` hoặc tiêu đề chuyển sắc (`bg-surface-muted`) thay vì lồng các thẻ có viền vào nhau.

---

## 4. Kiểu chữ Tiếng Việt & Định dạng Số học

- **Tải Phông chữ:** Tải **`Inter`** (độ đậm `400`, `500`, `600`, `700`, bộ ký tự `latin` + `vietnamese`) và **`JetBrains Mono`** (độ đậm `400`, `500`, `600`) thông qua gói tự lưu trữ `@fontsource-variable/inter` + `@fontsource/jetbrains-mono` (ưu tiên để đảm bảo tính xác định khi offline/CI) hoặc Google Fonts với `font-display: swap`.
- **An toàn Dấu Tiếng Việt:** Bắt buộc chiều cao dòng tối thiểu `leading-[1.35]` cho tiêu đề và `leading-[1.5]` cho nội dung văn bản để các ký tự có dấu kép tiếng Việt (`ế`, `ệ`, `ữ`, `ộ`, `ử`) không bao giờ bị cắt xén bên trong dòng bảng, huy hiệu hoặc khối lịch.
- **Chữ số Thẳng hàng (Tabular Numerals):** Áp dụng `font-mono tabular-nums` cho toàn bộ bộ đếm KPI, khung giờ đặt lịch (`18:00–19:00`), đồng hồ đếm ngược giữ chỗ (`12:30`), thời gian chạy solver (`2.34s`), số dư lượt PT, tỷ lệ sức chứa (`42/80`) và điểm tương đồng cosine (`0.84`).

---

## 5. Quy tắc Biểu tượng (Chỉ dùng Lucide React)

- **Thư viện Độc quyền:** Chỉ sử dụng **Lucide React** xuyên suốt tất cả cổng thông tin và màn hình Kiosk. Nghiêm cấm sử dụng emoji (`💪`, `🔥`, `✅`) trong nhãn giao diện hoặc huy hiệu trạng thái (`[DESIGN.md §1]`).
- **Quy ước Nét vẽ & Kích thước:**
  - Chuẩn `strokeWidth={1.75}` trên toàn ứng dụng.
  - Biểu tượng nội tuyến trong huy hiệu/bảng: `14px–16px` (`h-3.5 w-3.5` / `h-4 w-4`).
  - Biểu tượng điều hướng & nút chính: `18px` (`h-[18px] w-[18px]`).
  - Biểu tượng trạng thái rỗng / xác thực Kiosk: `24px–32px`.
- **Biểu tượng Trang trí so với Ngữ nghĩa:** Biểu tượng đi kèm văn bản hiển thị phải gắn `aria-hidden="true"`. Nút chỉ có biểu tượng **bắt buộc** có `aria-label` bằng tiếng Việt và tooltip có thể truy cập bằng bàn phím.

---

## 6. Danh mục Kiểm tra Khả năng Tiếp cận (WCAG 2.2 AA)

Mọi Pull Request tính năng (Giai đoạn 1–8) phải đáp ứng và vượt qua kiểm tra bằng `axe-core` (Vitest + Playwright):

- [ ] **Độ tương phản Màu sắc:** Văn bản thường `>= 4.5:1`, văn bản lớn và viền/chỉ báo lấy nét của thành phần tương tác `>= 3:1` trên cả bề mặt sáng lẫn bề mặt tối `#0F172A` của thanh điều hướng/Kiosk.
- [ ] **Mã hóa Trạng thái Không chỉ bằng Màu sắc (WCAG 1.4.1):** Mọi huy hiệu trạng thái (`StatusPill`) đều hiển thị **màu sắc + biểu tượng Lucide + nhãn tiếng Việt**.
- [ ] **Điều hướng Bàn phím:** Di chuyển đầy đủ bằng Tab/Shift+Tab; có liên kết bỏ qua điều hướng (`Bỏ qua tới nội dung chính`); phím `Escape` đóng drawer/dialog và trả tiêu điểm về phần tử kích hoạt; mọi thao tác kéo-thả chỉnh lịch đều có nút/biểu mẫu thay thế thao tác bằng bàn phím trong ngăn kéo chi tiết lịch đặt.
- [ ] **Ngữ nghĩa Biểu mẫu (Form Semantics):** Mọi ô nhập liệu có `<label htmlFor>` tường minh, lỗi Zod hiển thị nội tuyến liên kết qua `aria-describedby`, và gắn `aria-invalid="true"` khi dữ liệu không hợp lệ.
- [ ] **Vùng Thông báo Trực tiếp (Live Regions):** `aria-live="polite"` cho thông báo toast, chuyển đổi trạng thái polling của solver (`QUEUED` → `RUNNING` → `COMPLETED`) và các mốc đếm ngược; `aria-live="assertive"` cho cảnh báo từ chối vào cửa tại Kiosk (`DENIED`) và lỗi chống giả mạo (`LIVENESS_FAIL`).
- [ ] **Giảm Chuyển động (Reduced Motion):** Các hiệu ứng chuyển cảnh tôn trọng `@media (prefers-reduced-motion: reduce)` bằng cách tắt hiệu ứng biến đổi/nhấp nháy.
- [ ] **Minh bạch Chế độ Mô phỏng:** Khi `VITE_ENABLE_MSW=true`, `SimulationBanner` luôn hiển thị trên thanh tiêu đề để kết quả giả lập CP-SAT và nhận diện khuôn mặt không bao giờ bị nhầm lẫn với suy luận thực tế trên môi trường sản xuất.
