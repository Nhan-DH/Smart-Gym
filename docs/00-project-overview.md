# 00 — Tổng quan dự án (Project Overview)

> **Tên đề tài tiếng Việt:** Xây dựng hệ thống quản lý phòng gym thông minh ứng dụng thuật toán tối ưu hóa lịch tập đa ràng buộc và công nghệ nhận diện khuôn mặt.  
> **Tên đề tài tiếng Anh:** Smart Gym Management System Using Multi-Constraint Scheduling Optimization and Face Recognition.  
> **Nguồn tham chiếu chính thức:** Kế thừa từ [`source/business-specification.md`](source/business-specification.md) (`Dac_ta_nghiep_vu_Smart_Gym.docx`, v1.0, 26 chương) và tuân thủ [`../AGENTS.md`](../AGENTS.md) cùng [`decisions/`](decisions/ADR-001-technology-stack.md).

---

## 1. Tóm tắt điều hành

**Hệ thống Quản lý Phòng Gym Thông minh (Smart Gym Management System)** là nền tảng vận hành phòng tập hướng production và sẵn sàng tích hợp AI, được thiết kế để giải quyết hai bài toán thuật toán và vận hành gắn kết chặt chẽ `[Đặc tả gốc]`:

1. **Xếp lịch thông minh đa ràng buộc (`Intelligent Scheduling`):** Tự động hóa việc phân bổ tối ưu các buổi tập giữa hội viên, huấn luyện viên cá nhân (PT), khung giờ, phòng tập và thiết bị cần đặt trước dưới các ràng buộc cứng nghiêm ngặt (`HC-01`..`HC-20`), ràng buộc mềm có trọng số (`SC-01`..`SC-08`), tái tối ưu lịch động khi phát sinh sự cố, và thăng hạng danh sách chờ công bằng.
2. **Điểm danh nhận diện khuôn mặt & chống giả mạo dựa trên đồng thuận (`Face Recognition Attendance`):** Cung cấp cơ chế xác thực danh tính sinh trắc học 1:1 nhanh, có chống giả mạo (liveness) tại lễ tân/kiosk, đồng thời tách bạch nghiêm ngặt **Xác thực danh tính**, **Phân quyền vào phòng gym**, **Điểm danh vào/ra phòng gym** và **Điểm danh buổi tập**, kèm phương án dự phòng bắt buộc bằng QR/thủ công và quản lý đồng ý sinh trắc học rõ ràng.

Các luồng quản trị hỗ trợ (tài khoản, gói hội viên, hồ sơ PT, phòng tập, thiết bị, thanh toán, thông báo, nhật ký kiểm toán) đóng vai trò hạ tầng vận hành nền tảng thay vì là điểm khác biệt cốt lõi duy nhất của sản phẩm.

---

## 2. Vì sao hệ thống này KHÔNG phải là ứng dụng CRUD thông thường

Nhiều phần mềm quản lý phòng gym chỉ dừng ở các biểu mẫu cơ sở dữ liệu đơn giản (danh sách hội viên + bảng lịch thủ công). Nền tảng này giải quyết những bài toán kỹ thuật chuyên sâu về thuật toán, đồng thời (concurrency) và bảo mật `[Đặc tả gốc]`:

| Khía cạnh | Ứng dụng Gym CRUD thông thường | Hệ thống Quản lý Phòng Gym Thông minh |
| --- | --- | --- |
| **Logic xếp lịch** | Chọn khung giờ thủ công; admin tự xử lý xung đột bằng tay | Tối ưu hóa tổ hợp (**Google OR-Tools CP-SAT**) đối chiếu với **Greedy baseline** theo hàm mục tiêu đa tiêu chí thứ tự từ điển (`HC-01`..`HC-20`, `SC-01`..`SC-08`) |
| **Xử lý biến động** | Hủy lịch và gọi điện sắp xếp lại thủ công | **Tái tối ưu động cục bộ (Dynamic Re-Optimization)** tối thiểu hóa chi phí xáo trộn $C$, tôn trọng các vùng khóa lịch theo thời gian trước buổi tập (`>48h`, `24-48h`, `2-24h`, `<2h`, `in-progress`) |
| **Quản lý danh sách chờ** | Hàng đợi FIFO đơn thuần | **Hàng đợi ưu tiên đa nhân tố (Priority Queue)** cân bằng thời gian chờ ($W$), độ gấp hết hạn gói ($E$), mức thiếu hụt công bằng ($F$) và ưu tiên hạng dịch vụ ($P$) kèm giữ chỗ có thời hạn |
| **Ghép cặp PT – Hội viên** | Phân công cảm tính | **Điểm phù hợp (Matching Score)** tất định (`0.35` chuyên môn, `0.30` khớp khung giờ, `0.15` PT yêu thích, `0.10` đánh giá, `0.10` khả năng đáp ứng) chỉ tính trên tập ứng viên thỏa mãn mọi ràng buộc cứng |
| **Khả năng giải thích** | Thất bại im lặng ("Không còn khung giờ") | Mã lý do không xếp được lịch có cấu trúc cho máy đọc, chẩn đoán vi phạm ràng buộc, phân rã điểm mục tiêu và bảng so sánh hiệu năng thuật toán (`NFR-10`) |
| **Danh tính & Điểm danh** | Điểm danh thủ công hoặc nhận diện khớp mặt = cho vào ngay | **Xác thực khuôn mặt 1:1 + Chống giả mạo Liveness** tách biệt hoàn toàn với **Quyền vào gym**, **Điểm danh phòng gym** và **Điểm danh buổi tập**, kèm luồng xử lý khiếu nại |
| **Đồng thời & Toàn vẹn** | Race condition, trừ trùng lượt PT | Transaction cơ sở dữ liệu, khóa bi quan/lạc quan (pessimistic/optimistic locking), PostgreSQL exclusion constraints trên khoảng nửa mở `[start, end)`, bắt buộc idempotency keys |
| **Ranh giới AI/ML** | Heuristic hộp đen thiếu kiểm soát | Tách biệt nghiêm ngặt: **NestJS** thực thi bất biến nghiệp vụ/trạng thái; các worker **Python** không trạng thái chỉ đề xuất lịch/suy luận và không bao giờ ghi trực tiếp vào bảng lõi `[Quyết định kỹ thuật đề xuất]` |

---

## 3. Mười năng lực kỹ thuật cốt lõi

1. **Xếp lịch tổ hợp đa ràng buộc (`CP-SAT` & `Greedy` Baseline):** Tối ưu lịch tuần trên 20 ràng buộc cứng và 8 ràng buộc mềm có trọng số, phân loại kết quả bộ giải tất định (`OPTIMAL`, `FEASIBLE`, `INFEASIBLE`, `UNKNOWN`, `MODEL_INVALID`) `[Đặc tả gốc]`.
2. **Ghép cặp Hội viên – PT có khả năng giải thích:** Tính toán `Matching Score` minh bạch thang `0–100` chỉ sau bước lọc ràng buộc cứng, hiển thị chi tiết từng thành phần điểm cho hội viên và quản trị viên `[Đặc tả gốc]`.
3. **Tái tối ưu động cục bộ:** Phản ứng trước các biến động như PT nghỉ ốm, hủy lịch, bảo trì phòng hoặc hỏng thiết bị bằng cách tối thiểu hóa chi phí xáo trộn trên đồ thị con bị ảnh hưởng trong khi vẫn bảo vệ lịch đã khóa (`HC-15`) `[Đặc tả gốc]`.
4. **Danh sách chờ công bằng & Cơ chế giữ chỗ có thời hạn:** Tự động xếp hạng hội viên hợp lệ trong danh sách chờ khi phát sinh chỗ trống, phát hành giữ chỗ tạm thời có TTL và tự động chuyển lượt khi hết hạn (`SYS-07`, `SYS-14`) `[Đặc tả gốc]`.
5. **Xác thực khuôn mặt 1:1 ưu tiên đồng thuận & Chống giả mạo Liveness:** Bắt buộc đồng ý sinh trắc học theo phiên bản chính sách (`MEM-21`), lưu trữ template mã hóa và không lưu ảnh gốc mặc định, kiểm tra thực thể sống thụ động/chủ động và luôn duy trì dự phòng QR/thủ công `[Đặc tả gốc]`.
6. **Hệ thống điểm danh tách bạch Phòng gym và Buổi tập:** Theo dõi vào/ra cơ sở độc lập với cửa sổ điểm danh buổi tập PT/Nhóm (`-15m` đến `+15m`), chống quét lặp (debounce), xử lý thiếu check-out và giải quyết khiếu nại có truy vết `[Đặc tả gốc]`.
7. **Sổ cái Gói tập & Lượt PT giao dịch (Transactional Ledger):** Đảm bảo không trừ trùng (`BR-M-09`) và không hoàn trùng (`TC-15`) nhờ cơ chế giữ lượt idempotent, snapshot giá bất biến (`BR-M-10`) và kiểm tra hiệu lực bao phủ toàn buổi tập (`BR-M-01`) `[Đặc tả gốc]`.
8. **Kiểm soát sức chứa phòng & Tài nguyên đặt trước/dùng chung:** Thực thi giới hạn sức chứa cơ sở, số chỗ lớp nhóm, khung bảo trì phòng (`HC-14`) và phân bổ thiết bị cần đặt trước (`HC-09`) `[Đặc tả gốc]`.
9. **Đồng thời, Quản lý phiên bản & Kiểm toán:** Sử dụng khoảng thời gian nửa mở UTC `[start, end)`, khóa lạc quan (`version`), snapshot lịch bất biến (`TC-17`), transactional outbox và nhật ký kiểm toán toàn diện (`NFR-06`) `[Đặc tả gốc]`.
10. **Dự báo Machine Learning mang tính tư vấn `[Mở rộng tương lai]`:** Giai đoạn 11 dự báo mật độ phòng tập, ước lượng xác suất vắng mặt (no-show) và gợi ý PT lai (hybrid) đưa tín hiệu mềm vào CP-SAT nhưng tuyệt đối không ghi đè ràng buộc cứng (`TC-40`) `[Đặc tả gốc]`.

