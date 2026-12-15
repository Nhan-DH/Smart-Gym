# Hệ thống Thiết kế (Design System): Smart Gym Management System

**Vai trò tài liệu:** Đặc tả thiết kế thị giác và tương tác chính thức (được tham chiếu bởi `docs/12-design-system.md` và `docs/13-component-spec.md`).  
**Chuẩn hóa theo Design Skill:** Cấu trúc tuân theo định dạng hệ thống thiết kế ngữ nghĩa `design-md` đã cài đặt, tùy chỉnh cho nền tảng SaaS vận hành phòng gym (không dùng Stitch MCP trong Phase 0; toàn bộ design token được thiết kế trực tiếp từ yêu cầu nghiệp vụ).  
**Ngôn ngữ giao diện mặc định:** Tiếng Việt (`vi-VN`), sẵn sàng i18n.  
**Múi giờ mặc định:** `Asia/Ho_Chi_Minh` (`UTC+07:00`).

---

## 1. Chủ đề Thị giác & Không khí Giao diện

Smart Gym Management System mang phong thái của một **phòng điều hành thể thao chuẩn xác cao** — kết hợp sự sắc nét của phần mềm lập lịch SaaS hiện đại với những điểm nhấn thể thao tràn năng lượng nhưng tiết chế.

- **Sắc thái (Mood):** Tự tin, kỷ luật, năng động và đậm chất vận hành — không bao giờ màu mè, rườm rà hay rối mắt.
- **Mật độ thông tin (Density):** Mật độ vận hành cân bằng. Bảng điều khiển Quản trị/Điều hành và Trung tâm Điều khiển Tối ưu hóa sử dụng mật độ có cấu trúc, dễ quét mắt cho lịch dày đặc, bảng dữ liệu và chỉ số bộ giải; luồng đặt lịch Hội viên và Kiosk Điểm danh Camera dùng khoảng thoáng tập trung, độ tương phản cao giúp quyết định nhanh dưới ánh đèn phòng tập.
- **Triết lý Bề mặt (Surface Philosophy):** Thanh điều hướng kiến trúc màu xám đá than sâu làm trụ neo cho không gian làm việc, đóng khung các bề mặt nội dung màu trắng thạch cao mát mắt để lịch biểu, thẻ trạng thái và số liệu KPI nổi bật rõ nét với độ tương phản tự nhiên.
- **Các Phản mẫu (Anti-Patterns) Nghiêm cấm:**
  - Nền dải màu tím/chàm kiểu AI đại trà hoặc thẻ phát sáng neon.
  - Lạm dụng hiệu ứng kính mờ (glassmorphism) hay lớp phủ backdrop-blur đè lên bảng vận hành.
  - Lồng thẻ trong thẻ quá nhiều tầng (thay bằng đường kẻ mảnh và chuyển sắc nền nhẹ).
  - Tiêu đề hiển thị quá khổ đẩy lịch tập và nút hành động xuống dưới màn hình đầu tiên.
  - Hiệu ứng động trang trí, hiệu ứng nảy (bounce) hay pháo giấy (confetti).
  - Dùng emoji làm biểu tượng giao diện (luôn dùng biểu tượng **Lucide React** với độ dày nét thống nhất `1.75px`).
  - Chữ phụ xám trên nền xám thiếu tương phản hoặc biểu đồ trang trí chứa số liệu ảo.

---

## 2. Bảng màu & Vai trò Ngữ nghĩa

Mọi quy tắc tạo kiểu UI **bắt buộc** tham chiếu CSS custom property / token ngữ nghĩa Tailwind — tuyệt đối không ghi cứng mã hex tùy tiện bên trong các component tính năng.

### 2.1 Màu Thương hiệu, Điều hướng & Điểm nhấn

