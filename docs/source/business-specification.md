# Source Business Specification — Smart Gym Management System

> **Source file:** Dac_ta_nghiep_vu_Smart_Gym.docx (extracted verbatim in Markdown for agent inspection and requirement traceability).
> **Note:** This file preserves the original specification faithfully. Architectural overrides (such as selecting **NestJS** instead of FastAPI as the main backend) and resolved/open decisions are documented separately in docs/decisions/ and docs/25-open-decisions.md.

TÀI LIỆU PHÂN TÍCH VÀ ĐẶC TẢ


# HỆ THỐNG QUẢN LÝ PHÒNG GYM THÔNG MINH

Smart Gym Management System – Intelligent Scheduling & Face Recognition

Phiên bản 1.0 | Bản đề xuất thiết kế nghiệp vụ

Trọng tâm: tối ưu lịch tập đa ràng buộc, tái xếp lịch động, xác thực khuôn mặt và điểm danh.

Tài liệu phục vụ phân tích yêu cầu, thiết kế phần mềm, phát triển và kiểm thử. Các chính sách và chỉ tiêu định lượng là đề xuất, chưa được xác nhận hoặc thực nghiệm.


# Mục lục

Trong Microsoft Word: chọn mục lục và Update Field để cập nhật số trang.


# I. Tổng quan hệ thống

Hai bài toán cốt lõi: Intelligent Scheduling – phân bổ lịch tối ưu giữa hội viên, PT và tài nguyên hữu hạn; Face Recognition Attendance – xác thực danh tính và điểm danh tự động. CRUD là nền tảng hỗ trợ.


| Mã | Quy tắc / chức năng |
| --- | --- |
| OBJ-01 | Giảm trùng lịch |
| OBJ-02 | Tối ưu thời gian PT |
| OBJ-03 | Tăng tỷ lệ đáp ứng nguyện vọng |
| OBJ-04 | Hạn chế quá tải |
| OBJ-05 | Tự động xử lý thay đổi và hủy lịch |
| OBJ-06 | Điểm danh khuôn mặt |
| OBJ-07 | Hạn chế gian lận |
| OBJ-08 | Dự báo nhu cầu |
| OBJ-09 | Đảm bảo công bằng |
| OBJ-10 | Giảm thao tác thủ công của admin |


| Hình thức | Đặc điểm |
| --- | --- |
| Free Training | Tự tập, không cần PT |
| Personal Training | Một hội viên với một PT |
| Group Training | Nhiều hội viên trong một lớp |

Giả định một chi nhánh ở MVP, có thể mở rộng nhiều chi nhánh. Gói tập có thời hạn, hạn mức PT hoặc quyền tham gia lớp. Các ngưỡng nghiệp vụ được cấu hình.

Luồng kiến trúc: Hội viên / PT / Admin → Web Application → Business API → Scheduling Engine hoặc Face Recognition → Database.


# II. Tác nhân và quyền nghiệp vụ


## Hội viên


| Mã | Quy tắc / chức năng |
| --- | --- |
| MEM-01 | Đăng ký, đăng nhập |
| MEM-02 | Quản lý hồ sơ |
| MEM-03 | Đăng ký và gia hạn gói |
| MEM-04 | Đăng ký khuôn mặt |
| MEM-05 | Khai báo mục tiêu |
| MEM-06 | Khai báo thời gian rảnh |
| MEM-07 | Chọn PT yêu thích |
| MEM-08 | Yêu cầu tự động xếp lịch |
| MEM-09 | Đặt lịch thủ công |
| MEM-10 | Xem lịch đề xuất |
| MEM-11 | Xác nhận hoặc từ chối |
| MEM-12 | Yêu cầu đổi lịch |
| MEM-13 | Hủy lịch |
| MEM-14 | Tham gia danh sách chờ |
| MEM-15 | Check-in khuôn mặt |
| MEM-16 | Check-out |
| MEM-17 | Xem lịch sử tập |
| MEM-18 | Đánh giá PT |
| MEM-19 | Nhận thông báo |
| MEM-20 | Khiếu nại điểm danh |
| MEM-21 | Rút đồng ý sinh trắc học |


## Huấn luyện viên


| Mã | Quy tắc / chức năng |
| --- | --- |
| PT-01 | Đăng nhập |
| PT-02 | Quản lý hồ sơ chuyên môn |
| PT-03 | Khai báo ca làm |
| PT-04 | Khai báo thời gian bận |
| PT-05 | Xin nghỉ phép |
| PT-06 | Xem lịch phân công |
| PT-07 | Xác nhận lịch |
| PT-08 | Từ chối có lý do |
| PT-09 | Yêu cầu đổi lịch |
| PT-10 | Xem hội viên phụ trách |
| PT-11 | Theo dõi tiến độ |
| PT-12 | Xác nhận hoàn thành |
| PT-13 | Báo cáo vắng mặt |
| PT-14 | Đề xuất lịch tiếp theo |
| PT-15 | Đăng ký dạy lớp nhóm |
| PT-16 | Xem tải công việc |
| PT-17 | Báo cáo sự cố |


## Admin


| Mã | Quy tắc / chức năng |
| --- | --- |
| ADM-01 | Quản lý hội viên |
| ADM-02 | Quản lý PT |
| ADM-03 | Quản lý gói |
| ADM-04 | Quản lý giao dịch |
| ADM-05 | Quản lý phòng |
| ADM-06 | Quản lý thiết bị |
| ADM-07 | Cấu hình giờ mở cửa |
| ADM-08 | Cấu hình quy tắc xếp lịch |
| ADM-09 | Khởi chạy tối ưu |
| ADM-10 | Phê duyệt lịch |
| ADM-11 | Điều chỉnh lịch |
| ADM-12 | Xử lý xung đột |
| ADM-13 | Duyệt nghỉ phép |
| ADM-14 | Quản lý camera |
| ADM-15 | Xử lý điểm danh bất thường |
| ADM-16 | Giải quyết khiếu nại |
| ADM-17 | Theo dõi công suất |
| ADM-18 | Theo dõi hiệu suất thuật toán |
| ADM-19 | Quản lý nhật ký |
| ADM-20 | Quản lý quyền |
| ADM-21 | Quản lý chính sách sinh trắc học |


