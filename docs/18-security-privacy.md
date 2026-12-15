# 18 — Kiến trúc Bảo mật & Quyền Riêng tư (Security & Privacy Architecture)

> **Thẩm quyền & Tuyên bố Miễn trừ Pháp lý:**  
> Tài liệu này đặc tả cơ chế xác thực, phân quyền, bảo mật truyền tải và lưu trữ, kiểm soát quyền riêng tư sinh trắc học, nhật ký kiểm toán và gia cố bảo mật frontend theo **[Original Spec]** Chương XVIII cùng [ADR-004](decisions/ADR-004-nestjs-backend.md) / [ADR-005](decisions/ADR-005-python-ai-services.md).  
> **Tuyên bố Pháp lý (`[Original Spec]` Ch. XVIII, `[Open Decision: OD-08]`):** Vector đặc trưng sinh trắc học là dữ liệu cá nhân nhạy cảm thuộc diện quản lý pháp luật. Trước khi đưa vào vận hành thực tế tại Việt Nam, đơn vị triển khai **bắt buộc** thực hiện thẩm định tuân thủ pháp lý chính thức theo khung bảo vệ dữ liệu cá nhân của Việt Nam (bao gồm **Nghị định 13/2023/NĐ-CP** — `Decree 13/2023/ND-CP` và các luật/thông tư kế thừa). Đặc tả kỹ thuật này cung cấp các biện pháp bảo vệ kỹ thuật và **không cấu thành tư vấn pháp lý hay chứng nhận tuân thủ pháp luật**.

---

## 1. Nguyên tắc Bảo mật & Ranh giới Tin cậy

1. **Thực thi Thẩm quyền Phía Backend:** Mọi kiểm tra xác thực, RBAC, quyền sở hữu cấp đối tượng, giao dịch lượt PT và quyết định cho phép vào cửa đều được thực thi phía server trong **NestJS** (từ Giai đoạn 9 trở đi). Route guard và ẩn nút trên frontend chỉ nhằm hỗ trợ UX, tuyệt đối không phải lớp kiểm soát bảo mật (`TC-30`).
2. **Đặc quyền Tối thiểu & Cô lập Dịch vụ AI:** Các dịch vụ tính toán Python (`services/scheduling-solver`, `services/face-recognition`, `services/ml-forecasting`) chạy trong mạng nội bộ riêng biệt, xác thực lời gọi nội bộ bằng chứng thư dịch vụ có xoay vòng (`AI_SERVICE_INTERNAL_TOKEN` / mTLS) và nắm giữ **0 quyền ghi trực tiếp** vào các bảng giao dịch PostgreSQL ([ADR-005](decisions/ADR-005-python-ai-services.md)).
3. **Quyền Riêng tư Từ Thiết kế & Đóng An toàn Sinh trắc học (Fail-Closed):** Tính năng sinh trắc học mặc định tắt (`consentStatus = NOT_GRANTED`). Mọi trường hợp mơ hồ, nghi ngờ giả mạo, hết hạn đồng ý hoặc hết hạn gói tập đều đóng an toàn (từ chối vào cửa hoặc chuyển xác thực cấp 2).

---

## 2. Kiến trúc Xác thực & Phiên Làm việc (`[Original Spec]` Ch. XVIII)

