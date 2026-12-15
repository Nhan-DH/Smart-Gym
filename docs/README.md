# Smart Gym Management System — Danh mục Tài liệu Dự án

Cổng điều hướng tổng thể cho toàn bộ tài liệu kiến trúc, nghiệp vụ, hợp đồng API, tối ưu hóa xếp lịch, sinh trắc học, đảm bảo chất lượng (QA) và kế hoạch triển khai của **Smart Gym Management System**.

---

## Lộ trình Đọc Nhanh theo Loại Đầu việc

Luôn bắt đầu mọi đầu việc từ [`../tasks/CURRENT_TASK.md`](../tasks/CURRENT_TASK.md) và [`23-project-status.md`](23-project-status.md), sau đó **chỉ** nạp nhóm tài liệu liên quan trực tiếp:

- **UI / Hệ thống Thiết kế / Component:** [`../DESIGN.md`](../DESIGN.md) · [`10-route-map.md`](10-route-map.md) · [`12-design-system.md`](12-design-system.md) · [`13-component-spec.md`](13-component-spec.md)
- **Xác thực / Vai trò / Bảo mật:** [`11-permission-matrix.md`](11-permission-matrix.md) · [`10-route-map.md`](10-route-map.md) · [`18-security-privacy.md`](18-security-privacy.md)
- **Gói tập / Huấn luyện viên / Tài nguyên:** [`02-business-requirements.md`](02-business-requirements.md) · [`03-business-rules.md`](03-business-rules.md) · [`08-data-model.md`](08-data-model.md)
- **Đặt lịch / Xếp lịch / CP-SAT / Danh sách Chờ:** [`03-business-rules.md`](03-business-rules.md) · [`05-user-flows.md`](05-user-flows.md) · [`06-edge-cases.md`](06-edge-cases.md) · [`16-scheduling-engine.md`](16-scheduling-engine.md)
- **Sinh trắc học / Nhận diện Khuôn mặt / Điểm danh:** [`17-face-recognition.md`](17-face-recognition.md) · [`18-security-privacy.md`](18-security-privacy.md) · [`06-edge-cases.md`](06-edge-cases.md)
- **Hợp đồng API / Trạng thái / Dữ liệu Giả lập MSW:** [`../contracts/openapi.yaml`](../contracts/openapi.yaml) · [`09-api-contract.md`](09-api-contract.md) · [`14-state-management.md`](14-state-management.md) · [`15-mock-data-spec.md`](15-mock-data-spec.md)
- **QA / Ma trận Truy vết / DoD:** [`19-testing-strategy.md`](19-testing-strategy.md) · [`21-acceptance-criteria.md`](21-acceptance-criteria.md) · [`22-definition-of-done.md`](22-definition-of-done.md) · [`24-traceability-matrix.md`](24-traceability-matrix.md)

---

## 1. Bộ Tài liệu Cốt lõi (`docs/00`–`28`)

### Phân tích Sản phẩm & Nghiệp vụ
| # | Tài liệu | Nội dung Chính |
| --- | --- | --- |
| `00` | [00-project-overview.md](00-project-overview.md) | Tầm nhìn, các bài toán kỹ thuật cốt lõi, tác nhân và định hướng kiến trúc |
| `01` | [01-prd.md](01-prd.md) | Tài liệu Yêu cầu Sản phẩm (PRD), phân tách phạm vi MVP với nâng cao và KPI |
| `02` | [02-business-requirements.md](02-business-requirements.md) | Danh mục bảo toàn trọn vẹn các yêu cầu `OBJ`, `MEM`, `PT`, `ADM`, `SYS`, `NFR` |
| `03` | [03-business-rules.md](03-business-rules.md) | `BR-M-01..10`, `BR-T-01..10`, máy trạng thái, chính sách hủy/hoàn buổi |
| `04` | [04-use-cases.md](04-use-cases.md) | Đặc tả chi tiết các Ca sử dụng (`UC-SCH-01`, `UC-FACE-01`, `UC-ATT-01`, v.v.) |
| `05` | [05-user-flows.md](05-user-flows.md) | Hành trình vận hành đầu-cuối cho Hội viên, PT, Admin và Kiosk |
| `06` | [06-edge-cases.md](06-edge-cases.md) | Toàn bộ tình huống biên về xếp lịch, đồng thời, gói tập và điểm danh |