## Hệ thống


| Mã | Quy tắc / chức năng |
| --- | --- |
| SYS-01 | Kiểm tra hiệu lực gói |
| SYS-02 | Kiểm tra xung đột |
| SYS-03 | Tính điểm phù hợp |
| SYS-04 | Tạo lịch tối ưu |
| SYS-05 | Tái tối ưu |
| SYS-06 | Phân bổ tài nguyên |
| SYS-07 | Xử lý danh sách chờ |
| SYS-08 | Nhận diện khuôn mặt |
| SYS-09 | Kiểm tra giả mạo |
| SYS-10 | Kiểm tra quyền vào |
| SYS-11 | Ghi điểm danh |
| SYS-12 | Phát hiện bất thường |
| SYS-13 | Gửi thông báo |
| SYS-14 | Hết hạn đề xuất |
| SYS-15 | Dự báo nhu cầu |
| SYS-16 | Phát hiện quá tải |
| SYS-17 | Tính KPI |
| SYS-18 | Đồng bộ khi mất mạng |
| SYS-19 | Ghi nhật ký |

Trong UML, System không là tác nhân bên ngoài chính nó; có thể biểu diễn Automation Service / Scheduler Worker như tác nhân bên ngoài ứng dụng quản lý chính.


# III. Phân hệ chức năng


| Module | Nội dung |
| --- | --- |
| 01. Tài khoản | Xác thực, phân quyền |
| 02. Hội viên | Gói tập, mục tiêu, sở thích |
| 03. PT | Chuyên môn, ca làm |
| 04. Tài nguyên | Phòng, thiết bị |
| 05. Tối ưu lịch | Constraint Solver, Matching |
| 06. Khuôn mặt | Recognition, Liveness |
| 07. Biến động lịch | Rescheduling, Waiting List |
| 08. Điểm danh | Check-in, check-out |
| 09. Dự báo | Machine Learning |
| 10. Báo cáo | KPI, Audit Log |


# IV. Hội viên và gói tập


| Trạng thái | Ý nghĩa |
| --- | --- |
| PENDING | Chưa kích hoạt |
| ACTIVE | Đang hoạt động |
| EXPIRED | Hết hạn |
| FROZEN | Bảo lưu |
| SUSPENDED | Đình chỉ |
| TERMINATED | Chấm dứt |

PENDING → ACTIVE → EXPIRED; ACTIVE ↔ FROZEN; ACTIVE → SUSPENDED hoặc TERMINATED. Gia hạn có thể khôi phục quyền sử dụng nếu đủ điều kiện.


| Mã | Quy tắc / chức năng |
| --- | --- |
| BR-M-01 | Có quyền sử dụng tại toàn bộ thời gian buổi tập |
| BR-M-02 | Gói hỗ trợ đúng loại hình |
| BR-M-03 | Không vượt lượt PT khả dụng |
| BR-M-04 | Giữ lượt khi đặt |
| BR-M-05 | Khấu trừ khi hoàn thành hoặc phạt hợp lệ |
| BR-M-06 | Hủy đúng hạn hoàn lượt |
| BR-M-07 | Không sử dụng khi bảo lưu |
| BR-M-08 | Đình chỉ không đặt lịch hoặc vào gym |
| BR-M-09 | Không khấu trừ hai lần |
| BR-M-10 | Thay đổi giá không ảnh hưởng giao dịch cũ |


| Tình huống | Hướng xử lý |
| --- | --- |
| Gói còn hạn hôm nay nhưng hết hạn ngày tập | Không xác nhận nếu chưa có quyền vào ngày tập |
| Hết hạn giữa buổi | Kiểm tra bao phủ toàn bộ buổi |
| Một lượt, hai yêu cầu đồng thời | Transaction và khóa hạn mức |
| Hai gói cùng lúc | Ưu tiên gói phù hợp sắp hết hạn |
| Bảo lưu khi có lịch | Hủy hoặc đề xuất chuyển lịch |
| Thanh toán thành công nhưng mất mạng | Đối soát, không tạo trùng |
| Gói bị thu hồi | Rà soát lịch tương lai, thông báo |
| Xóa tài khoản còn lịch | Xử lý lịch và nghĩa vụ trước khi đóng |


# V. Huấn luyện viên

Hồ sơ: chuyên môn, kinh nghiệm, chứng chỉ, đối tượng và mục tiêu hỗ trợ, ca làm, giới hạn giờ/ngày và tuần, nghỉ giữa buổi, số buổi liên tục, đánh giá, chi nhánh. Ví dụ 8 giờ/ngày, 40 giờ/tuần, nghỉ 15 phút, tối đa 3 buổi liên tục (đề xuất).


| Mã | Quy tắc / chức năng |
| --- | --- |
| BR-T-01 | Không trùng lịch |
| BR-T-02 | Trong ca làm hợp lệ |
| BR-T-03 | Không vượt giới hạn giờ |
| BR-T-04 | Đảm bảo nghỉ giữa buổi |
| BR-T-05 | Không phân công khi nghỉ phép |
| BR-T-06 | Đủ chuyên môn bắt buộc |
| BR-T-07 | Có thời gian di chuyển chi nhánh |
| BR-T-08 | Không tự ý xóa lịch xác nhận |
| BR-T-09 | Kiểm tra tác động khi đổi ca |
| BR-T-10 | Loại PT ngừng làm khỏi lần xếp tiếp |