| Tên mô tả | Token | Hex | Vai trò Chức năng |
| --- | --- | --- | --- |
| **Xám Đá Đen Sâu (Deep Obsidian Slate)** | `--bg-nav` | `#0F172A` | Thanh điều hướng dọc chính bên trái và khung tối cho Kiosk |
| **Than Chì Di Chuột (Graphite Rail Hover)** | `--bg-nav-hover` | `#1E293B` | Mục điều hướng đang chọn/di chuột và thẻ nổi trong nền tối |
| **Xanh Ngọc Năng Động (Kinetic Emerald)** | `--color-primary` | `#059669` | Hành động tương tác chính (Xác nhận đặt lịch, Chạy tối ưu hóa, Lưu) — đạt WCAG AA với chữ trắng (`#FFFFFF` tỷ lệ `4.52:1` cho chữ đậm/lớn, hoặc kết hợp `#047857` cho chữ thường đạt `5.48:1`) |
| **Xanh Rừng Sâu (Deep Forest Emerald)** | `--color-primary-hover` | `#047857` | Trạng thái di chuột nút chính và nền cho chữ trắng cỡ tiêu chuẩn (độ tương phản `5.48:1`) |
| **Xanh Chanh Tín Hiệu (Electric Lime Signal)** | `--color-accent` | `#84CC16` | Điểm nhấn thể thao trên bề mặt điều hướng tối (nền `#0F172A`, độ tương phản `9.5:1`), thanh chỉ báo mục đang chọn bên trái và đèn báo trạng thái trực tuyến |
| **Xanh Bạc Hà Nhẹ (Soft Mint Wash)** | `--color-primary-subtle` | `#ECFDF5` | Lớp phủ màu nhẹ cho khung giờ lịch đang chọn, khung giờ ưu tiên và khung thông báo tích cực |

### 2.2 Bề mặt Trung tính & Màu Chữ

| Tên mô tả | Token | Hex | Vai trò Chức năng |
| --- | --- | --- | --- |
| **Nền Thạch Cao Mát (Cool Alabaster Canvas)** | `--bg-canvas` | `#F8FAFC` | Màu nền tổng thể chính của trang |
| **Bề mặt Trắng Tinh Khiết (Pure Chalk Surface)** | `--bg-surface` | `#FFFFFF` | Khung nội dung chính, bảng dữ liệu, lưới lịch biểu, hộp thoại modal và vùng biểu mẫu |
| **Bề mặt Sương Mờ (Mist Tonal Surface)** | `--bg-surface-muted` | `#F1F5F9` | Tiêu đề bảng, dải chỉ số phụ, khung chỉ đọc, tab chưa chọn |
| **Viền Đá Mảnh (Hairline Slate Border)** | `--border-default` | `#E2E8F0` | Đường viền cấu trúc cho thẻ, bảng, ô lịch và đường phân cách |
| **Viền Ô Nhập Rõ (Strong Input Border)** | `--border-strong` | `#CBD5E1` | Viền mặc định cho ô nhập liệu (đạt độ rõ ranh giới phi văn bản `3:1` khi đi kèm vòng tiêu điểm) |
| **Đen Mực Than (Ink Charcoal)** | `--text-primary` | `#0F172A` | Tiêu đề, giá trị dữ liệu chính, nội dung chính trong ô bảng (`17.4:1` trên `#FFFFFF`) |
| **Xám Thép (Steel Slate)** | `--text-secondary` | `#475569` | Nhãn trường, siêu dữ liệu, dấu thời gian, mô tả phụ (`7.5:1` trên `#FFFFFF`) |
| **Xám Chì Dịu (Muted Pewter)** | `--text-muted` | `#64748B` | Chữ gợi ý (placeholder), nhãn vô hiệu hóa, chú thích nhẹ (`4.7:1` trên `#FFFFFF`, đạt WCAG AA) |

### 2.3 Màu Trạng thái Ngữ nghĩa (Khớp theo Miền Nghiệp vụ)

