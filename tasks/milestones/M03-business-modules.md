# M03 — Phase 3: Các Module Nghiệp vụ Cốt lõi

- **Milestone ID:** `M03`
- **Giai đoạn (Phase):** `Phase 3 — Core Business Modules`
- **Trạng thái (Status):** `NOT_STARTED`
- **Phụ thuộc vào (Depends On):** [`M02-application-shell.md`](M02-application-shell.md) (`NOT_STARTED`)
- **Prompt thực thi (Execution Prompt):** [`prompts/phase-03-business-modules.md`](../../prompts/phase-03-business-modules.md)

---

## 1. Mục tiêu

Xây dựng các module miền vận hành nền tảng phục vụ cả bộ máy xếp lịch lẫn bộ máy điểm danh: Hồ sơ/mục tiêu/lịch rảnh của Hội viên, Gói tập & sổ cái tín chỉ PT, Hồ sơ/ca làm việc/nghỉ phép của Huấn luyện viên kèm phân tích tác động, và Quản lý tài nguyên Chi nhánh/Phòng tập/Thiết bị.

---

## 2. Tiêu chí đầu vào & đầu ra

- **Tiêu chí đầu vào (Entry Criteria):**
  - `M02` đã hoàn thành; các khung giao diện Hội viên, PT, Quản trị và bộ bảo vệ route RBAC đang hoạt động.
- **Tiêu chí đầu ra (Exit Criteria):**
  - [ ] Tất cả tác vụ `T-0301`..`T-0306` được đánh dấu `DONE`.
  - [ ] Lịch rảnh cứng của hội viên (`HC-04`) được tách biệt nghiêm ngặt khỏi khung giờ ưu tiên mềm (`SC-01`) và tùy chọn chấp nhận PT thay thế (`HC-20`).
  - [ ] Vòng đời gói tập (`PENDING`, `ACTIVE`, `EXPIRED`, `FROZEN`, `SUSPENDED`, `TERMINATED`) và sổ cái tín chỉ PT (`BR-M-01..10`) được cưỡng chế đồng bộ ở tầng kiểm tra UI và kho MSW.
  - [ ] Luồng duyệt nghỉ phép PT (`ADM-13`) hiển thị toàn bộ buổi tập đã xác nhận trong tương lai bị ảnh hưởng trước khi xác nhận phê duyệt (`BR-T-05`, `HC-13`).
  - [ ] Bảo trì phòng tập (`HC-14`), sức chứa phòng (`HC-08`), và thiết bị đặt trước vs. dùng chung (`HC-09`) đều cấu hình được đầy đủ.

---

## 3. Danh sách tác vụ

| Task ID | Tiêu đề | Phụ thuộc | Trạng thái |
| --- | --- | --- | --- |
| `T-0301` | Xây dựng hồ sơ Hội viên, mục tiêu tập luyện & khai báo lịch rảnh (`/member/profile`, `/member/availability`) | `T-0205` | `NOT_STARTED` |
| `T-0302` | Xây dựng gói tập Hội viên, vòng đời đăng ký gói & sổ cái tín chỉ PT (`/member/membership`, `/admin/plans`) | `T-0205` | `NOT_STARTED` |
| `T-0303` | Xây dựng module Quản lý Hội viên & Huấn luyện viên cho Admin (`/admin/members`, `/admin/trainers`) | `T-0205` | `NOT_STARTED` |
| `T-0304` | Xây dựng hồ sơ PT, chuyên môn, ca làm việc & khung giờ bận (`/trainer/profile`, `/trainer/shifts`) | `T-0205` | `NOT_STARTED` |
| `T-0305` | Xây dựng yêu cầu nghỉ phép PT & luồng Admin duyệt kèm phân tích tác động (`/trainer/leaves`, `/admin/trainers`) | `T-0303`, `T-0304` | `NOT_STARTED` |
| `T-0306` | Xây dựng quản lý Phòng tập, Thiết bị & Giờ mở cửa chi nhánh (`/admin/resources`, `/admin/settings`) | `T-0205` | `NOT_STARTED` |

---

## 4. Các mã yêu cầu được bao phủ

- **Hội viên (Member):** `MEM-02`, `MEM-03`, `MEM-05`, `MEM-06`, `MEM-07`.
- **Huấn luyện viên (Trainer):** `PT-02`, `PT-03`, `PT-04`, `PT-05`.
- **Quản trị (Admin):** `ADM-01`, `ADM-02`, `ADM-03`, `ADM-04`, `ADM-05`, `ADM-06`, `ADM-07`, `ADM-13`, `ADM-20`.
- **Quy tắc & Kiểm thử:** `BR-M-01..10`, `BR-T-01..10`, `HC-03..09`, `HC-12..14`, `HC-20`, `TC-03`, `TC-04`, `TC-05`, `TC-12`, `TC-32`.
- **Quyết định mở:** `OD-01`, `OD-04`, `OD-06`.

---

## 5. Rủi ro & Biện pháp giảm thiểu

| Rủi ro | Biện pháp giảm thiểu |
| --- | --- |
| Gộp lẫn `accountStatus` với `membershipStatus` | Bắt buộc dùng badge, cột hiển thị và bộ lọc tách biệt trong `/admin/members` và `/member/membership`. |
| Mô hình tín chỉ PT (`OD-01`) hoặc giới hạn giờ làm của PT (`OD-04`) chưa chốt | Thiết kế gói tín chỉ và ngưỡng khối lượng công việc theo hướng cấu hình dữ liệu qua `system_settings` và thuộc tính gói tập thay vì gán cứng hằng số. |

---

## 6. Cổng kiểm chứng (Verification Gate)

- Cả 6 lệnh chất lượng chạy đạt; các bài kiểm thử RTL + MSW bao phủ cảnh báo đóng băng khi còn lịch hẹn, tính bất biến thanh toán trùng (`TC-32`), danh sách tác động nghỉ phép PT (`TC-05`), và chặn phòng đang bảo trì (`TC-12`).