| Tình huống | Hướng xử lý |
| --- | --- |
| PT nghỉ ốm | Tìm PT thay thế hoặc đổi giờ |
| Xin nghỉ khi có 10 lịch | Hiển thị tác động trước khi duyệt |
| Đổi chuyên môn | Đánh giá lại lịch tương lai |
| Hết hạn chứng chỉ | Ngừng phân công buổi cần chứng chỉ |
| Từ chối liên tục | Ghi lý do và cảnh báo admin |
| Đến muộn | Ghi sự cố, đề xuất kéo dài hoặc đổi nếu khả thi |
| Hai ca trong ngày | Chỉ xếp trong hợp khoảng hợp lệ |
| Nghỉ giữa ca | Đánh dấu không khả dụng |


# VI. Xếp lịch thông minh

Multi-Constraint Gym Scheduling Optimization Problem. Đầu vào: hội viên, PT, thời gian, phòng, thiết bị, yêu cầu và quy tắc. Đầu ra: lịch khả thi tốt nhất tìm được, lý do yêu cầu chưa được đáp ứng. Quy mô giả lập: 500 hội viên, 20 PT, 5 phòng, 64 khung giờ/ngày, chu kỳ 7 ngày, 1.500 yêu cầu/tuần.


## Dữ liệu yêu cầu


| Thuộc tính | Ví dụ |
| --- | --- |
| Mục tiêu | Tăng cơ |
| Số buổi | 3/tuần |
| Thời lượng | 60 phút |
| Ngày rảnh | Thứ 2, 4, 6 |
| Khoảng rảnh | 17:00–21:00 |
| Giờ ưu tiên | 18:00–19:00 |
| PT yêu thích | PT A |
| Chấp nhận thay PT | Có |
| Chấp nhận ngoài giờ ưu tiên | Có, trong khoảng rảnh |
| Khoảng cách giữa buổi | 24 giờ |
| Loại hình | PT |
| Chi nhánh | A |

Thời gian rảnh là điều kiện bắt buộc; giờ yêu thích là ưu tiên mềm.


## Ràng buộc cứng


| Mã | Quy tắc / chức năng |
| --- | --- |
| HC-01 | Không trùng lịch hội viên |
| HC-02 | Không trùng lịch PT |
| HC-03 | Trong giờ mở cửa |
| HC-04 | Trong thời gian rảnh hội viên |
| HC-05 | Trong ca PT |
| HC-06 | Gói hợp lệ |
| HC-07 | Không vượt lượt |
| HC-08 | Không vượt sức chứa |
| HC-09 | Không vượt thiết bị đã dành |
| HC-10 | Đủ chuyên môn |
| HC-11 | Đủ nghỉ PT |
| HC-12 | Không vượt giờ làm |
| HC-13 | Không xếp khi nghỉ phép |
| HC-14 | Không dùng phòng bảo trì |
| HC-15 | Không tự đổi lịch khóa |
| HC-16 | Đủ thời gian di chuyển |
| HC-17 | Không xếp quá khứ |
| HC-18 | Đủ thời lượng tối thiểu |
| HC-19 | Đủ khoảng nghỉ bắt buộc hội viên |
| HC-20 | Không thay PT nếu chưa được đồng ý |


## Ràng buộc mềm


| Mã | Mục tiêu | Trọng số |
| --- | --- | --- |
| SC-01 | Giờ yêu thích | 25 |
| SC-02 | PT yêu thích | 20 |
| SC-03 | Phù hợp chuyên môn nâng cao | 20 |
| SC-04 | Cân bằng tải PT | 10 |
| SC-05 | Giảm thời gian chờ PT | 5 |
| SC-06 | Phân bổ đều trong tuần | 5 |
| SC-07 | Hạn chế giờ cao điểm | 5 |
| SC-08 | Hạn chế đổi lịch | 10 |


## Mô hình toán học

M, P, T, R, Q lần lượt là tập hội viên, PT, khung giờ, phòng và yêu cầu. x(q,p,t,r) ∈ {0,1}: bằng 1 nếu yêu cầu q được phân công cho PT p, bắt đầu tại t, phòng r. u(q) ∈ {0,1}: yêu cầu chưa được xếp.

∀q: Σ(p,t,r) x(q,p,t,r) + u(q) = 1.

∀p,s: Σ(q,t,r): s∈I(q,t) x(q,p,t,r) ≤ 1. I(q,t) là khoảng chiếm dụng, bao gồm thời gian nghỉ nếu áp dụng. Ràng buộc tương tự cho hội viên; dùng giới hạn sức chứa cho phòng và thiết bị.

max Z = αS + βP + γF − δC − λU, với S: hài lòng; P: phù hợp; F: công bằng; C: chi phí thay đổi/tài nguyên; U: số yêu cầu chưa xếp.

Ưu tiên tối ưu từ điển: tối đa số yêu cầu được đáp ứng trước, sau đó mới tối ưu sở thích, công bằng và chi phí. Không vi phạm ràng buộc cứng để cải thiện điểm.


## Lựa chọn thuật toán


| Thuật toán | Vai trò / giới hạn |
| --- | --- |
| Greedy | Baseline nhanh, dễ tối ưu cục bộ |
| Backtracking | Nghiệm chính xác ở quy mô nhỏ, chi phí lớn |
| Hungarian | Ghép cặp đơn giản, khó mô hình nhiều ràng buộc |
| Genetic Algorithm | Linh hoạt, không đảm bảo tối ưu toàn cục |
| Simulated Annealing | Thoát tối ưu cục bộ, phụ thuộc tham số |
| MILP | Mô hình toán rõ, có thể tốn tài nguyên |
| CP-SAT | Thuật toán chính, phù hợp biến rời rạc và lịch |

Đề xuất Google OR-Tools CP-SAT. Tối ưu lịch là tối ưu hóa tổ hợp; ML hỗ trợ dự báo và chấm điểm, không thay thế kiểm tra ràng buộc.


## Ví dụ Greedy và CP-SAT