Nhãn trạng thái (status badge) luôn kết hợp **màu sắc + biểu tượng + nhãn tiếng Việt** — không bao giờ chỉ dựa vào màu sắc (WCAG 1.4.1).

| Vai trò Ngữ nghĩa | Màu Chữ (Foreground) | Nền Nhẹ (Subtle Fill) | Viền (Border) | Các Trạng thái Miền Ánh xạ |
| --- | --- | --- | --- | --- |
| **Thành công / Hoạt động (Success / Active)** | `#047857` | `#ECFDF5` | `#A7F3D0` | `ACTIVE`, `CONFIRMED`, `COMPLETED`, `OPTIMAL`, `PRESENT`, `VERIFIED`, `LIVENESS_PASS` |
| **Thông tin / Đề xuất (Info / Proposed)** | `#1D4ED8` | `#EFF6FF` | `#BFDBFE` | `REQUESTED`, `PROPOSED`, `FEASIBLE`, `CHECKED_IN`, `IN_PROGRESS`, `QUEUED`, `RUNNING` |
| **Cảnh báo / Chú ý (Warning / Attention)** | `#B45309` | `#FFFBEB` | `#FDE68A` | `WAITLISTED`, `PENDING`, `FROZEN`, `LATE`, `RESCHEDULE_PENDING`, `UNKNOWN` (bộ giải quá giờ), `AMBIGUOUS` (xác thực khuôn mặt) |
| **Nguy hiểm / Vi phạm (Danger / Violation)** | `#B91C1C` | `#FEF2F2` | `#FECACA` | `EXPIRED`, `SUSPENDED`, `TERMINATED`, `CANCELLED`, `NO_SHOW`, `INFEASIBLE`, `MODEL_INVALID`, `MISMATCH`, `LIVENESS_FAIL`, `DENIED` |
| **Khóa / Trung tính (Locked / Neutral)** | `#334155` | `#F1F5F9` | `#CBD5E1` | Buổi tập `isLocked = true` (`HC-15`), phòng `MAINTENANCE`, bản ghi lưu trữ |

---

## 3. Quy tắc Kiểu chữ (Typography)

- **Phông chữ chính:** `Inter` hỗ trợ đầy đủ dấu tiếng Việt (`latin`, `vietnamese`), dự phòng `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`.
- **Phông chữ đơn cách / Dữ liệu số:** `JetBrains Mono` (dự phòng `ui-monospace, SFMono-Regular, monospace`) dành cho mã đặt lịch, thời gian chạy bộ giải (`2.34s`), mã yêu cầu/mã lý do (`HC-08`, `SLOT_CONFLICT`), cùng căn cột số `tabular-nums` trên mọi bảng, bộ đếm ngược và số KPI.
- **Quy tắc Hiển thị Dấu tiếng Việt:** Tuyệt đối không thu hẹp `line-height` xuống dưới `1.35` ở tiêu đề hoặc `1.5` ở văn bản nội dung để đảm bảo các dấu tiếng Việt xếp chồng (như `ế`, `ệ`, `ữ`, `ộ`) không bao giờ bị cắt mất đỉnh/chân.

| Token | Kích thước | Line Height | Độ đậm | Giãn chữ (Tracking) | Mục đích Sử dụng |
| --- | --- | --- | --- | --- | --- |
| `--text-page-title` | `24px` (`1.5rem`) | `1.35` | `600` (SemiBold) | `-0.02em` | Tiêu đề trang (`Trung tâm tối ưu lịch`) |
| `--text-section` | `18px` (`1.125rem`) | `1.4` | `600` (SemiBold) | `-0.01em` | Tiêu đề phân khu, tiêu đề drawer/hộp thoại |
| `--text-card-title` | `15px` (`0.9375rem`) | `1.45` | `600` (SemiBold) | `0` | Tiêu đề khung bảng điều khiển, tiêu đề khối lịch |
| `--text-kpi` | `28px` (`1.75rem`) | `1.2` | `700` (Bold) | `-0.02em` | Giá trị KPI vận hành (`tabular-nums`) |
| `--text-body` | `14px` (`0.875rem`) | `1.5` | `400` (Regular) | `0` | Văn bản giao diện mặc định, ô bảng, đoạn mô tả |
| `--text-label` | `13px` (`0.8125rem`) | `1.45` | `500` (Medium) | `0` | Nhãn biểu mẫu, tiêu đề cột bảng, mục điều hướng |
| `--text-caption` | `12px` (`0.75rem`) | `1.45` | `500` (Medium) | `0.01em` | Nhãn trạng thái, dấu thời gian, chữ hướng dẫn/lỗi |