---

## 4. Các tác nhân nghiệp vụ (Business Actors)

Hệ thống xác định **4 tác nhân** `[Đặc tả gốc]`. Xem [`diagrams/use-case.mmd`](diagrams/use-case.mmd) và [`11-permission-matrix.md`](11-permission-matrix.md) để biết chi tiết phân quyền.

| Tác nhân | Mã vai trò | Trách nhiệm chính | Cổng giao diện / Đăng nhập |
| --- | --- | --- | --- |
| **Member** (Hội viên) | `MEMBER` | Đăng ký/hồ sơ, gói tập, mục tiêu tập luyện, thời gian rảnh theo tuần, PT yêu thích, đặt lịch tự động/thủ công, xác nhận/từ chối đề xuất, đổi lịch, hủy lịch, danh sách chờ, đồng ý sinh trắc học & đăng ký khuôn mặt, check-in/out, đánh giá PT, khiếu nại điểm danh (`MEM-01`..`MEM-21`) | Cổng Hội viên (`/member/*`) + Tương tác Kiosk |
| **Personal Trainer** (Huấn luyện viên) | `TRAINER` | Hồ sơ chuyên môn & chứng chỉ, ca làm việc, khung bận, xin nghỉ phép, xem lịch phân công, xác nhận/từ chối buổi tập có lý do, yêu cầu đổi lịch, theo dõi tiến độ hội viên, bắt đầu/hoàn thành buổi tập, báo cáo vắng mặt/no-show, đăng ký lớp nhóm, chỉ số tải công việc, báo cáo sự cố (`PT-01`..`PT-17`) | Cổng Huấn luyện viên (`/trainer/*`) |
| **Administrator** (Quản trị viên) | `ADMIN` | Quản trị hội viên/PT/gói/giao dịch, quản lý phòng & thiết bị, giờ mở cửa chi nhánh, cấu hình quy tắc & trọng số xếp lịch, Trung tâm Điều khiển Tối ưu hóa (chạy, so sánh, phê duyệt, công bố), xử lý xung đột, duyệt nghỉ phép kèm phân tích tác động, quản lý camera, xử lý bất thường & khiếu nại điểm danh, phân tích công suất & thuật toán, nhật ký kiểm toán, RBAC, chính sách sinh trắc học (`ADM-01`..`ADM-21`) | Cổng Quản trị vận hành (`/admin/*`) & Kiosk (`/kiosk`) |
| **System** (Hệ thống tự động) | `SYSTEM` | Tác vụ nền tự động & event worker: kiểm tra hiệu lực gói, kiểm tra xung đột, tính điểm phù hợp, thực thi CP-SAT/Greedy, tái tối ưu động, phân bổ tài nguyên, thăng hạng danh sách chờ, pipeline khuôn mặt/liveness, kiểm tra quyền vào, phát hiện bất thường, gửi thông báo, hết hạn giữ chỗ, dự báo ML, phát hiện quá tải, tính KPI, đồng bộ offline, ghi nhật ký (`SYS-01`..`SYS-19`) | **Không có tài khoản đăng nhập và không có dashboard người dùng.** Biểu diễn trong UML như dịch vụ tự động hóa / Scheduler Worker bên ngoài (`BullMQ` + Python workers). |

---