### Kiến trúc, Dữ liệu & Hợp đồng API
| # | Tài liệu | Nội dung Chính |
| --- | --- | --- |
| `07` | [07-architecture.md](07-architecture.md) | Kiến trúc phân tầng SPA + NestJS Modular Monolith + Dịch vụ AI Python cô lập |
| `08` | [08-data-model.md](08-data-model.md) | Sơ đồ ERD logic, các bảng, trường khóa, ràng buộc loại trừ GIST PostgreSQL & phiên bản hóa |
| `09` | [09-api-contract.md](09-api-contract.md) | Quy ước REST, bao lỗi chuẩn, idempotency và hướng dẫn OpenAPI `3.0.3` |

### UX Frontend, Phân quyền & Kiến trúc Giả lập
| # | Tài liệu | Nội dung Chính |
| --- | --- | --- |
| `10` | [10-route-map.md](10-route-map.md) | Bản đồ đầy đủ 37 route cho Công khai, Hội viên, PT, Admin và Kiosk |
| `11` | [11-permission-matrix.md](11-permission-matrix.md) | Ma trận phân quyền RBAC & mức đối tượng trên mọi vai trò và hành động |
| `12` | [12-design-system.md](12-design-system.md) | Token ngữ nghĩa, ánh xạ nhãn trạng thái, kiểu chữ và đặc tả bố cục |
| `13` | [13-component-spec.md](13-component-spec.md) | Đặc tả component UI dùng chung, lịch biểu, thẻ bộ giải và camera kiosk |
| `14` | [14-state-management.md](14-state-management.md) | Phân định sở hữu trạng thái giữa TanStack Query, RHF/Zod và Zustand tối giản |
| `15` | [15-mock-data-spec.md](15-mock-data-spec.md) | Handler MSW, dữ liệu tổng hợp, mô phỏng xung đột/timeout/sinh trắc học |

### Trí tuệ Cốt lõi, Bảo mật & Kiểm chứng
| # | Tài liệu | Nội dung Chính |
| --- | --- | --- |
| `16` | [16-scheduling-engine.md](16-scheduling-engine.md) | Mô hình toán học, `HC-01..20`, `SC-01..08`, Điểm Phù hợp, CP-SAT vs Greedy, đổi lịch động, danh sách chờ, 17 mã lý do |
| `17` | [17-face-recognition.md](17-face-recognition.md) | Vòng đời đồng thuận, đăng ký/xác minh 1:1, liveness, tách 4 tầng điểm danh, 21 tình huống biên, vệ sinh camera trình duyệt |
| `18` | [18-security-privacy.md](18-security-privacy.md) | Xác thực/JWT/Argon2id, RBAC + mức đối tượng, mã hóa sinh trắc học KMS, lưu ý tuân thủ NĐ 13/2023, nhật ký kiểm toán, CSP/XSS |
| `19` | [19-testing-strategy.md](19-testing-strategy.md) | Kim tự tháp kiểm thử 6 tầng, ánh xạ đủ 40 ca `TC-01..40`, `FE-01..16`, cổng chất lượng CI tương lai |

### Quản trị Triển khai, Truy vết & Công cụ
| # | Tài liệu | Nội dung Chính |
| --- | --- | --- |
| `20` | [20-implementation-plan.md](20-implementation-plan.md) | Lộ trình 12 giai đoạn (Phase 0–11) ánh xạ từ `PHASE-01..08` gốc |
| `21` | [21-acceptance-criteria.md](21-acceptance-criteria.md) | Tiêu chí Nghiệm thu đo lường được (`AC-01`..`AC-24`) truy vết về yêu cầu |
| `22` | [22-definition-of-done.md](22-definition-of-done.md) | Danh sách kiểm tra DoD chuẩn cho Phase 0, Frontend, NestJS và AI Python |
| `23` | [23-project-status.md](23-project-status.md) | Tiến độ từng giai đoạn, danh mục bàn giao và các điểm chặn hiện hành |
| `24` | [24-traceability-matrix.md](24-traceability-matrix.md) | Ma trận truy vết đầy đủ 129 yêu cầu (`OBJ..NFR` → `TC-01..40`) |
| `25` | [25-open-decisions.md](25-open-decisions.md) | Sổ đăng ký toàn bộ 12 Quyết định Mở (`OD-01`..`OD-12`) kèm mặc định mock |
| `26` | [26-coding-conventions.md](26-coding-conventions.md) | Chuẩn TS nghiêm ngặt, feature module React, NestJS, Python và Git Commit |
| `27` | [27-development-workflow.md](27-development-workflow.md) | Quy trình làm việc hằng ngày AI/con người & bàn giao Phase 8 → Phase 9 (`VITE_ENABLE_MSW=false`) |
| `28` | [28-skills-and-tools.md](28-skills-and-tools.md) | Môi trường đã xác minh, 7 skill ngoài + kiểm toán bảo mật, 6 skill nội bộ, công cụ MCP |
| — | [CHANGELOG.md](CHANGELOG.md) | Nhật ký thay đổi dự án theo dòng thời gian (chuẩn Keep a Changelog) |

