# Smart Gym Management System

> **Tên đề tài tiếng Việt:** Xây dựng hệ thống quản lý phòng gym thông minh ứng dụng thuật toán tối ưu hóa lịch tập đa ràng buộc và công nghệ nhận diện khuôn mặt.  
> **Tên tiếng Anh:** Smart Gym Management System Using Multi-Constraint Scheduling Optimization and Face Recognition.

Kho mã nguồn định hướng triển khai thực tế và sẵn sàng tích hợp AI cho **Smart Gym Management System**, tập trung vào hai năng lực kỹ thuật cốt lõi — **Tối ưu hóa Lịch tập Đa ràng buộc Thông minh** (OR-Tools CP-SAT + Greedy baseline + đổi lịch động + hàng chờ công bằng) và **Điểm danh Nhận diện Khuôn mặt & Chống giả mạo (Liveness) Dựa trên Sự đồng ý** — được bảo vệ bởi kiểm định quy tắc nghiệp vụ chặt chẽ, phân quyền theo vai trò và quy trình vận hành có khả năng giải thích rõ ràng.

---

## Giai đoạn Hiện tại

- **Phase 0 — Nền tảng Dự án (Project Foundation):** Đã hoàn tất (hệ thống tài liệu, kiến trúc, hợp đồng OpenAPI, hệ thống thiết kế, bộ skill mở rộng & tùy chỉnh, backlog tác vụ, prompt triển khai từng giai đoạn).
- **Giai đoạn tiếp theo:** **Phase 1 — Nền tảng Frontend (Frontend Foundation)** (`tasks/CURRENT_TASK.md`, `prompts/phase-01-frontend-foundation.md`).
- **Chiến lược phát triển:** **Frontend-First** ([ADR-002](docs/decisions/ADR-002-frontend-first.md)) sử dụng MSW chặn trực tiếp hợp đồng OpenAPI chuẩn ([ADR-003](docs/decisions/ADR-003-mock-api.md)), tiếp theo là tích hợp backend **NestJS Modular Monolith** ([ADR-004](docs/decisions/ADR-004-nestjs-backend.md)) và các **dịch vụ AI/Tối ưu hóa Python** ([ADR-005](docs/decisions/ADR-005-python-ai-services.md)).

---

## Năng lực Cốt lõi

1. **Tối ưu hóa Lịch tập Đa ràng buộc Thông minh** — 20 ràng buộc cứng (`HC-01`..`HC-20`), 8 ràng buộc mềm có trọng số (`SC-01`..`SC-08`), tối ưu hóa phân tầng từ điển (lexicographic optimization), so sánh Greedy baseline với CP-SAT, và khả năng giải thích ở dạng máy đọc được.
2. **Ghép cặp Hội viên – Huấn luyện viên (Member–Trainer Matching)** — Điểm ghép cặp đa yếu tố (Matching Score: `0.35` chuyên môn, `0.30` độ khớp thời gian, `0.15` PT ưu tiên, `0.10` đánh giá, `0.10` độ sẵn sàng) chỉ được tính trên tập ứng viên thỏa mãn tuyệt đối ràng buộc cứng.
3. **Đổi lịch Động (Dynamic Rescheduling)** — Tái tối ưu cục bộ nhằm tối thiểu hóa chi phí xáo trộn theo các khung khóa trước giờ tập (`>48h`, `24-48h`, `2-24h`, `<2h`, `in-progress`).
4. **Hàng chờ Thông minh (Intelligent Waiting List)** — Hàng đợi ưu tiên đa yếu tố (`W` thời gian chờ, `E` độ cấp bách hết hạn gói tập, `F` mức thiếu hụt công bằng, `P` hạng dịch vụ) đi kèm cơ chế giữ chỗ tạm thời có thời hạn.
5. **Điểm danh Nhận diện Khuôn mặt & Liveness Dựa trên Sự đồng ý** — Xác thực khuôn mặt 1:1 ở bản MVP, kiểm tra chống giả mạo (liveness), tách bạch nghiêm ngặt **Xác thực Danh tính**, **Cấp quyền Vào Phòng Gym**, **Điểm danh Phòng Gym**, và **Điểm danh Buổi Tập**, kèm phương án dự phòng bằng mã QR/thủ công.
6. **Quản lý Sức chứa & Tài nguyên Phòng Gym** — Sức chứa phòng tập, phân biệt thiết bị đặt trước và thiết bị dùng chung, giờ mở cửa chi nhánh và kiểm soát mật độ hiện diện theo thời gian thực.
7. **Mở rộng Học máy Tương lai (Future Machine Learning Extensions)** — Dự báo mật độ phòng tập, dự báo vắng mặt không báo trước (No-show) và gợi ý PT lai ghép (chỉ đóng vai trò tín hiệu mềm tham khảo; tuyệt đối không ghi đè ràng buộc cứng).

---

## Tác nhân Nghiệp vụ (Business Actors)

| Tác nhân | Tóm tắt Vai trò | Quyền truy cập Giao diện |
| --- | --- | --- |
| `MEMBER` | Quản lý hồ sơ/gói tập, khung giờ rảnh, mục tiêu, đặt lịch tự động/thủ công, hàng chờ, đồng ý/đăng ký sinh trắc học, check-in/out, khiếu nại | Cổng Hội viên (Member Portal) |
| `TRAINER` | Quản lý chuyên môn, ca làm việc, đơn nghỉ phép, buổi tập được phân công, xác nhận, hoàn thành/báo vắng buổi tập, khối lượng công việc, báo cáo sự cố | Cổng Huấn luyện viên (Trainer Portal) |
| `ADMIN` | Quản lý hội viên, PT, gói tập, phòng tập, thiết bị, quy tắc xếp lịch, Trung tâm Điều khiển Tối ưu hóa, xung đột, camera, ngoại lệ điểm danh, khiếu nại, nhật ký kiểm toán | Cổng Vận hành Quản trị (Admin Operations Portal) & Cấu hình Kiosk |
| `SYSTEM` | Các tác vụ nền tự động (hết hạn giữ chỗ, điều phối bộ giải, đẩy hàng chờ, thông báo, KPI, ghi nhật ký kiểm toán) | **Không có tài khoản đăng nhập hoặc bảng điều khiển** |