---

## 4. Khoảng cách, Hình học & Độ nổi

### 4.1 Thang Khoảng cách (đơn vị cơ sở `4px`)

- `4px` (`space-1`): Khoảng cách sát giữa biểu tượng và chữ cùng dòng, khoảng đệm badge gọn.
- `8px` (`space-2`): Khoảng cách giữa nhãn và ô nhập liệu, khoảng cách nhóm nút bấm.
- `12px` (`space-3`): Khoảng đệm ô bảng mật độ cao, khoảng đệm trong khối sự kiện lịch.
- `16px` (`space-4`): Khoảng đệm thẻ tiêu chuẩn trên di động, rãnh lưới (grid gutter).
- `20px` (`space-5`): Khoảng đệm khung nội dung trên máy tính, nhịp dọc các trường biểu mẫu.
- `24px` (`space-6`): Phân tách khu vực chính trên trang, khoảng đệm ngoài màn hình máy tính.
- `32px` (`space-8`): Khoảng tách tập trung ở màn hình đăng nhập/kiosk.

### 4.2 Hình học & Bo góc

- **Nút bấm & Ô nhập liệu:** Bo góc tinh gọn sắc nét (`8px` / `rounded-lg`) truyền tải cảm giác chính xác thay vì mềm mại kiểu ứng dụng giải trí.
- **Khung bảng điều khiển, Bảng dữ liệu & Modal:** Khung chứa kiến trúc bo nhẹ (`12px` / `rounded-xl`) với viền mảnh `1px solid #E2E8F0`.
- **Nhãn Trạng thái & Thẻ Lọc (Filter Chips):** Dạng viên thuốc (`9999px` / `rounded-full`) để phân biệt tức thì với các nút hành động hình chữ nhật.
- **Khối Sự kiện trên Lịch:** Bo góc gọn (`6px` / `rounded-md`) kèm vạch dọc ngữ nghĩa `3px` bên trái thể hiện loại buổi tập hoặc trạng thái.

### 4.3 Độ sâu & Đổ bóng (Elevation)

Phân cấp độ nổi ưu tiên phẳng (flat-first) — dựa vào đường viền và độ tương phản bề mặt thay vì đổ bóng nặng:
- `--shadow-none`: Khung nội dung và bảng dữ liệu mặc định (`border: 1px solid #E2E8F0`).
- `--shadow-sm` (`0 1px 2px rgba(15, 23, 42, 0.06)`): Thanh tiêu đề dính (sticky top bar), thẻ tương tác khi di chuột, điều khiển phân đoạn (segmented control).
- `--shadow-md` (`0 8px 20px rgba(15, 23, 42, 0.08)`): Popover, menu thả xuống, thẻ xem nhanh khi di chuột trên lịch.
- `--shadow-lg` (`0 20px 40px rgba(15, 23, 42, 0.16)`): Hộp thoại xác nhận, ngăn kéo chi tiết (detail drawer) và thông báo toast.

---

## 5. Lưới Bố cục & Điểm ngắt Responsive