---

## 2. Đặc tả Nguồn & Hồ sơ Quyết định Kiến trúc (ADR)

- **Đặc tả Gốc Nguyên văn:** [source/business-specification.md](source/business-specification.md) (trích xuất từ `Dac_ta_nghiep_vu_Smart_Gym.docx`)
- **Hồ sơ Quyết định Kiến trúc (`docs/decisions/`):**
  - [ADR-001-technology-stack.md](decisions/ADR-001-technology-stack.md)
  - [ADR-002-frontend-first.md](decisions/ADR-002-frontend-first.md)
  - [ADR-003-mock-api.md](decisions/ADR-003-mock-api.md)
  - [ADR-004-nestjs-backend.md](decisions/ADR-004-nestjs-backend.md)
  - [ADR-005-python-ai-services.md](decisions/ADR-005-python-ai-services.md)

---

## 3. Sơ đồ Kiến trúc & Quy trình Mermaid (`docs/diagrams/`)

- [system-context.mmd](diagrams/system-context.mmd) · [architecture.mmd](diagrams/architecture.mmd) · [use-case.mmd](diagrams/use-case.mmd) · [erd.mmd](diagrams/erd.mmd)
- [booking-state.mmd](diagrams/booking-state.mmd) · [booking-flow.mmd](diagrams/booking-flow.mmd) · [optimization-flow.mmd](diagrams/optimization-flow.mmd) · [rescheduling-flow.mmd](diagrams/rescheduling-flow.mmd)
- [face-enrollment-flow.mmd](diagrams/face-enrollment-flow.mmd) · [attendance-flow.mmd](diagrams/attendance-flow.mmd)

---

## 4. Hợp đồng, Đầu việc & Prompt Thực thi Từng Giai đoạn

- **Hợp đồng API:** [../contracts/openapi.yaml](../contracts/openapi.yaml) · [../contracts/README.md](../contracts/README.md)
- **Hệ thống Thiết kế & Hiến chương Kho mã:** [../DESIGN.md](../DESIGN.md) · [../AGENTS.md](../AGENTS.md)
- **Theo dõi Đầu việc:** [../tasks/CURRENT_TASK.md](../tasks/CURRENT_TASK.md) · [../tasks/BACKLOG.md](../tasks/BACKLOG.md) · [../tasks/TASK_TEMPLATE.md](../tasks/TASK_TEMPLATE.md) · [../tasks/completed/README.md](../tasks/completed/README.md)
- **Các Cột mốc (Milestones):** [M00](../tasks/milestones/M00-project-foundation.md) · [M01](../tasks/milestones/M01-frontend-foundation.md) · [M02](../tasks/milestones/M02-application-shell.md) · [M03](../tasks/milestones/M03-business-modules.md) · [M04](../tasks/milestones/M04-booking-system.md) · [M05](../tasks/milestones/M05-intelligent-scheduling.md) · [M06](../tasks/milestones/M06-face-attendance.md) · [M07](../tasks/milestones/M07-analytics.md) · [M08](../tasks/milestones/M08-frontend-qa.md) · [M09](../tasks/milestones/M09-nestjs-backend.md) · [M10](../tasks/milestones/M10-python-ai-services.md) · [M11](../tasks/milestones/M11-ml-enhancements.md)
- **Prompt Thực thi Giai đoạn:** [Phase 1](../prompts/phase-01-frontend-foundation.md) · [Phase 2](../prompts/phase-02-application-shell.md) · [Phase 3](../prompts/phase-03-business-modules.md) · [Phase 4](../prompts/phase-04-booking-system.md) · [Phase 5](../prompts/phase-05-intelligent-scheduling.md) · [Phase 6](../prompts/phase-06-face-attendance.md) · [Phase 7](../prompts/phase-07-analytics.md) · [Phase 8](../prompts/phase-08-quality-assurance.md) · [Phase 9](../prompts/phase-09-backend-integration.md)