| Cơ chế | Đặc tả (`[Proposed Technical Decision]`) | Ghi chú |
| --- | --- | --- |
| **Băm Mật khẩu (Password Hashing)** | **Argon2id** (ưu tiên, tham số memory-hard theo khuyến nghị OWASP) hoặc `bcrypt` (`cost >= 12`) | Không bao giờ ghi log hay lưu mật khẩu dạng rõ |
| **Access Tokens** | JWT ngắn hạn (`15 phút`), ký bằng khóa bất đối xứng RS256/EdDSA hoặc khóa bí mật HS256 có xoay vòng | Các claim tối thiểu: `sub`, `role`, `branchIds`, `tokenVersion`, `exp`, `iat` |
| **Refresh Tokens** | Refresh token dài hạn dạng opaque/JWT (`7–14 ngày`) lưu trong cookie **`HttpOnly`, `Secure`, `SameSite=Lax/Strict`** kèm xoay vòng (rotation) + phát hiện tái sử dụng (reuse detection) | Giảm thiểu nguy cơ đánh cắp token qua XSS; không bao giờ lưu refresh token trong `localStorage` |
| **Thực thi Trạng thái Tài khoản** | Mọi yêu cầu được bảo vệ đều kiểm tra `accountStatus == ACTIVE` (cache TTL ngắn hoặc xóa ngay khi đình chỉ) | Tài khoản `SUSPENDED` / `CLOSED` bị thu hồi quyền tức thì (`BR-M-08`) |
| **Xác thực Thiết bị Kiosk / Camera** | Định danh thiết bị riêng (bảng `camera_devices`) dùng API key theo từng thiết bị / chứng thư client X.509 + gắn cố định `branchId` | Ngăn chặn lời gọi check-in giả mạo từ client trái phép (`ADM-14`) |
| **Tác nhân Hệ thống (`SYSTEM`)** | Chỉ dùng danh tính worker BullMQ nội bộ; **không có tài khoản đăng nhập hay giao diện web** | Bảo đảm tách biệt tác nhân (`AGENTS.md`) |

---

## 3. RBAC & Phân quyền Cấp Đối tượng (`ADM-20`, `TC-30`)

Kiểm tra vai trò (`MEMBER`, `TRAINER`, `ADMIN`) là **điều kiện cần nhưng không bao giờ đủ**. NestJS guards và các phương thức service bắt buộc kiểm tra **quyền sở hữu cấp đối tượng (object-level / resource-level ownership)** trên mọi endpoint:

| Tác nhân | Phạm vi Được phép | Nghiêm cấm Tuyệt đối (`403 Forbidden` + Nhật ký Kiểm toán `TC-30`) |
| --- | --- | --- |
| `MEMBER` | Hồ sơ cá nhân, gói đăng ký/lượt PT của mình, thời gian rảnh/mục tiêu, lịch đặt/danh sách chờ cá nhân, đồng ý & trạng thái đăng ký sinh trắc học, lịch sử điểm danh & khiếu nại cá nhân | Xem/sửa lịch, lượt PT, điểm danh hoặc đồng ý của hội viên khác; phê duyệt lịch; kích hoạt tối ưu toàn hệ thống; truy cập nhật ký kiểm toán thô |
| `TRAINER` | Hồ sơ/ca làm/nghỉ phép/tải công việc của bản thân, các buổi tập được phân công, hồ sơ & tiến độ **chỉ của hội viên đang phụ trách** (`PT-10`), xác nhận điểm danh buổi tập (`PT-12`, `PT-13`), báo cáo sự cố (`PT-17`) | Xem dữ liệu đầy đủ của hội viên không phụ trách, chỉnh sửa ca/buổi tập của HLV khác, xóa trực tiếp lịch `CONFIRMED` (`BR-T-08`), chỉnh sửa gói tập hoặc chính sách sinh trắc học |
| `ADMIN` | Quản trị vận hành trên chi nhánh được phân quyền (`ADM-01`..`ADM-21`), duyệt công bố lịch, xử lý xung đột, giải quyết khiếu nại, quản lý camera, tra cứu nhật ký kiểm toán | Truy cập vector khuôn mặt thô qua API thông thường; bỏ qua ràng buộc cứng khi sửa tay (`TC-38`); chỉnh sửa/xóa nhật ký kiểm toán bất biến |

Mọi yêu cầu bị từ chối quyền (`403`) đều được ghi vào `audit_logs` với `actorId`, `role`, `attemptedAction`, `targetResourceId`, `ipAddress`, `correlationId` và mốc thời gian (`TC-30`, `NFR-06`).

---

## 4. Bảo mật Đường truyền & Dữ liệu Lưu trữ (Data-at-Rest)

### 4.1 Bảo mật Đường truyền (Transport Security)
- Bắt buộc **HTTPS / TLS 1.2+ (ưu tiên TLS 1.3)** trên mọi kết nối trình duyệt–API, Kiosk–API và endpoint bên ngoài. API `getUserMedia` của trình duyệt cũng bắt buộc ngữ cảnh an toàn.
- Bật nghiêm ngặt HSTS (`Strict-Transport-Security`), cookie an toàn và TLS + xác thực token dịch vụ-tới-dịch vụ nội bộ giữa NestJS và các dịch vụ Python.