## 5. Ba loại hình tập luyện được hỗ trợ

| Loại hình tập | Tên tiếng Việt | Đặc điểm vận hành `[Đặc tả gốc]` | Tác động xếp lịch & tài nguyên |
| --- | --- | --- | --- |
| **Free Training** | Tự tập | Hội viên tự tập luyện không có PT đi kèm | Yêu cầu gói tập còn hiệu lực bao phủ lượt tập + kiểm tra sức chứa chi nhánh (`gym_attendances`); không trừ lượt PT |
| **Personal Training (PT)** | Tập cá nhân 1-1 | Một hội viên ghép cặp với một PT đủ chuyên môn | Yêu cầu gói hỗ trợ PT + giữ chỗ lượt PT khả dụng (`BR-M-02`, `BR-M-03`), thỏa ràng buộc ca làm/nghỉ/giờ/chứng chỉ của PT (`BR-T-01`..`BR-T-10`), sức chứa phòng chung hoặc riêng + thiết bị đặt trước (nếu có) |
| **Group Training** | Lớp nhóm | Nhiều hội viên tham gia cùng một lớp theo lịch do một PT hướng dẫn | Yêu cầu gói hỗ trợ lớp nhóm, theo dõi sức chứa phòng (`HC-08`, `TC-13`, `TC-14`), điều kiện PT dạy lớp nhóm (`PT-15`), chính sách sĩ số tối thiểu `[Quyết định mở: OD-10]` |

---

## 6. Mười phân hệ chức năng (Chương III)

| Mã phân hệ | Tên tiếng Việt | Tên phân hệ tiếng Anh | Tóm tắt phạm vi `[Đặc tả gốc]` | Giai đoạn mục tiêu chính |
| --- | --- | --- | --- | --- |
| **01** | Tài khoản | Account & Access Control | Xác thực, RBAC, phân quyền cấp đối tượng (object-level), bảo mật phiên đăng nhập | Phase 1, 2, 9 |
| **02** | Hội viên | Member & Membership | Hồ sơ hội viên, gói tập, đăng ký gói, sổ cái lượt PT, mục tiêu, thời gian rảnh, sở thích | Phase 3, 4, 9 |
| **03** | PT | Trainer Operations | Hồ sơ PT, chuyên môn, chứng chỉ, ca làm, nghỉ phép, tải công việc, đánh giá | Phase 3, 6, 9 |
| **04** | Tài nguyên | Facility Resources | Chi nhánh, giờ mở cửa, phòng tập, sức chứa, thiết bị đặt trước/dùng chung, bảo trì | Phase 3, 9 |
| **05** | Tối ưu lịch | Intelligent Scheduling Engine | Yêu cầu tự động xếp lịch, bộ giải CP-SAT / Greedy, Matching Score, Trung tâm điều khiển, giải thích kết quả | Phase 4, 5, 9, 10 |
| **06** | Khuôn mặt | Face Recognition & Biometrics | Đồng ý sinh trắc học, đăng ký khuôn mặt, template mã hóa, xác thực 1:1, liveness, thiết bị camera | Phase 7, 9, 10 |
| **07** | Biến động lịch | Schedule Dynamics | Vòng đời booking, hủy/hoàn lượt, đổi lịch nguyên tử, tái tối ưu động, danh sách chờ | Phase 4, 5, 6, 9, 10 |
| **08** | Điểm danh | Attendance & Kiosk | Check-in/out phòng gym, cửa sổ điểm danh buổi tập, dự phòng QR/thủ công, bất thường, khiếu nại | Phase 7, 9 |
| **09** | Dự báo | ML Forecasting & Recommendation | Dự báo công suất, dự báo rủi ro vắng mặt, gợi ý PT lai `[Mở rộng tương lai]` | Phase 8 (UI mock), 11 (ML) |
| **10** | Báo cáo | Reporting, KPIs & Governance | KPI hiệu suất sử dụng & công bằng, so sánh thuật toán, nhật ký kiểm toán, cấu hình hệ thống | Phase 8, 9 |

---

## 7. Tóm tắt chiến lược kiến trúc & phát triển

Để cân bằng giữa tốc độ kiểm chứng UX, độ tin cậy giao dịch cao và hệ sinh thái Python chuyên sâu cho tối ưu hóa/thị giác máy tính, dự án áp dụng **Kiến trúc Hybrid Modular theo hướng Frontend-First** `[Quyết định kỹ thuật đề xuất]`:

1. **Phát triển Frontend-First (Phases 1–8)** — [`ADR-002`](decisions/ADR-002-frontend-first.md), [`ADR-003`](decisions/ADR-003-mock-api.md):
   - Xây dựng với **React + Vite + TypeScript (`strict: true`) + Tailwind CSS + shadcn/ui + React Router + TanStack Query + React Hook Form + Zod + Lucide React + `date-fns` + FullCalendar + Recharts**.
   - **Mock Service Worker (MSW)** chặn và mô phỏng chính xác các endpoint REST định nghĩa trong [`../contracts/openapi.yaml`](../contracts/openapi.yaml), cho phép vận hành các luồng đầu-cuối thực tế (bao gồm đề xuất CP-SAT mô phỏng và xác thực kiosk mô phỏng có nhãn chế độ mock rõ ràng) trước khi triển khai backend.
   - Ngôn ngữ giao diện mặc định là **Tiếng Việt (`vi-VN`)** (sẵn sàng i18n); tài liệu kỹ thuật và định danh mã nguồn dùng chuẩn thống nhất; múi giờ mặc định **`Asia/Ho_Chi_Minh` (`UTC+07:00`)** với khoảng nửa mở `[start, end)` lưu trữ ở UTC.
2. **Backend chủ quản — NestJS Modular Monolith (Phase 9+)** — [`ADR-004`](decisions/ADR-004-nestjs-backend.md):
   - **Thông báo ghi đè kiến trúc:** NestJS + TypeScript + PostgreSQL + Prisma ORM + Redis + BullMQ **thay thế** đề xuất FastAPI tại Chương XXII của đặc tả gốc cho API nghiệp vụ chính.
   - NestJS là nguồn chân lý duy nhất (single source of truth) cho xác thực, RBAC + phân quyền cấp tài nguyên, khóa giao dịch, toàn vẹn sổ cái lượt PT, chuyển đổi trạng thái booking, idempotency và nhật ký kiểm toán.
3. **Các dịch vụ tính toán Python không trạng thái (Phases 10–11)** — [`ADR-005`](decisions/ADR-005-python-ai-services.md):
   - **Dịch vụ Xếp lịch (Scheduling Service):** Google OR-Tools CP-SAT + Greedy baseline + Matching Score.
   - **Dịch vụ Sinh trắc học (Biometric Service):** OpenCV + RetinaFace/MTCNN + ArcFace/FaceNet qua ONNX Runtime + Chống giả mạo Liveness.
   - **Dịch vụ Dự báo ML (Phase 11):** Mô hình tư vấn Scikit-learn / XGBoost / LightGBM.
   - **Quy tắc cô lập nghiêm ngặt:** Các dịch vụ Python **không bao giờ** ghi trực tiếp vào bảng booking, gói hội viên, lượt PT hoặc điểm danh. NestJS luôn tái kiểm tra mọi đầu ra bộ giải với phiên bản snapshot hiện tại (`TC-17`) và ràng buộc cứng trước khi commit.

Xem [`diagrams/system-context.mmd`](diagrams/system-context.mmd), [`diagrams/architecture.mmd`](diagrams/architecture.mmd) và [`07-architecture.md`](07-architecture.md) để nắm chi tiết kiến trúc triển khai.

---

## 8. Bảng thuật ngữ miền nghiệp vụ (Anh / Việt)