| Hội viên | Thời gian rảnh | PT ưu tiên |
| --- | --- | --- |
| M1 | 17–19h | PT1 |
| M2 | 17–18h | PT1 |
| M3 | 18–19h | PT2 |

Greedy có thể xếp M1 vào 17h và M3 vào 18h, khiến M2 mất cơ hội với PT1. Phương án tối ưu: M2–PT1 lúc 17h, M1–PT1 lúc 18h, M3–PT2 lúc 18h. Giả định buổi 60 phút và không yêu cầu nghỉ giữa hai buổi.


## Matching Score

Score = 0,35 × chuyên môn + 0,30 × thời gian + 0,15 × PT yêu thích + 0,10 × đánh giá + 0,10 × khả dụng. Mỗi thành phần 0–100. Ví dụ 90, 80, 100, 90, 60 cho kết quả 85,5/100. Chỉ chấm ứng viên đã thỏa điều kiện cứng.


# VII. Quy trình xếp lịch tự động

UC-SCH-01. Tác nhân: hội viên; phụ: PT, System. Tiền điều kiện: tài khoản hoạt động, gói hợp lệ. Đầu vào: số buổi, thời gian, mục tiêu, sở thích. Đầu ra: lịch đề xuất hoặc lý do chưa xếp.

Gửi yêu cầu → kiểm tra dữ liệu → tạo ứng viên khả thi → CP-SAT → tạo đề xuất → giữ chỗ có thời hạn → xác nhận các bên → kiểm tra lần cuối và giữ lượt → công bố lịch. Nếu không có phương án, giải thích và đề xuất danh sách chờ.


| Tình huống | Hướng xử lý |
| --- | --- |
| Không có PT yêu thích | Thay PT nếu được phép |
| Không có giờ yêu thích | Tìm giờ khác trong khoảng rảnh |
| Chỉ đáp ứng 2/3 buổi | Trả lịch một phần và yêu cầu chưa xếp |
| Không có phòng | Đề xuất phòng/giờ khác |
| Hội viên từ chối | Thu hồi giữ chỗ |
| PT từ chối | Tìm phương án thay thế |
| Hết hạn xác nhận | Giải phóng tài nguyên |
| Lịch vừa được đặt | Kiểm tra lại và tối ưu cục bộ |
| Solver hết thời gian | Trả nghiệm khả thi tốt nhất nếu có |
| Chưa tìm được nghiệm | Giữ lịch cũ và thông báo đúng trạng thái |
| Dữ liệu thay đổi | Kiểm tra phiên bản trước công bố |
| Yêu cầu gửi trùng | Trả yêu cầu đã tồn tại |
| Lỗi giữa xác nhận | Rollback hoặc phục hồi |

Phân biệt OPTIMAL, FEASIBLE, INFEASIBLE, UNKNOWN và MODEL_INVALID; không tuyên bố vô nghiệm khi chỉ hết thời gian.


# VIII. Vòng đời lịch tập


| Từ | Sang | Điều kiện |
| --- | --- | --- |
| REQUESTED | PROPOSED | Có phương án |
| REQUESTED | WAITLISTED | Chưa có phương án |
| PROPOSED | CONFIRMED | Đủ xác nhận và tài nguyên |
| PROPOSED | EXPIRED | Hết hạn |
| CONFIRMED | CHECKED_IN | Điểm danh buổi hợp lệ |
| CONFIRMED | CANCELLED | Hủy hợp lệ |
| CONFIRMED | NO_SHOW | Quá hạn và xác minh |
| CONFIRMED | RESCHEDULE | Yêu cầu đổi |
| CHECKED_IN | IN_PROGRESS | PT bắt đầu |
| IN_PROGRESS | COMPLETED | PT hoàn thành |
| RESCHEDULE | PROPOSED | Có lịch thay thế |
| WAITLISTED | PROPOSED | Có chỗ phù hợp |

Mỗi chuyển trạng thái phải qua nghiệp vụ kiểm tra quyền, điều kiện và audit log. Không cho sửa status trực tiếp. Yêu cầu đổi lịch nên là thực thể riêng để giữ lịch cũ cho đến khi chuyển thành công.


# IX. Tái tối ưu lịch động

Kích hoạt khi PT nghỉ, hội viên hủy, phòng bảo trì, thiết bị hỏng, giờ mở cửa đổi, thời gian rảnh đổi, PT mới hoặc quá tải. Chỉ xét vùng bị ảnh hưởng trước; ưu tiên ổn định lịch xác nhận.

min C = w₁N(đổi giờ) + w₂N(đổi PT) + w₃N(đổi phòng) + w₄N(hủy lịch).

Thứ tự: giữ nguyên → đổi phòng → đổi PT cùng giờ nếu được phép → giờ gần nhất → ngày khác → hủy, hoàn lượt và danh sách chờ nếu không khả thi.


| Hội viên | Lịch cũ | Phương án mới |
| --- | --- | --- |
| M01 | 08h PT A | 08h PT B |
| M02 | 09h PT A | 09h PT C |
| M03 | 10h PT A | 11h PT B |
| M04 | 11h PT A | Ngày mai |
| M05 | 12h PT A | Danh sách chờ |


| Thời gian trước buổi | Chính sách đề xuất |
| --- | --- |
| Trên 48 giờ | Có thể đề xuất tối ưu lại |
| 24–48 giờ | Hạn chế thay đổi |
| 2–24 giờ | Chỉ thay đổi khi cần thiết |
| Dưới 2 giờ | Khóa, xử lý ngoại lệ |
| Đang diễn ra | Không tái xếp |

Không tự xác nhận thay đổi cần sự đồng ý. Lịch khóa không còn an toàn/khả thi phải chuyển xử lý sự cố thay vì giữ nguyên giả tạo.


# X. Danh sách chờ