### 4.2 Bảo vệ Dữ liệu Sinh trắc học (`[Original Spec]` Ch. XVIII)
- **Mặc định Không Lưu Ảnh Gốc:** Khung hình chụp đăng ký và xác thực chỉ xử lý trong RAM khả biến và bị hủy ngay sau khi trích xuất embedding. Ảnh chụp gỡ lỗi/tranh chấp tùy chọn **tắt theo mặc định** và chỉ được bật khi có chính sách rõ ràng, có đồng ý và thời gian sống ngắn TTL (`[Open Decision: OD-08]`).
- **Mã hóa Phong bì Khi Lưu trữ (Envelope Encryption at Rest):** Các embedding khuôn mặt trong bảng `face_templates` được mã hóa bằng **AES-256-GCM** với khóa mã hóa dữ liệu riêng cho từng bản ghi (DEK) được bọc bởi khóa chủ (KEK) trong Hệ thống Quản lý Khóa (KMS) hỗ trợ xoay vòng khóa định kỳ.
- **Không Bao giờ Lộ Embedding:**
  - Các phản hồi REST API thông thường **không bao giờ** trả embedding thô hay đã giải mã về frontend. Frontend chỉ nhận siêu dữ liệu (`templateId`, `status`, `modelVersion`, `qualityScore`, `enrolledAt`, `consentStatus`).
  - Log ứng dụng, trace APM, payload ngoại lệ và nhật ký kiểm toán **bắt buộc lọc bỏ/che giấu** ảnh base64, vector, token và mật khẩu.
- **Chính sách Đồng ý & Lưu giữ (`MEM-21`, `ADM-21`, `TC-29`):**
  - Bảng `biometric_consents` lưu `memberId`, `policyVersion`, `purpose`, `consentStatus`, `grantedAt`, `withdrawnAt` và `retentionExpiresAt`.
  - Tác vụ dọn dẹp tự động hằng ngày xóa vĩnh viễn các mẫu hết hạn lưu giữ hoặc đã rút đồng ý và phát sinh bản ghi kiểm toán xóa bất biến (`[Open Decision: OD-08]`).
- **Cấm Huấn luyện ML Trái phép (`[Original Spec]` Ch. XVIII):** Ảnh khuôn mặt, vector embedding và lịch sử điểm danh cá nhân của hội viên **không bao giờ** được tái sử dụng để huấn luyện hoặc tinh chỉnh mô hình ML nội bộ hay bên thứ ba nếu thiếu căn cứ pháp lý riêng biệt và sự đồng ý opt-in thành văn bản của hội viên.

---

## 5. Chống Giả mạo, Giới hạn Tốc độ & Ngăn chặn Lạm dụng

| Vectơ Đe dọa | Biện pháp Kiểm soát Kỹ thuật | Tham chiếu |
| --- | --- | --- |
| Ảnh in / màn hình điện thoại / phát lại video tại Kiosk | Bắt buộc phát hiện người thật thụ động + dự phòng thử thách chủ động; `livenessStatus = FAIL` từ chối ngay + phát cảnh báo an ninh | `SYS-09`, `TC-20` |
| Dò mật khẩu brute-force hoặc credential stuffing | Giới hạn tốc độ cửa sổ trượt theo IP + theo tài khoản trên Redis + trễ lũy tiến + thông báo khóa tạm tài khoản | Ch. XVIII |
| Dò quét khuôn mặt liên tục tại Kiosk | Giới hạn tốc độ theo thiết bị & theo hội viên (ví dụ tối đa `5` lần quét lỗi / `2` phút → tạm nghỉ cooldown + kiểm tra thủ công bởi nhân viên) | Ch. XVIII |
| Gửi lặp thanh toán / điểm danh / hủy lịch | Bắt buộc header `Idempotency-Key` cho các mutation (`payments`, `check-in`, `cancel`, `confirm`, `complete`) bảo vệ bởi ràng buộc duy nhất Redis/PostgreSQL | `TC-15`, `TC-22`, `TC-32` |
| Tranh chấp đặt trùng lịch / suất cuối lớp nhóm | Giao dịch PostgreSQL serializable/khóa dòng + ràng buộc không chồng lấp `EXCLUDE USING gist` + kiểm tra `version` lạc quan | `TC-01`, `TC-14`, `TC-17` |