| Thuật ngữ tiếng Anh | Thuật ngữ tiếng Việt | Định nghĩa vận hành |
| --- | --- | --- |
| **Hard Constraint (`HC`)** | Ràng buộc cứng | Quy tắc xếp lịch bắt buộc không bao giờ được phép vi phạm (dung sai `0`, `NFR-05`) |
| **Soft Constraint (`SC`)** | Ràng buộc mềm | Tiêu chí ưu tiên có trọng số chỉ được cải thiện sau khi đảm bảo tính khả thi cứng và tối đa hóa số yêu cầu được xếp |
| **Lexicographic Optimization** | Tối ưu thứ tự từ điển | Thứ tự ưu tiên phân cấp: tối đa hóa số yêu cầu xếp được trước, sau đó mới tối ưu mức hài lòng, độ phù hợp, tính công bằng và chi phí xáo trộn |
| **Matching Score** | Điểm phù hợp | Điểm có trọng số thang `0–100` đánh giá độ phù hợp giữa yêu cầu hội viên và ứng viên `(PT, time, room)` đã thỏa ràng buộc cứng |
| **Booking Hold** | Giữ chỗ tạm thời | Khóa có thời hạn lên PT, phòng, thiết bị và lượt PT trong lúc chờ xác nhận (trạng thái `PROPOSED`) |
| **Locked Session** | Lịch khóa | Buổi tập đã xác nhận nằm trong vùng khóa (ví dụ `< 2h` trước giờ bắt đầu) hoặc được ghim thủ công (`is_locked = true`) không được phép tự động dời (`HC-15`) |
| **Dynamic Re-Optimization** | Tái tối ưu lịch động | Tính toán lại lịch tập cục bộ khi phát sinh sự cố vận hành nhằm tối thiểu hóa chi phí xáo trộn $C$ |
| **Waiting List Priority** | Độ ưu tiên danh sách chờ | Điểm tổng hợp $w_1 W + w_2 E + w_3 F + w_4 P$ dùng xếp hạng công bằng các yêu cầu chờ khi có chỗ trống |
| **Face Embedding** | Vector đặc trưng khuôn mặt | Biểu diễn số học sinh trắc học trích xuất bởi ArcFace/FaceNet; được quản lý như dữ liệu sinh trắc học nhạy cảm theo pháp luật |
| **Liveness Detection** | Kiểm tra thực thể sống / chống giả mạo | Kiểm tra chống giả mạo thụ động hoặc chủ động nhằm xác nhận người thật đang hiện diện thay vì ảnh chụp, màn hình hay video |
| **Identity Verification (1:1)** | Xác thực danh tính 1:1 | So khớp ảnh chụp trực tiếp với template của mã hội viên/QR được khai báo (mặc định MVP) |
| **Gym Attendance** | Điểm danh vào/ra phòng gym | Bản ghi vào và ra khỏi cơ sở phòng gym độc lập với điểm danh buổi tập |
| **Session Attendance** | Điểm danh buổi tập | Xác nhận sự tham gia của hội viên (`PRESENT`, `LATE`, `ABSENT`, `EXCUSED`) trong một buổi tập PT hoặc Lớp nhóm đã xác nhận |
| **Idempotency Key** | Khóa chống lặp giao dịch | Khóa duy nhất do client/worker cung cấp để đảm bảo thanh toán, đặt lịch, hủy lịch hoặc check-in khi thử lại chỉ thực thi tối đa một lần |
| **Half-Open Interval `[start, end)`** | Khoảng nửa mở `[bắt đầu, kết thúc)` | Biểu diễn thời gian bao gồm `start` và loại trừ `end`, đảm bảo hai buổi liền kề (`17:00–18:00` và `18:00–19:00`) không bị báo trùng giả |

---

## 9. Tài liệu tham chiếu & Sơ đồ chính

- **Bản ghi Quyết định Kiến trúc (ADR):**
  - [`ADR-001: Technology Stack`](decisions/ADR-001-technology-stack.md)
  - [`ADR-002: Frontend-First Strategy`](decisions/ADR-002-frontend-first.md)
  - [`ADR-003: Canonical OpenAPI & MSW Mock Strategy`](decisions/ADR-003-mock-api.md)
  - [`ADR-004: NestJS Modular Monolith Backend`](decisions/ADR-004-nestjs-backend.md)
  - [`ADR-005: Isolated Python AI & Optimization Services`](decisions/ADR-005-python-ai-services.md)
- **Sơ đồ hệ thống & luồng:**
  - [`diagrams/system-context.mmd`](diagrams/system-context.mmd) — Tác nhân bên ngoài, kiosk, backend và dịch vụ AI
  - [`diagrams/use-case.mmd`](diagrams/use-case.mmd) — Bản đồ tác nhân và năng lực trên 4 tác nhân
  - [`diagrams/architecture.mmd`](diagrams/architecture.mmd) — Kiến trúc kỹ thuật hybrid tổng thể
  - [`diagrams/booking-state.mmd`](diagrams/booking-state.mmd) — Máy trạng thái booking chuẩn
- **Đọc tiếp:**
  - [`01-prd.md`](01-prd.md) — Tài liệu Yêu cầu Sản phẩm (PRD)
  - [`02-business-requirements.md`](02-business-requirements.md) — Danh mục Yêu cầu Nghiệp vụ đầy đủ (`OBJ`, `MEM`, `PT`, `ADM`, `SYS`, `NFR`)
  - [`03-business-rules.md`](03-business-rules.md) — Quy tắc nghiệp vụ, Miền trạng thái & Bảng chuyển trạng thái
  - [`25-open-decisions.md`](25-open-decisions.md) — Các quyết định chính sách đang mở (`OD-01`..`OD-12`)