Priority = w₁W + w₂E + w₃F + w₄P; W: thời gian chờ, E: quyền tập sắp hết hạn, F: mức độ chưa được đáp ứng, P: ưu tiên dịch vụ hợp lệ. Khi có chỗ, lọc ràng buộc cứng, tính điểm, giữ chỗ tạm và thông báo; quá hạn chuyển người tiếp theo.


| Tình huống | Hướng xử lý |
| --- | --- |
| Cùng điểm | Ưu tiên chờ lâu hơn rồi ID ổn định |
| Hết hạn gói | Tạm ngừng xét |
| Đã có lịch khác | Kiểm tra trùng |
| Nhiều chỗ trống | Tối ưu ghép đồng thời |
| Không phản hồi | Hết hạn giữ chỗ |
| Liên tục bị bỏ qua | Tăng ưu tiên theo thời gian chờ |
| Hai đề xuất đồng thời | Giới hạn đề xuất, kiểm tra hạn mức |
| Admin đặt vào chỗ giữ | Từ chối hoặc thu hồi theo quy trình |


# XI. Nhận diện khuôn mặt


| Khái niệm | Ý nghĩa |
| --- | --- |
| Detection | Phát hiện mặt |
| Alignment | Căn chỉnh |
| Embedding | Vector đặc trưng |
| Verification 1:1 | Xác thực danh tính khai báo |
| Identification 1:N | Tìm trong tập người dùng |
| Liveness | Kiểm tra người thật hiện diện |
| Attendance Validation | Kiểm tra quyền điểm danh |

Ưu tiên 1:1 kết hợp mã hội viên/QR để giảm rủi ro nhận nhầm; 1:N là phương án mở rộng có kiểm soát. Không quét người qua đường hoặc người chưa đồng ý.

UC-FACE-01: xác thực tài khoản → thông báo mục đích và đồng ý → thu nhận khuôn mặt → chất lượng/liveness → căn chỉnh → embedding → lưu an toàn → kích hoạt.


| Tình huống | Hướng xử lý |
| --- | --- |
| Không có mặt | Điều chỉnh camera |
| Nhiều mặt | Chỉ một người trong khung |
| Ánh sáng yếu hoặc ảnh mờ | Cải thiện điều kiện, chụp lại |
| Mặt bị che | Điều chỉnh hoặc dùng phương thức khác |
| Ảnh/video giả | Từ chối khi liveness thất bại |
| Mặt giống tài khoản khác | Xác minh thủ công, không hợp nhất |
| Đăng ký lại | Xác thực, thu hồi mẫu cũ |
| Mất mạng | Không kích hoạt mẫu chưa hoàn chỉnh |
| Không đồng ý | Điểm danh thay thế |


| Công đoạn | Đề xuất |
| --- | --- |
| Detection | RetinaFace / MTCNN |
| Alignment | Facial landmarks |
| Embedding | ArcFace / FaceNet pretrained |
| Matching | Cosine similarity |
| Liveness | Passive anti-spoofing và thử thách khi cần |
| Vector search | FAISS / pgvector |
| Xử lý ảnh | OpenCV |

CosineSimilarity(A,B) = (A·B)/(‖A‖‖B‖). Ví dụ ngưỡng thấp 0,55 và cao 0,75: dưới ngưỡng thấp từ chối; giữa hai ngưỡng xác minh bổ sung; từ ngưỡng cao và liveness đạt thì xác thực danh tính, chưa cấp quyền vào. Ngưỡng chỉ minh họa, cần hiệu chỉnh thực nghiệm. Với 1:N, xét cả chênh lệch hai ứng viên đầu.


# XII. Điểm danh tự động

UC-ATT-01: camera → chất lượng/liveness → xác thực → trạng thái tài khoản → gói và chi nhánh → giờ mở cửa/công suất → chống trùng → ghi lượt vào → kiểm tra buổi tập tương ứng.


| Tiêu chí | Gym Attendance | Session Attendance |
| --- | --- | --- |
| Mục đích | Vào/ra gym | Tham gia buổi tập |
| Cần lịch | Không nhất thiết | Có |
| Trừ lượt PT | Không | Khi đủ điều kiện |
| Dữ liệu | Check-in/out | Present, Late, Absent |

Hội viên vào gym lúc 16h có lịch PT 18h không mặc nhiên được đánh dấu tham gia PT. Ví dụ cửa sổ buổi 18h: trước 17:45 quá sớm; 17:45–18:05 đúng giờ; sau 18:05 đến 18:15 muộn; sau 18:15 xác minh.


| Tình huống | Hướng xử lý |
| --- | --- |
| Nhận diện đúng, gói hết hạn | Từ chối quyền vào |
| Tài khoản đình chỉ | Từ chối |
| Quét liên tiếp | Không tạo lượt trùng |
| Chưa check-out | Xác định lượt đang mở |
| Đến quá sớm | Cho vào nếu hợp lệ, chưa điểm danh PT |
| Đến muộn | LATE hoặc xác minh |
| Sai chi nhánh | Kiểm tra quyền |
| Không có lịch PT | Chỉ ghi lượt vào |
| Camera hỏng | QR hoặc thủ công |
| Nhiều người trước camera | Quét lại |
| Nhận diện nhầm | Khiếu nại và điều chỉnh có audit |
| Ảnh in/màn hình | Kiểm tra liveness |
| Sinh đôi | Xác minh bổ sung |
| Ngoại hình thay đổi | Đăng ký lại |
| Mất mạng | Phương thức dự phòng |
| Mất điện | Phục hồi từ nhật ký |
| Gym đầy | Hàng chờ vào cửa |
| Nhiều lịch trong ngày | Chỉ điểm danh buổi tương ứng |
| PT vắng mặt | Ghi nhận hội viên, không phạt |
| Rời trước giờ PT | Không đánh dấu tham gia |
| Rút đồng ý | Ngừng nhận diện |
| Lệch giờ camera | Giờ máy chủ hoặc thiết bị xác thực |