---

## Tóm tắt Kiến trúc

```text
React + Vite + TypeScript (Strict) + Tailwind CSS + shadcn/ui
    ├── Phase 1–8: Typed API Client ──► MSW (hợp đồng chuẩn contracts/openapi.yaml)
    └── Phase 9+:  Typed API Client ──► NestJS Modular Monolith (Backend Thẩm quyền Duy nhất)
                                            ├── PostgreSQL + Prisma ORM
                                            ├── Redis + BullMQ (Jobs, Holds, Outbox)
                                            └── Python Computational Services (Stateless)
                                                  ├── Scheduling Service (Greedy + OR-Tools CP-SAT)
                                                  ├── Biometric Service (OpenCV + ArcFace/ONNX + Liveness)
                                                  └── ML Forecasting Service (Phase 11)
```

> **Quy tắc Backend Thẩm quyền Duy nhất:** NestJS nắm toàn quyền xác thực, phân quyền, giao dịch, lưu trữ dữ liệu, sổ cái buổi tập (credit ledger) và chuyển đổi trạng thái. Các dịch vụ Python chỉ tính toán đề xuất và kết quả suy luận — không bao giờ trực tiếp sửa đổi các bảng đặt lịch, gói tập hay điểm danh.

---

## Cấu trúc Kho Mã nguồn

```text
Smart-Gym/
├── AGENTS.md                 # Hiến chương vận hành cho AI agent
├── DESIGN.md                 # Hệ thống thiết kế thị giác chính thức
├── README.md                 # Điểm khởi đầu dự án
├── .editorconfig
├── .env.example
├── .gitignore
├── Dac_ta_nghiep_vu_Smart_Gym.docx   # Tài liệu đặc tả nghiệp vụ gốc 26 chương
├── contracts/
│   ├── openapi.yaml          # Hợp đồng REST API chuẩn (OpenAPI 3.0.3)
│   └── README.md
├── docs/
│   ├── README.md             # Bản đồ tài liệu & hướng dẫn đọc theo tác vụ
│   ├── 00-project-overview.md .. 28-skills-and-tools.md
│   ├── CHANGELOG.md
│   ├── source/business-specification.md
│   ├── decisions/ADR-001..ADR-005.md
│   └── diagrams/*.mmd        # 10 sơ đồ kiến trúc & luồng nghiệp vụ Mermaid
├── tasks/
│   ├── BACKLOG.md            # Danh sách tác vụ theo phụ thuộc (Phase 0–11)
│   ├── CURRENT_TASK.md       # Tác vụ đang triển khai tiếp theo
│   ├── TASK_TEMPLATE.md
│   ├── milestones/           # Kế hoạch từng cột mốc theo giai đoạn
│   └── completed/
├── prompts/
│   └── phase-01..phase-09.md # Bộ prompt thực thi sẵn sàng cho từng giai đoạn
└── .agents/
    └── skills/               # Các skill bên ngoài và custom skill của dự án
```

---

## Liên kết Nhanh đến Tài liệu

- **Bắt đầu tại đây (AI & Kỹ sư):** [AGENTS.md](AGENTS.md) · [docs/README.md](docs/README.md) · [docs/23-project-status.md](docs/23-project-status.md)
- **Sản phẩm & Nghiệp vụ:** [01-prd.md](docs/01-prd.md) · [02-business-requirements.md](docs/02-business-requirements.md) · [03-business-rules.md](docs/03-business-rules.md) · [24-traceability-matrix.md](docs/24-traceability-matrix.md)
- **Kiến trúc & Hợp đồng:** [07-architecture.md](docs/07-architecture.md) · [08-data-model.md](docs/08-data-model.md) · [09-api-contract.md](docs/09-api-contract.md) · [contracts/openapi.yaml](contracts/openapi.yaml)
- **Lõi Thông minh:** [16-scheduling-engine.md](docs/16-scheduling-engine.md) · [17-face-recognition.md](docs/17-face-recognition.md)
- **UI/UX & Frontend:** [DESIGN.md](DESIGN.md) · [10-route-map.md](docs/10-route-map.md) · [13-component-spec.md](docs/13-component-spec.md) · [15-mock-data-spec.md](docs/15-mock-data-spec.md)
- **Kế hoạch & Quyết định Mở:** [20-implementation-plan.md](docs/20-implementation-plan.md) · [25-open-decisions.md](docs/25-open-decisions.md) · [tasks/CURRENT_TASK.md](tasks/CURRENT_TASK.md)

---

## Các Lệnh Kiểm định Chất lượng (Khả dụng từ Phase 1)

Quá trình khởi tạo khung ứng dụng bắt đầu từ **Phase 1**. Sau khi khởi tạo, mọi PR/tác vụ đều phải vượt qua:

```bash
npm run lint
npm run format:check
npm run typecheck
npm run test
npm run test:e2e
npm run build
```

Xem [docs/19-testing-strategy.md](docs/19-testing-strategy.md) và [docs/22-definition-of-done.md](docs/22-definition-of-done.md) để nắm chi tiết tiêu chí cổng chất lượng.