| Điểm ngắt (Breakpoint) | Chiều rộng | Hành vi Khung Ứng dụng | Lưới Nội dung |
| --- | --- | --- | --- |
| **Di động (Mobile)** | `< 768px` | Thanh điều hướng đáy / ngăn kéo trượt từ thanh trên | Xếp chồng 1 cột; bảng chuyển sang dạng thẻ dễ quét hoặc cuộn ngang cố định cột đầu |
| **Máy tính bảng (Tablet)** | `768px – 1023px` | Thanh biểu tượng thu gọn (`72px`) + thanh trên | Dải KPI 2 cột; lịch chuyển sang chế độ 3 ngày hoặc theo ngày |
| **Máy tính (Desktop)** | `1024px – 1439px` | Thanh điều hướng tối cố định (`248px`) + thanh trên (`60px`) | Lưới 12 cột (rãnh `24px`), chiều rộng nội dung tối đa `1440px` |
| **Màn hình Vận hành Rộng (Wide Ops)** | `>= 1440px` | Thanh điều hướng cố định (`260px`) + ngăn kéo kiểm tra chia đôi | Lịch tuần FullCalendar đa PT đầy đủ + bảng giải thích đặt cạnh |

---

## 6. Kiểu dáng Component & Trạng thái Tương tác

### 6.1 Nút bấm (Buttons)
- **Nút chính — Primary (`bg-[#047857]`, hover `bg-[#065F46]`, chữ `#FFFFFF`):** Mỗi màn hình/hộp thoại chỉ có một nút hành động chính nổi bật. Chiều cao mặc định `40px` (`h-10`), `36px` cho tác vụ bảng gọn, `48px` cho vùng chạm Kiosk.
- **Nút phụ — Secondary (`bg-[#FFFFFF]`, viền `#CBD5E1`, chữ `#0F172A`, hover `bg-[#F8FAFC]`):** Hành động hỗ trợ (Xuất dữ liệu, Hủy chỉnh sửa, Xem chi tiết).
- **Nút phá hủy — Destructive (`bg-[#B91C1C]`, hover `bg-[#991B1B]`, chữ `#FFFFFF`):** Hành động không thể hoàn tác hoặc phát sinh phạt (Hủy lịch đã xác nhận trong khung phạt, Rút đồng ý sinh trắc học, Đình chỉ hội viên). Luôn phải đi qua hộp thoại xác nhận.
- **Nút trong suốt — Ghost (`transparent`, chữ `#475569`, hover `bg-[#F1F5F9]`):** Nút thanh công cụ, nút biểu tượng (luôn đi kèm `aria-label` + tooltip).

### 6.2 Trạng thái Tương tác, Tiêu điểm & Chuyển động
- **Di chuột (Hover):** Chuyển sắc nhẹ (`150ms ease-out`); không bao giờ làm dịch chuyển kích thước bố cục.
- **Tiêu điểm hiển thị (Focus Visible):** Bắt buộc vòng tiêu điểm `2px solid #047857` cách viền `2px` (`focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2`), hiển thị rõ trên cả nền sáng và nền tối (dùng vòng `#84CC16` trên nền thanh điều hướng tối và Kiosk).
- **Vô hiệu hóa (Disabled):** `opacity-50 cursor-not-allowed`, luôn đi kèm giải thích tiếng Việt rõ ràng khi quy tắc nghiệp vụ chặn hành động (ví dụ: *"Gói tập đã hết hạn — không thể đặt lịch"*).
- **Chuyển động (Motion):** Tiết chế (`150ms–200ms` cho chuyển đổi độ mờ/biến hình). Tuân thủ `prefers-reduced-motion: reduce`.