# XIII. Hủy, đổi lịch và hoàn lượt


| Thời điểm | Hội viên hủy | PT hủy |
| --- | --- | --- |
| Trước 24h | Hoàn lượt | Hoàn lượt |
| 2–24h | Theo chính sách | Hoàn lượt |
| Dưới 2h | Có thể mất lượt | Hoàn lượt |
| No-show | Có thể mất lượt | Không trừ hội viên |
| Gym đóng đột xuất | Hoàn lượt | Hoàn lượt |

Đổi lịch an toàn: giữ lịch cũ → tìm và giữ lịch mới tạm thời → xác nhận → chuyển lịch và giải phóng lịch cũ trong một giao dịch. Không giữ thêm lượt PT vĩnh viễn khi đang đổi cùng một buổi.


| Tình huống | Hướng xử lý |
| --- | --- |
| Đổi nhiều lần | Giới hạn theo chính sách |
| Gói hết hạn ngày mới | Từ chối |
| Đổi đồng thời PT xin nghỉ | Kiểm tra phiên bản |
| Hủy đang check-in | Xác minh trạng thái |
| Hai bên hủy đồng thời | Một giao dịch, ghi cả sự kiện |
| Hủy lại sau hoàn lượt | Không hoàn lần hai |
| Buổi hoàn thành muốn hủy | Khiếu nại |
| Lịch cũ không hợp lệ khi đổi thất bại | Xử lý sự cố và hoàn lượt nếu cần |


# XIV. Phòng và thiết bị

Phòng có sức chứa, loại, giờ khả dụng, trạng thái, thiết bị và chi nhánh. Lớp nhóm chiếm dụng phòng theo sức chứa; PT có thể dùng chung khu vực nếu đủ công suất. Phân biệt thiết bị đặt trước và dùng chung.


| Tình huống | Hướng xử lý |
| --- | --- |
| 19/20 chỗ | Chỉ thêm một |
| Hai người đặt chỗ cuối | Một giao dịch thành công |
| Thiết bị hỏng | Thay thế hoặc tái xếp |
| Phòng đóng khi đang tập | Ưu tiên an toàn |
| Giảm sức chứa | Kiểm tra lịch tương lai |
| Thiết bị chuyển chi nhánh | Cập nhật vị trí và khả dụng |
| Lớp quá ít người | Hủy/gộp theo chính sách và thông báo |
| Tự tập gây quá tải | Kiểm soát công suất cửa vào |


# XV. Machine Learning mở rộng


| Bài toán | Đầu vào / phương pháp / đầu ra |
| --- | --- |
| Occupancy Prediction | Ngày, giờ, lịch đặt, check-in, ngày lễ → Random Forest/XGBoost/LightGBM hoặc chuỗi thời gian → số người dự kiến |
| No-show Prediction | Tỷ lệ tham gia, hủy, thời gian đặt trước, sở thích, lịch sử vắng, phản hồi → Logistic Regression baseline, Random Forest/XGBoost → xác suất vắng |
| Trainer Recommendation | Mục tiêu, chuyên môn, thời gian, đánh giá → content-based; hybrid khi đủ dữ liệu → điểm gợi ý |

Dự báo hỗ trợ điểm mềm của CP-SAT. Không vượt sức chứa thực tế hoặc tự hủy/từ chối chỉ dựa vào dự báo vắng mặt. Dữ liệu ML phải được thu thập hợp lệ, chia tập theo thời gian để tránh rò rỉ.


# XVI. Cơ sở dữ liệu


| Nhóm | Bảng đề xuất |
| --- | --- |
| Tài khoản | users, roles, permissions |
| Hội viên | members, member_preferences, member_availabilities, fitness_goals |
| Gói | membership_plans, subscriptions, credit_transactions, payments |
| PT | trainers, trainer_specializations, trainer_shifts, trainer_leaves, trainer_reviews |
| Tài nguyên | branches, rooms, equipment, resource_unavailability |
| Lịch | scheduling_requests, sessions, session_participants, resource_reservations, booking_holds, schedule_versions, schedule_changes, waiting_list, optimization_runs, optimization_results |
| Khuôn mặt | face_templates, biometric_consents, recognition_events, camera_devices |
| Điểm danh | gym_attendances, session_attendances, attendance_disputes |
| Hệ thống | notifications, audit_logs, system_settings |
| ML | occupancy_predictions, no_show_predictions, model_versions |

Quan hệ khái niệm: users → members/trainers; members → subscriptions/requests/face_templates; trainers → shifts/sessions; rooms → sessions; sessions ↔ members qua session_participants; sessions → resource_reservations/session_attendances.


| Bảng | Trường cốt lõi |
| --- | --- |
| sessions | id UUID, trainer_id nullable, room_id, branch_id, session_type, start_time/end_time TIMESTAMPTZ, capacity, status, source, optimization_run_id, is_locked, version, created_at, updated_at |
| optimization_runs | id, algorithm, input_version, objective_weights, solver_status, execution_time_ms, objective_value, best_bound, scheduled_requests, unscheduled_requests, hard_violations, created_at |
| face_templates | id, member_id, embedding được bảo vệ, model_version, quality_score, consent_id, status, created_at, expires_at |

Đây là mô hình logic, chưa phải ERD vật lý hoặc DDL hoàn chỉnh.


# XVII. Đồng thời và nhất quán

Hai hội viên đặt cùng PT lúc 18h: server khóa tài nguyên và hạn mức, kiểm tra lại trong transaction, chỉ một giao dịch thành công. PostgreSQL có thể dùng exclusion constraint để ngăn chồng lấn khoảng thời gian PT. Dùng khoảng [start,end) và bổ sung thời gian đệm khi cần.

Idempotency bắt buộc cho thanh toán, check-in, hủy, xác nhận, hoàn thành và thông báo. Không trừ/hoàn lượt hai lần.

