# M02 — Phase 2: Khung Ứng dụng & Xác thực

- **Milestone ID:** `M02`
- **Giai đoạn (Phase):** `Phase 2 — Application Shell`
- **Trạng thái (Status):** `NOT_STARTED`
- **Phụ thuộc vào (Depends On):** [`M01-frontend-foundation.md`](M01-frontend-foundation.md) (`NOT_STARTED`)
- **Prompt thực thi (Execution Prompt):** [`prompts/phase-02-application-shell.md`](../../prompts/phase-02-application-shell.md)

---

## 1. Mục tiêu

Bàn giao trọn bộ khung giao diện ứng dụng tách biệt theo vai trò cùng cơ chế định tuyến xác thực/phân quyền cho `MEMBER`, `TRAINER`, `ADMIN` và khung thiết bị `/kiosk`—cưỡng chế chặt chẽ ranh giới RBAC (`TC-30`), điều hướng responsive trên desktop/tablet/mobile (`NFR-12`), và công bố trực quan rõ ràng khi đang chạy chế độ mô phỏng MSW.

---

## 2. Tiêu chí đầu vào & đầu ra

- **Tiêu chí đầu vào (Entry Criteria):**
  - `M01` đã hoàn thành với toàn bộ cổng chất lượng CI đạt chuẩn, các token `DESIGN.md`, API client định kiểu chặt và kho MSW đang hoạt động.
- **Tiêu chí đầu ra (Exit Criteria):**
  - [ ] Tất cả tác vụ `T-0201`..`T-0205` được đánh dấu `DONE`.
  - [ ] Các route công khai (`/login`, `/register`, `/unauthorized`) và khung vai trò (`/member/*`, `/trainer/*`, `/admin/*`, `/kiosk`) khớp hoàn toàn với [`docs/10-route-map.md`](../../docs/10-route-map.md).
  - [ ] Tác nhân `SYSTEM` không có tài khoản đăng nhập và không có route UI nào.
  - [ ] Truy cập route chéo vai trò được chuyển hướng về `/unauthorized` kèm hướng dẫn tiếng Việt rõ ràng (`TC-30`).
  - [ ] Thanh Simulation Mode Banner luôn hiển thị cố định bất cứ khi nào `VITE_ENABLE_MSW=true`.

---

## 3. Danh sách tác vụ

| Task ID | Tiêu đề | Phụ thuộc | Trạng thái |
| --- | --- | --- | --- |
| `T-0201` | Triển khai các trang xác thực (`/login`, `/register`, `/unauthorized`) & luồng auth mô phỏng | `T-0104`, `T-0106` | `NOT_STARTED` |
| `T-0202` | Triển khai bộ bảo vệ route theo RBAC & quyền sở hữu tài nguyên | `T-0201` | `NOT_STARTED` |
| `T-0203` | Xây dựng khung giao diện responsive & thanh điều hướng cho Hội viên, PT & Quản trị | `T-0102`, `T-0202` | `NOT_STARTED` |
| `T-0204` | Xây dựng khung Kiosk nền tối chuyên biệt (`/kiosk`) & thanh trạng thái thiết bị | `T-0102`, `T-0202` | `NOT_STARTED` |
| `T-0205` | Xây dựng khung trang Dashboard theo từng vai trò (`/member`, `/trainer`, `/admin`) | `T-0203` | `NOT_STARTED` |

---

## 4. Các mã yêu cầu được bao phủ

- **Yêu cầu chức năng:** `MEM-01`, `PT-01`, `ADM-20`, `BR-M-08` (hạn chế tài khoản bị tạm khóa).
- **Phi chức năng & Bảo mật:** `NFR-12`, `TC-30` (truy cập trái phép bị từ chối & ghi nhật ký).

---

## 5. Rủi ro & Biện pháp giảm thiểu

| Rủi ro | Biện pháp giảm thiểu |
| --- | --- |
| Liên kết điều hướng bị chết tới các màn hình Phase 3–7 chưa xây dựng | Chỉ gắn màn hình khung tạm có thông báo trạng thái rõ ràng cho các route ngoài giai đoạn hiện tại; đảm bảo 0 nút chết/liên kết hỏng trước khi nghiệm thu Phase 8. |
| Rò rỉ token/PII vào `localStorage` | Giữ phiên xác thực trong bộ nhớ hoặc trạng thái phiên tối giản theo `docs/18-security-privacy.md`; không bao giờ lưu trữ dữ liệu sinh trắc học thô hay bí mật hồ sơ nhạy cảm. |

---

## 6. Cổng kiểm chứng (Verification Gate)

- Chạy toàn bộ 6 lệnh chất lượng (`lint`, `format:check`, `typecheck`, `test`, `test:e2e`, `build`).
- Kiểm chứng thứ tự điều hướng Tab bằng bàn phím, liên kết skip-to-content và mức tuân thủ `axe-core` trên `/login`, `/member`, `/trainer`, `/admin`, và `/kiosk`.