### 6.3 Các Trạng thái UI Vận hành Bắt buộc
Mọi màn hình hiển thị dữ liệu đều phải triển khai đầy đủ:
1. **Trạng thái đang tải (Loading State):** Khung xương (skeleton) khớp cấu trúc hàng bảng, khối lịch hoặc thẻ KPI (không dùng vòng xoay khóa toàn trang cho làm mới từng phần).
2. **Trạng thái trống (Empty State):** Biểu tượng Lucide gọn gàng, tiêu đề tiếng Việt cụ thể, giải thích ngắn gọn và nút hành động khôi phục chính (ví dụ: *"Chưa có yêu cầu xếp lịch nào trong tuần này"* → *"Tạo yêu cầu xếp lịch"*).
3. **Trạng thái lỗi (Error State):** Biểu ngữ lỗi nội tuyến không phá hủy bố cục, ánh xạ chuẩn `code` + `message` + `traceId` (chi tiết kỹ thuật thu gọn được) + nút `Thử lại`.
4. **Hộp thoại xác nhận (Confirmation Dialogs):** Bắt buộc đối với các thao tác xóa/hủy, tác động buổi tập (credit), hủy lịch, duyệt nghỉ phép (hiển thị số buổi tập bị ảnh hưởng!), xuất bản lịch và rút đồng ý sinh trắc học.
5. **Kiểm định biểu mẫu (Form Validation):** React Hook Form + Zod hiển thị lỗi tiếng Việt ngay dưới từng trường (`aria-invalid="true"`, `aria-describedby`), giữ nguyên dữ liệu người dùng đã nhập khi API trả về `422`.
6. **Biểu ngữ Chế độ Mô phỏng (Simulation / Mock Mode Banner):** Bất cứ khi nào `VITE_ENABLE_MSW=true`, hiển thị rõ ràng nhãn ở thanh trên cùng (`Chế độ mô phỏng (MSW) — Dữ liệu & AI giả lập`) để không ai nhầm lẫn kết quả CP-SAT hay nhận diện khuôn mặt mô phỏng là suy luận thực tế từ backend.

---

## 7. Các Bề mặt Chuyên biệt theo Nghiệp vụ

### 7.1 Thiết kế Lịch biểu (FullCalendar)
- **Lưới thời gian:** Các khe hiển thị `15-minute` (`05:00–23:00`, cấu hình theo giờ mở cửa từng chi nhánh) biểu diễn khoảng nửa mở `[start, end)`.
- **Mã hóa thị giác:**
  - `Personal Training`: Vạch dọc xanh ngọc bên trái (`#059669`) + tên hội viên + tên PT + phòng.
  - `Group Training`: Vạch dọc xanh dương bên trái (`#1D4ED8`) + tên lớp + tỷ lệ đăng ký (`14/20`).
  - `Free Training`: Vạch dọc xám đá bên trái (`#64748B`).
  - `PROPOSED` (Giữ chỗ): Viền nét đứt `1.5px` + nhãn đếm ngược (`Giữ chỗ còn 12:30`).
  - `isLocked = true` (`HC-15`): Biểu tượng khóa (`Lock`) + nền gạch chéo nhẹ hoặc nhãn khóa trung tính — vô hiệu hóa kéo thả trên UI.
  - `Room Maintenance / Trainer Leave`: Nền gạch chéo xám nhạt (`#F1F5F9` / `#E2E8F0`), không cho phép thả lịch vào.
- **Chống nhồi nhét thông tin:** Không nhồi quá 3 dòng dữ liệu trong một khối 60 phút; nhấp vào khối sẽ mở ngăn kéo chi tiết bên cạnh hiển thị đầy đủ phân rã Matching Score, ràng buộc thỏa mãn và các nút thao tác.

### 7.2 Trực quan hóa Dữ liệu (Recharts)
- **Quy tắc nghiêm ngặt:** Không vẽ biểu đồ ảo để trang trí. Mọi biểu đồ đều ánh xạ trực tiếp tới các KPI trong đặc tả (`Scheduling Success Rate`, `Trainer Utilization`, `Gym Occupancy vs. Capacity`, so sánh `Greedy vs. CP-SAT`).
- **Bảng màu dễ tiếp cận:** Bộ màu phân biệt rõ với người mù màu: Xanh ngọc (`#059669`), Xanh đá (`#2563EB`), Hổ phách (`#D97706`), Than chì (`#334155`). Luôn kèm tooltip số chính xác (`tabular-nums`) và công tắc xem dạng bảng dữ liệu cho khả năng tiếp cận.