Solver chạy trên snapshot; trước khi áp dụng kiểm tra phiên bản, tái xác thực các tài nguyên liên quan. Không ghi đè trực tiếp lịch đang hoạt động. Kết hợp optimistic locking, transactional outbox và retry có giới hạn.


# XVIII. Bảo mật và quyền riêng tư


| Yêu cầu | Giải pháp |
| --- | --- |
| Xác thực | JWT hoặc session an toàn |
| Phân quyền | RBAC và kiểm tra quyền trên từng đối tượng |
| Mật khẩu | Argon2id/bcrypt |
| Truyền dữ liệu | HTTPS |
| Sinh trắc học | Mã hóa, phân quyền, giới hạn lưu |
| Ảnh gốc | Không lưu mặc định |
| Đồng ý | Mục đích, thời điểm, phiên bản chính sách |
| Rút đồng ý | Vô hiệu hóa mẫu, xóa theo chính sách hợp lệ |
| Nhật ký | Ghi truy cập và thay đổi, không ghi embedding thô |
| Camera | Xác thực thiết bị |
| Chống giả mạo | Liveness |
| Thử liên tục | Rate limiting |
| Dự phòng | QR hoặc xác minh thủ công |
| Huấn luyện | Không tự ý dùng dữ liệu hội viên |

Embedding vẫn là dữ liệu sinh trắc học. Cần rà soát nghĩa vụ pháp lý hiện hành tại Việt Nam trước vận hành; tài liệu này không xác nhận tuân thủ pháp luật.


# XIX. Yêu cầu phi chức năng


| Mã | Yêu cầu | Mục tiêu đề xuất |
| --- | --- | --- |
| NFR-01 | API | P95 < 500 ms |
| NFR-02 | Nhận diện | P95 < 2 giây |
| NFR-03 | Tối ưu tuần | < 60 giây trên bộ dữ liệu mục tiêu |
| NFR-04 | Tái tối ưu cục bộ | < 10 giây |
| NFR-05 | Vi phạm cứng | 0 |
| NFR-06 | Truy vết | Mọi thay đổi quan trọng |
| NFR-07 | Nhất quán | Không trùng tài nguyên |
| NFR-08 | Mở rộng | Nhiều chi nhánh |
| NFR-09 | Khôi phục | Backup và phục hồi |
| NFR-10 | Giải thích | Lý do xếp/không xếp |
| NFR-11 | Công bằng | Theo dõi mức đáp ứng |
| NFR-12 | Sử dụng | Responsive web |
| NFR-13 | Bảo trì | Tách module |

Chỉ tiêu là mục tiêu thiết kế, chưa benchmark.


# XX. Đánh giá thuật toán

Scheduling Success Rate = số yêu cầu được xếp / tổng yêu cầu × 100%. Trainer Utilization = giờ phân công / giờ khả dụng × 100%. Theo dõi thêm vi phạm cứng, hài lòng, phương sai tải, thời gian chờ, thời gian chạy, chi phí tái xếp, độ ổn định, optimality gap.


| Thuật toán | Tỷ lệ xếp (%) | Hài lòng (%) |
| --- | --- | --- |
| Greedy | 72 | 65 |
| Genetic | 89 | 81 |
| CP-SAT | 96 | 92 |

Số liệu trên hoàn toàn giả lập để minh họa báo cáo, không phải thực nghiệm. So sánh cùng dữ liệu, ràng buộc và giới hạn thời gian.


| Chỉ số khuôn mặt | Ý nghĩa |
| --- | --- |
| FAR | Tỷ lệ chấp nhận nhầm trên thử không khớp |
| FRR | Tỷ lệ từ chối nhầm trên thử hợp lệ |
| TAR | Tỷ lệ chấp nhận đúng |
| EER | Điểm FAR = FRR |
| Rank-1 Accuracy | Ứng viên đầu tiên đúng |
| Latency | Độ trễ nhận diện |
| APCER | Mẫu giả được nhận là thật |
| BPCER | Mẫu thật bị nhận là giả |

Kiểm thử đa dạng ánh sáng, góc mặt, camera, nhóm người dùng; không chỉ ảnh lý tưởng.


# XXI. Test case nghiệp vụ


| ID | Kịch bản | Kết quả mong đợi |
| --- | --- | --- |
| TC-01 | Hai hội viên đặt cùng PT và giờ | Một lịch hợp lệ |
| TC-02 | Hai buổi chồng lấn | Phát hiện xung đột |
| TC-03 | Hết lượt PT | Không xác nhận |
| TC-04 | Gói hết hạn ngày tập | Từ chối |
| TC-05 | PT nghỉ phép | Không phân công |
| TC-06 | Vượt giờ tối đa | Không phân công |
| TC-07 | Thiếu nghỉ giữa buổi | Không phân công |
| TC-08 | Không có phương án | Giải thích, danh sách chờ |
| TC-09 | Solver hết thời gian | Trạng thái chính xác |
| TC-10 | PT nghỉ sau công bố | Tái tối ưu liên quan |
| TC-11 | Lịch khóa | Không tự ý đổi |
| TC-12 | Phòng bảo trì | Không phân bổ |
| TC-13 | Lớp đầy | Không thêm |
| TC-14 | Hai người đặt chỗ cuối | Một thành công |
| TC-15 | Hủy hai lần | Hoàn một lần |
| TC-16 | Đổi thất bại | Giữ lịch cũ nếu hợp lệ |
| TC-17 | Snapshot cũ | Kiểm tra lại trước công bố |
| TC-18 | Quét mặt đúng | Kiểm tra quyền vào |
| TC-19 | Người lạ | Từ chối/xác minh |
| TC-20 | Ảnh giả | Không cấp quyền nếu liveness thất bại |
| TC-21 | Mặt đúng, gói hết hạn | Từ chối |
| TC-22 | Quét liên tục | Không điểm danh trùng |
| TC-23 | Nhiều mặt | Quét lại |
| TC-24 | Camera mất kết nối | Dự phòng |
| TC-25 | Đến muộn | LATE theo chính sách |
| TC-26 | PT vắng | Không phạt hội viên |
| TC-27 | Chưa check-out | Xử lý lượt mở |
| TC-28 | Hai điểm mặt gần nhau | Xác minh bổ sung |
| TC-29 | Rút đồng ý | Vô hiệu hóa mẫu |
| TC-30 | API vượt quyền | Từ chối, log |
| TC-31 | Mất điện giữa giao dịch | Không dữ liệu dở dang |
| TC-32 | Thanh toán gửi lại | Không trùng |
| TC-33 | Lịch qua 00:00 | Tính đúng khoảng |
| TC-34 | PT hai chi nhánh | Đủ thời gian di chuyển |
| TC-35 | Liên tục không được xếp | Cơ chế công bằng |
| TC-36 | ML thiếu dữ liệu | Baseline hoặc quy tắc |
| TC-37 | Nâng cấp model mặt | Kiểm tra tương thích/đăng ký lại |
| TC-38 | Admin sửa gây xung đột | Từ chối |
| TC-39 | Giữ chỗ hết hạn khi xác nhận | Kiểm tra lại |
| TC-40 | Dự báo công suất sai | Vẫn tuân thủ sức chứa |