---

## 6. Nhật ký Kiểm toán Bất biến (`NFR-06`, `ADM-19`, `SYS-19`)

Mọi thao tác nhạy cảm về bảo mật và nghiệp vụ trọng yếu đều phát sinh bản ghi `audit_logs` có cấu trúc, chỉ nối thêm (tài khoản DB ứng dụng không được cấp quyền `UPDATE`/`DELETE`):

- **Các Sự kiện Bắt buộc Ghi Kiểm toán:** Xác thực (đăng nhập/đăng xuất/đăng nhập thất bại), thay đổi vai trò/quyền, từ chối RBAC/sở hữu đối tượng (`TC-30`), thay đổi trạng thái gói tập & biến động sổ cái lượt PT, chuyển đổi trạng thái lịch đặt & can thiệp thủ công của Admin, phiên chạy tối ưu & công bố lịch, cấp/rút đồng ý sinh trắc học (`TC-29`), đăng ký/thu hồi mẫu khuôn mặt, từ chối vào Kiosk & lỗi liveness (`TC-20`), giải quyết khiếu nại điểm danh (`ADM-16`) và thay đổi cấu hình hệ thống (`ADM-08`, `ADM-21`).
- **Các Trường Kiểm toán Bắt buộc:** `id`, `timestamp` (UTC), `actorId`, `actorRole`, `action`, `entityType`, `entityId`, `beforeSummary`, `afterSummary`, `reason`, `ipAddress`, `deviceId`, `correlationId`. **Không bao giờ** chứa mật khẩu, JWT, ảnh khuôn mặt gốc hay vector sinh trắc học.

---

## 7. Bảo mật Frontend & Vệ sinh Lưu trữ Trình duyệt (Giai đoạn 1–8)

1. **Phòng chống XSS:** Cơ chế thoát ký tự nghiêm ngặt của React JSX; nghiêm cấm `dangerouslySetInnerHTML`, `eval` hoặc chèn HTML chưa lọc sạch. Kiểm định và làm sạch toàn bộ ghi chú/mô tả khiếu nại người dùng bằng Zod + khử độc phía server.
2. **CSP & Các Header Bảo mật:** Cấu hình Content Security Policy (`default-src 'self'`, `connect-src` chặt chẽ, `img-src 'self' blob: data:` chỉ nơi khung xem trước canvas camera cần, `frame-ancestors 'none'`), `X-Content-Type-Options: nosniff` và `Referrer-Policy: strict-origin-when-cross-origin` khi triển khai (Nginx/reverse proxy ở Giai đoạn 9).
3. **Phòng chống CSRF:** Khi sử dụng cookie refresh `HttpOnly`, bắt buộc `SameSite=Lax`/`Strict` kết hợp double-submit CSRF token hoặc kiểm tra `Origin`/`Referer` trên các endpoint làm mới/xác thực.
4. **Vệ sinh Bộ nhớ Phía Client:**
   - **Được phép lưu trong `localStorage`:** Chỉ các tùy chọn giao diện không nhạy cảm (ví dụ trạng thái thu gọn sidebar, ngôn ngữ `vi-VN`, chế độ xem lịch).
   - **Nghiêm cấm tuyệt đối trong `localStorage`/`sessionStorage`/Git:** Refresh token, mật khẩu gốc, ảnh khuôn mặt, embedding sinh trắc học, PII hội viên thật hoặc khóa bí mật API.
   - **Rào chắn Chế độ Mock:** Token xác thực giả lập MSW ở Giai đoạn 1–8 chỉ tồn tại trong bộ nhớ RAM (hoặc trạng thái phiên demo khoanh vùng rõ ràng) và bị tắt hoàn toàn khi `VITE_ENABLE_MSW=false` trong bản dựng production.