### 7.3 Thiết kế Kiosk Điểm danh Camera (`/kiosk`)
- **Chế độ nền tối tương phản cao theo môi trường:** Kiosk vận hành trên nền than chì tối chuyên biệt (`#0F172A`) để triệt tiêu ánh sáng màn hình gây lóa khuôn mặt hội viên khi chụp bằng camera trước.
- **Bố cục tập trung:**
  - Trái/Giữa (60%): Khung camera trực tiếp (`16:9` hoặc `4:3`) với khung căn chỉnh khuôn mặt hình bầu dục rõ nét, nhãn trạng thái ánh sáng/đơn khuôn mặt, cùng nút điều khiển tường minh `Bắt đầu quét` / `Dừng camera`.
  - Phải (40%): Bảng xác thực tương phản cao hiển thị tách bạch từng bước:
    1. **Xác thực danh tính (1:1)** — `VERIFIED` / `AMBIGUOUS` / `MISMATCH` + nhãn Liveness (`PASS` / `FAIL`).
    2. **Quyền vào phòng gym** — Trạng thái tài khoản, hiệu lực gói tập, đúng chi nhánh, đồng hồ sức chứa (`42/80`).
    3. **Điểm danh buổi tập** — Chỉ kích hoạt nếu có buổi tập đã xác nhận nằm trong cửa sổ điểm danh hợp lệ (`-15m` đến `+15m`).
  - Thanh cố định dưới cùng: Nút dự phòng tương phản cao **`Điểm danh bằng mã QR / Nhập mã hội viên`** (luôn bấm được trong 1 thao tác khi camera lỗi, ánh sáng kém hoặc chưa cấp quyền sinh trắc học).
- **Chỉ báo quyền riêng tư:** Đèn báo trực tiếp dễ thấy khi luồng camera trình duyệt đang bật, và xác nhận ngắt luồng ngay lập tức (`Camera đã tắt`) khi thoát/unmount.

---

## 8. Khả năng Tiếp cận (WCAG 2.2 AA) & Chiến lược Dark Mode

- **Độ tương phản:** Tối thiểu `4.5:1` cho văn bản thường, `3:1` cho chữ lớn, đường ranh giới UI và vòng tiêu điểm.
- **Vận hành bằng bàn phím:** Điều hướng đầy đủ bằng Tab/Shift+Tab, vòng tiêu điểm hiển thị rõ, phím `Escape` đóng modal/drawer, có liên kết nhảy nhanh nội dung (`Bỏ qua tới nội dung chính`), và phương án bàn phím thay thế cho mọi thao tác kéo thả đổi lịch.
- **ARIA & Trình đọc màn hình:** Khai báo đúng các vùng mốc ngữ nghĩa (`<nav>`, `<main>`, `<aside>`), dùng `aria-live="polite"` cho thông báo toast/cập nhật tiến trình bộ giải, `aria-live="assertive"` cho cảnh báo từ chối vào cửa/bảo mật tại Kiosk.
- **Chiến lược Dark Mode:**
  - **Kiosk (`/kiosk`):** Mặc định chế độ tối (thiết kế chuyên biệt cho ánh sáng chụp camera).
  - **Cổng Member / Trainer / Admin:** Mặc định nền nội dung sáng + thanh điều hướng bên trái tối (tối ưu độ dễ đọc bảng dữ liệu và lịch trong môi trường phòng tập sáng đèn). Mọi token đều được khai báo qua CSS custom properties (`:root` và `[data-theme="dark"]`) để có thể bật dark mode tùy chọn mà không phải viết lại component.