# XXII. Kiến trúc công nghệ

Modular Monolith kết hợp Python AI Worker; không cần microservices toàn bộ ở giai đoạn đầu. Web React/Next.js và camera kiosk → FastAPI → PostgreSQL + pgvector, Redis/Celery → Python workers (CP-SAT, ArcFace/ONNX, ML).


| Thành phần | Công nghệ |
| --- | --- |
| Frontend | ReactJS / Next.js |
| Backend | FastAPI |
| Database / ORM | PostgreSQL / SQLAlchemy |
| Migration | Alembic |
| Cache / Queue | Redis / Celery |
| Optimization | Google OR-Tools CP-SAT |
| ML | Scikit-learn, XGBoost |
| Vision | OpenCV, ArcFace / FaceNet, ONNX Runtime |
| Vector | pgvector |
| Realtime | WebSocket |
| Auth | JWT |
| API docs | OpenAPI / Swagger |
| Test | Pytest |
| Deployment | Docker, Docker Compose, Nginx |


# XXIII. Màn hình website


| Hội viên | PT | Admin |
| --- | --- | --- |
| Dashboard | Dashboard | Dashboard tổng quan |
| Gói tập | Lịch làm việc | Hội viên / PT / gói |
| Thời gian rảnh, mục tiêu | Ca làm, nghỉ phép | Tài nguyên |
| Xếp lịch thông minh | Hội viên phụ trách | Lịch toàn hệ thống |
| Lịch cá nhân, đổi lịch | Xác nhận lịch | Trung tâm tối ưu |
| Danh sách chờ | Điểm danh | Cấu hình và so sánh thuật toán |
| Đăng ký khuôn mặt | Tiến độ tập | Quản lý nhận diện |
| Lịch sử điểm danh/tập | Báo cáo sự cố | Xử lý xung đột |
| Khiếu nại, thông báo | Thống kê, hồ sơ | Dự báo, nhật ký |

Scheduling Control Center: lịch PT dạng calendar, số yêu cầu, số xếp thành công, số xung đột, danh sách chờ, trạng thái solver, thời gian giải, phiên bản lịch, lý do chưa xếp và chức năng duyệt. Ví dụ giả lập: 150 yêu cầu, 144 đã xếp, 6 chờ, 0 xung đột, FEASIBLE, 2,34 giây.


# XXIV. Lộ trình phát triển


| Mã | Quy tắc / chức năng |
| --- | --- |
| PHASE-01 | Nền tảng tài khoản, DB, gói, PT, tài nguyên |
| PHASE-02 | Booking Engine và vòng đời |
| PHASE-03 | Greedy baseline và CP-SAT |
| PHASE-04 | Dynamic Rescheduling, waiting list |
| PHASE-05 | Face Recognition và liveness |
| PHASE-06 | Attendance Engine |
| PHASE-07 | ML dự báo và gợi ý |
| PHASE-08 | Testing, benchmark và bảo mật |


# XXV. Phạm vi MVP và nâng cao


| MVP | Nâng cao |
| --- | --- |
| Hội viên, PT, gói; đặt thủ công; kiểm tra trùng | Nhiều chi nhánh |
| CP-SAT, Greedy, Matching Score | Genetic Algorithm |
| Khuôn mặt, liveness, điểm danh | Cổng vật lý |
| Hủy/đổi, tái tối ưu cục bộ, danh sách chờ | Tối ưu thiết bị chi tiết |
| Báo cáo và kiểm thử | Dự báo công suất, no-show, hybrid recommendation |


# XXVI. Định hướng đề tài và quyết định cần xác nhận

Tên đề tài: Xây dựng hệ thống quản lý phòng gym thông minh ứng dụng thuật toán tối ưu hóa lịch tập đa ràng buộc và công nghệ nhận diện khuôn mặt.

English: Smart Gym Management System Using Multi-Constraint Scheduling Optimization and Face Recognition.

Điểm khác biệt: tối ưu đa ràng buộc thay đặt lịch thủ công; tự động tái tối ưu; danh sách chờ công bằng; nhận diện và liveness; giải thích kết quả; đánh giá thuật toán; xử lý đồng thời và ngoại lệ.

Các quyết định chưa được người dùng xác nhận: mô hình gói theo lượt, chính sách hủy, xác nhận hai bên, giới hạn giờ PT, trọng số, quy mô, nhiều chi nhánh. Chưa có kết quả triển khai hoặc benchmark. Cần hoàn thiện UML Use Case, Use Case Specification, Activity, Sequence, State Machine, ERD vật lý, API Specification và đặc tả CP-SAT trước lập trình.
