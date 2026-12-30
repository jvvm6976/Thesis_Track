# Thesis Track — Yêu cầu MVP

Áp dụng cho toàn bộ đặc tả 1.2 theo yêu cầu trực tiếp của chủ dự án. PostgreSQL thay MySQL. MinIO private thay lưu file trên máy và R2. Docker Compose chạy cả bốn dịch vụ. React TSX, Vite, Spring Boot 3.x và Java 21. Chỉ dùng tiếng Việt, chuyển động mượt. Các phương án lưu trữ khác trong bản gốc chỉ để tham khảo.

MVP WEBSITE QUẢN LÝ TIẾN ĐỘ KHÓA LUẬN

Phiên bản đề xuất 1.2 — Phát triển nhanh bằng Vibe Coding (1–2 ngày)

Mục tiêu: xây dựng website sử dụng thực tế cho sinh viên và giảng viên hướng dẫn. Chạy đầy đủ trên máy local trước, sau đó triển khai lên Internet. Không phát triển theo hướng đồ án phức tạp.

## 0. Nhiệm vụ đầu tiên — Chuẩn bị source và skill

Bắt buộc thực hiện trước P0.1: tiếp quản repository có sẵn, làm sạch source cũ, sau đó cài và kiểm tra bộ skill dùng chung cho Codex và Antigravity. Chỉ bắt đầu lập trình khi hoàn thành mục 0.5.

## 0.1. Tiếp quản repository và làm sạch source cũ

Repository đã liên kết: https://github.com/jvvm6976/Thesis_Track

Dự án đã có source từ một dự án khác với cấu trúc thư mục được chia sẵn. Chỉ tái sử dụng cấu trúc, không sử dụng lại mã nghiệp vụ cũ và không khởi tạo repository mới.

Kiểm tra đúng repository, branch, git status và git remote; đọc cây thư mục hiện tại, xác định frontend/backend và các file cấu hình. Lập danh sách file cần xóa, giữ và chỉnh sửa.

Tạo nhánh backup hoặc commit mốc khôi phục trước khi xóa. Không xóa .git, không thay remote, không ghi đè thay đổi chưa lưu và không force push.

Xóa mã nguồn nghiệp vụ cũ của cả frontend và backend, dữ liệu mẫu, migration, test, tài nguyên và cấu hình riêng của dự án cũ không còn phù hợp. Không xóa dữ liệu bên ngoài repository.

Giữ nguyên cây thư mục hiện tại. Giữ các file build và cấu hình nền tảng còn phù hợp (pom.xml, Maven Wrapper, package.json, cấu hình Vite, .gitignore nếu có); loại bỏ dependency, thông tin kết nối và secret cũ. Tạo .gitkeep cho thư mục rỗng cần giữ khi commit.

Đối chiếu cây thư mục trước và sau, kiểm tra diff: không còn logic nghiệp vụ cũ, không mất cấu trúc cần thiết. Chuẩn bị điểm khởi chạy tối thiểu nếu cần để build được với stack đã chốt.

Chỉ sau khi hoàn thành làm sạch mới cài skill và viết code mới theo đặc tả. Commit thay đổi trên nhánh làm việc; chỉ push lên repository theo chỉ dẫn của người dùng.

Kết quả yêu cầu: repository Thesis_Track có cấu trúc thư mục giữ nguyên, không còn source nghiệp vụ dự án cũ, có thể tiếp tục triển khai MVP từ nền tảng hiện hữu. Cấu trúc chính xác sẽ được xác định khi Codex/Antigravity đọc repository.

## 0.2. Bộ skill ưu tiên cài đặt

| Skill / nguồn | Ứng dụng vào dự án |
|---|---|
| ui-ux-pro-max | Định hướng dashboard, hệ màu trạng thái, typography và bố cục 70/30. |
| shadcn | Dùng đúng component, form, bảng dữ liệu, dialog và layout React. |
| java-springboot | REST API, JPA, validation, cấu trúc backend; giữ Java 21 và Boot 3.x. |
| vercel-react-best-practices | Tối ưu React, gọi API và render; bỏ qua quy tắc riêng Next.js. |
| webapp-testing | Kiểm thử trên trình duyệt local bằng Playwright; upload, bôi chọn, F5, cuộn và duyệt. |
| systematic-debugging | Tìm nguyên nhân gốc khi lỗi API, viewer hoặc highlight. |
| verification-before-completion | Chạy build/test và kiểm chứng kết quả trước khi báo hoàn thành. |

## 0.3. Skill bổ sung khi cần

Không cài mặc định để tránh trùng nhiệm vụ: frontend-design (khi cần cải thiện phong cách giao diện), java-junit (kiểm thử backend), create-spring-boot-java-project (chỉ khi chưa có project) và web-design-guidelines (review UI cuối).

## 0.4. Hướng dẫn cài đặt dùng chung

Chạy terminal tại thư mục gốc repository. Cả Codex và Antigravity đọc skill trong .agents/skills/. Không cần cài lặp hai lần; dùng cấp dự án, không thêm -g vào lệnh skills add. Kiểm tra Node.js, npm, Git và Python 3 trước khi cài.

Sử dụng Skills CLI để cài các skill GitHub. Lệnh dưới đây nhắm tới Codex và dùng chính thư mục chung để Antigravity đọc. Đọc nguồn và xác nhận các prompt của trình cài.

npm install -g ui-ux-pro-max-cli

uipro init --ai universal

npx skills add shadcn/ui --skill shadcn -a codex

npx skills add github/awesome-copilot --skill java-springboot -a codex

npx skills add vercel-labs/agent-skills --skill vercel-react-best-practices -a codex

npx skills add anthropics/skills --skill webapp-testing -a codex

npx skills add obra/superpowers --skill systematic-debugging -a codex

npx skills add obra/superpowers --skill verification-before-completion -a codex

npx skills list

Nếu CLI không tìm thấy tên skill, chạy npx skills add <repo> --list rồi đối chiếu tên trong SKILL.md. Với Antigravity có thể chọn -a antigravity thay -a codex (không chạy cả hai khi thư mục chung đã có). Kiểm tra script/phụ thuộc trước khi chạy; skill không tự thay thế các thư viện runtime của website.

## 0.5. Chuẩn bị skill nghiệp vụ và kiểm tra trước khi code

Tạo AGENTS.md và docs/REQUIREMENTS.md dựa trên tài liệu này; ghi rõ Java 21, Spring Boot, React + Vite, MySQL, local trước, P0 trước P1/P2.

Tạo 3 SKILL.md riêng trong .agents/skills/: thesis-business-rules (quyền, trọng số, trạng thái); document-annotation (anchor, phiên bản, F5, click cuộn); file-storage-management (file local, object_key, R2, quyền tải file).

Kiểm tra mỗi skill có SKILL.md với name/description hợp lệ và đủ thư mục scripts/references/data nếu có. Kiểm tra nguồn, không dùng script lạ hoặc secret trong skill.

Mở cùng repository trong Codex và Antigravity; yêu cầu mỗi công cụ liệt kê skill khả dụng và đọc AGENTS.md. Thử tác vụ nhỏ không sửa code, xác nhận skill đã được nhận diện.

Chỉ bắt đầu Vibe Coding khi source đã được làm sạch, cấu trúc đã được giữ lại, đủ 7 skill ưu tiên, 3 skill nghiệp vụ và tài liệu quy tắc.

Lưu ý: danh sách và lệnh đã đối chiếu tài liệu nguồn; chưa cài hoặc chạy thử trên máy đích. Kiểm tra tên và phiên bản thực tế tại thời điểm thực hiện.

## 1. Phạm vi chức năng và thứ tự ưu tiên

P0: bắt buộc hoàn thành để sử dụng được. P1: bổ sung nếu còn thời gian. P2: để sau MVP. Thực hiện P0 theo thứ tự phụ thuộc trong bảng.

| Ưu tiên | Chức năng | Yêu cầu tối thiểu |
|---|---|---|
| P0.1 | Đăng nhập, phân quyền | Hai vai trò SV/GV; đăng nhập, đăng xuất, kiểm tra quyền từng đề tài. |
| P0.2 | Thông tin đề tài | Tên đề tài, tên SV, tên GV hướng dẫn; GV xem danh sách đề tài được giao. |
| P0.3 | Kế hoạch và tiến độ | Tạo/sửa/xóa công việc; trọng số %, hạn nộp; tổng trọng số 100% trước khi gửi duyệt. |
| P0.4 | Quản lý tài liệu | Upload Word (.docx), PDF; xem, tải xuống; lưu phiên bản riêng. |
| P0.5 | Không gian làm việc | 70% màn hình dành cho tài liệu, 30% dành cho đánh giá và hỏi đáp. |
| P0.6 | Nhận xét trực tiếp | Bôi chọn đoạn văn bản, highlight, nhập nhận xét; click nhận xét tự cuộn; khôi phục sau F5. |
| P0.7 | Hỏi đáp và đánh giá | Phản hồi nhận xét, giải quyết câu hỏi; gửi duyệt, GV phê duyệt hoặc yêu cầu sửa. |
| P0.8 | Dashboard | Ba trạng thái có màu riêng, tiến độ tính từ trọng số đã được duyệt. |
| P1 | Tiện ích | Đính kèm file kế hoạch tham khảo; lọc trạng thái, thông báo, kéo điều chỉnh tỷ lệ 70/30. |
| P2 | Mở rộng | Chỉnh sửa Word online, tự chuyển highlight sang phiên bản mới, Gantt, email, quản trị nâng cao. |

## 2. Luồng nghiệp vụ và quy tắc xử lý

## 2.1. Vai trò và phạm vi truy cập

Giảng viên có thể tạo tài khoản sinh viên, tạo đề tài và bổ sung thành viên vào đề tài mình hướng dẫn. Mỗi đề tài có một giảng viên và từ 1 đến 4 sinh viên. Mỗi sinh viên được tham gia tối đa một đề tài trong toàn hệ thống. Bắt buộc chọn ít nhất một sinh viên chưa có đề tài khi tạo. Các thành viên có cùng quyền sinh viên và cùng tiến độ.

| Nghiệp vụ | Sinh viên | Giảng viên |
|---|---|---|
| Thông tin đề tài | Xem đề tài của mình | Xem đề tài được phân công |
| Kế hoạch | Tạo, sửa công việc Đang làm | Xem, góp ý |
| Tài liệu | Upload, xem, tải file thuộc đề tài | Xem, tải file thuộc đề tài |
| Nhận xét, hỏi đáp | Đặt câu hỏi và phản hồi | Tạo nhận xét, trả lời, đánh dấu đã giải quyết |
| Gửi duyệt | Gửi phiên bản hiện tại | Phê duyệt hoặc yêu cầu chỉnh sửa |

## 2.2. Luồng thực hiện công việc

SV lập kế hoạch → phân bổ trọng số → upload tài liệu → gửi duyệt → GV xem, nhận xét → GV phê duyệt hoặc yêu cầu sửa → SV upload bản mới và gửi lại khi cần.

| Trạng thái | Màu | Quy tắc chuyển trạng thái |
|---|---|---|
| Đang làm | Xanh dương | Mặc định khi tạo; hoặc khi GV yêu cầu chỉnh sửa. |
| Chờ duyệt | Vàng/cam | SV gửi duyệt phiên bản hiện tại; không thay thế file đang được duyệt. |
| Hoàn thành | Xanh lá | Chỉ GV có quyền phê duyệt phiên bản đang chờ duyệt. |

## 2.3. Tính tiến độ

Tiến độ chính thức (%) = tổng trọng số của các công việc có trạng thái Hoàn thành. Ví dụ: ba công việc 20%, 30%, 50%; nếu hai công việc đầu được duyệt thì tiến độ = 50%. Công việc Chờ duyệt chưa được cộng.

Backend kiểm tra trọng số > 0 và tổng kế hoạch = 100% trước khi gửi duyệt. Khóa sửa công việc Chờ duyệt hoặc Hoàn thành trong MVP; nếu cần mở lại, phải có nghiệp vụ riêng để tránh sai lệch tiến độ.

## 3. Giao diện và đánh giá tài liệu

## 3.1. Các màn hình bắt buộc

| Màn hình | Thành phần chính |
|---|---|
| Đăng nhập | Email, mật khẩu, thông báo lỗi, điều hướng theo vai trò. |
| Tổng quan đề tài | Tên đề tài, SV, GV; % tiến độ; tổng số công việc theo trạng thái; danh sách kế hoạch. |
| Kế hoạch thực hiện | Tên công việc, mô tả, trọng số, hạn nộp, trạng thái; thêm/sửa/xóa theo quyền. |
| Chi tiết công việc | File và phiên bản, trạng thái; vùng xem 70%, vùng đánh giá 30%; nút gửi duyệt/phê duyệt/yêu cầu sửa theo vai trò. |
| Danh sách đề tài của GV | Tên đề tài, SV, tiến độ và số công việc chờ duyệt. |

## 3.2. Bố cục màn hình làm việc

| Vùng tài liệu — 70% | Vùng đánh giá và hỏi đáp — 30% |
|---|---|
| Tên file, chọn phiên bản, tải xuống, upload theo quyền. | Danh sách nhận xét theo phiên bản; lọc mở/đã giải quyết. |
| Word/PDF cuộn độc lập; bôi chọn văn bản; nút tạo nhận xét; tô màu đoạn đã nhận xét. | Nội dung, người nhận xét, thời điểm, đoạn trích; trả lời và giải quyết. |
| Click nhận xét → cuộn đến vùng highlight tương ứng. | Click vào nhận xét để định vị; nút phê duyệt hoặc yêu cầu chỉnh sửa cho GV. |

Thiết kế ưu tiên desktop, giao diện tiếng Việt, sáng và tối giản. Màn hình nhỏ có thể chuyển hai vùng thành tab; không bắt buộc nhận xét bằng thao tác bôi chọn trên điện thoại trong MVP.

## 3.3. Quy trình tạo nhận xét

GV bôi chọn văn bản → hệ thống lấy vị trí, đoạn trích → GV nhập nhận xét và lưu.

Backend kiểm tra quyền và phiên bản tài liệu; ghi nội dung và vị trí vào MySQL.

SV mở hoặc F5 trang: tải file đúng phiên bản, render, lấy nhận xét và tái tạo highlight. Click nhận xét để cuộn; trả lời và theo dõi trạng thái.

Nếu không định vị được, vẫn hiển thị đoạn trích và nội dung nhận xét, thông báo không tìm thấy vị trí; không cuộn nhầm sang đoạn khác.

## 4. Giải pháp kỹ thuật cho nhận xét trực tiếp

## 4.1. File Word (.docx)

Dùng docx-preview để render Word sang HTML. Selection API và Range API ghi nhận vùng văn bản được chọn; lưu anchor theo văn bản đã chuẩn hóa, gồm offset đầu/cuối, đoạn trích và ngữ cảnh trước/sau. CSS Custom Highlight API hoặc lớp overlay tương thích dùng để tô màu, không sửa file Word gốc.

Sau khi render file, dựng lại Range từ anchor; kiểm tra đoạn trích khớp. Khi click nhận xét, xác định vùng Range, cuộn container đến vị trí đó và làm nổi bật nhận xét đang chọn.

## 4.2. File PDF

Dùng react-pdf-highlighter hoặc thư viện tương thích dựa trên PDF.js. Lưu số trang và các hình chữ nhật highlight theo tọa độ tương đối, không lưu tọa độ pixel màn hình. Khi tải lại hoặc thay đổi zoom, dựng highlight theo tỷ lệ và cuộn tới đúng trang/vùng.

## 4.3. Cách lưu vị trí và phiên bản

| Thông tin | Ví dụ minh họa |
|---|---|
| document_id | 101 (đại diện đúng một phiên bản file) |
| selected_text | Nội dung phương pháp nghiên cứu |
| anchor_data (Word) | {"type":"text","start":120,"end":149,"prefix":"...","suffix":"..."} |
| anchor_data (PDF) | {"type":"pdf","page":3,"rects":[{"x":0.15,"y":0.3,"w":0.4,"h":0.02}]} |
| status | OPEN hoặc RESOLVED |

Mỗi lần upload bản mới tạo bản ghi document mới, giữ nguyên file và nhận xét của bản cũ. Không tự chuyển highlight sang bản mới; người dùng có thể mở lại bản cũ để xem nhận xét. Review phải gắn với đúng document đã được gửi duyệt.

## 4.4. Giới hạn MVP và kiểm thử sớm

Word có thể lệch bố cục với bảng, font hoặc định dạng đặc biệt. Kiểm thử tối thiểu đoạn đơn, nhiều text node, đoạn trùng lặp, bảng thông dụng và F5.

Không hỗ trợ chỉnh sửa trực tuyến hoặc xuất Word kèm comment. Khi DOCX không render tốt, dùng PDF do SV xuất để đánh giá, nhưng vẫn giữ bản Word gốc.

Ưu tiên thử nghiệm highlight Word/PDF ngay đầu ngày 1 để xác minh tương thích thư viện; không dùng dữ liệu giả thay thế việc lưu nhận xét thật.

## 5. Framework, thư viện và kiến trúc

Stack thống nhất: Java Spring Boot + React TypeScript + MySQL. Tách frontend và backend trong cùng repository; backend dạng monolith Controller – Service – Repository. Không cần Supabase hay microservices.

| Thành phần | Công nghệ đề xuất | Mục đích |
|---|---|---|
| Backend | Java 21 LTS; Spring Boot 3.x; Maven | REST API và xử lý nghiệp vụ. |
| Database | MySQL 8.x; Spring Data JPA; Flyway | Dữ liệu, ORM, migration có phiên bản. |
| Bảo mật | Spring Security; JWT; BCrypt | Đăng nhập, phân quyền, mật khẩu băm. |
| API | Spring Web, Validation, springdoc OpenAPI | REST, validate, Swagger. |
| Frontend | React + TypeScript + Vite | Giao diện và build nhanh. |
| UI | Tailwind CSS, shadcn/ui, Lucide React | Component, style, icon. |
| Điều hướng/API | React Router, Axios, TanStack Query | Route, HTTP, cache và làm mới dữ liệu. |
| Form | React Hook Form + Zod | Validate, quản lý form. |
| Tài liệu | docx-preview; react-pdf-highlighter; Selection/Range API | Viewer và chú thích Word/PDF. |
| Bố cục | CSS Grid hoặc react-resizable-panels | Chia vùng 70/30. |
| File | MultipartFile; Local File System; AWS SDK for Java v2 (khi dùng R2) | Upload và lưu trữ ngoài DB. |
| Triển khai | Docker Compose, Nginx, HTTPS | Chạy local và deploy trên VPS/cloud. |

## 5.1. Hướng tổ chức source

Ưu tiên giữ nguyên cấu trúc thư mục thực tế của Thesis_Track theo mục 0.1. Các nhóm controller, service, repository, entity, dto, security, storage, exception và pages, features, components, services, hooks, types chỉ là định hướng nếu cần bổ sung; không tạo lại cây thư mục có sẵn.

Đồng bộ bằng refetch khi có thao tác hoặc polling 5–10 giây tại màn hình review; WebSocket có thể bổ sung sau. Chọn phiên bản thư viện tương thích khi khởi tạo và khóa bằng lockfile; tài liệu không khẳng định đã kiểm thử các phiên bản cụ thể.

## 6. Thiết kế dữ liệu và lưu file

## 6.1. Các bảng nghiệp vụ chính

| Bảng | Trường dữ liệu chính và quan hệ |
|---|---|
| users | id, full_name, email (unique), password_hash, role (STUDENT/LECTURER). |
| topics | id, name, lecturer_id → users, created_at và thông tin tệp kế hoạch tham khảo. |
| topic_students | topic_id, student_id duy nhất toàn hệ thống, slot từ 0 đến 3. Khóa chính gồm topic_id và slot. |
| tasks | id, topic_id, name, description, weight, deadline, status, submitted_document_id, sort_order. |
| documents | id, task_id, original_name, object_key (unique), mime_type, size_bytes, version, uploaded_by, created_at; unique(task_id, version). |
| comments | id, document_id, author_id, parent_id (nullable), content, selected_text, anchor_data (JSON), status, resolved_by, resolved_at, created_at. |
| reviews | id, task_id, document_id, lecturer_id, decision (APPROVED/CHANGES_REQUESTED), content, created_at. |

Khóa ngoại và index theo topic_id, task_id, document_id. Mỗi task có nhiều phiên bản file; mỗi phiên bản có nhiều nhận xét. Phản hồi dùng parent_id; nhận xét chung không cần anchor. Khi duyệt, ghi review và cập nhật trạng thái task trong cùng transaction.

## 6.2. Local trước, Object Storage sau

MySQL chỉ lưu metadata và object_key, không lưu file BLOB/Base64. File vật lý lưu ngoài DB, dùng UUID và không ghi đè phiên bản cũ. Ví dụ object_key: topics/1/tasks/2/uuid.docx.

| Môi trường | Nơi lưu file | Cấu hình |
|---|---|---|
| Development | ./uploads/ trên máy local | STORAGE_TYPE=local; FILE_UPLOAD_DIR=./uploads |
| Production (VPS) | Ổ đĩa VPS, bind mount/persistent volume | STORAGE_TYPE=local; FILE_UPLOAD_DIR=/app/uploads |
| Production (cloud) | Cloudflare R2 hoặc S3-compatible | STORAGE_TYPE=r2; endpoint, bucket, access key, secret key |

Thiết kế FileStorageService với upload, download, delete và exists; LocalFileStorageService triển khai trước, R2FileStorageService bổ sung khi deploy. DocumentService chỉ làm việc với object_key. React luôn xem/tải file qua API đã kiểm tra quyền. Không public thư mục uploads hoặc bucket.

Khi chuyển kho: tạm ngừng upload, copy file giữ nguyên key, đối chiếu số lượng/hash và thử tải, đổi cấu hình, giữ bản sao rollback. Không cần thay ID tài liệu hoặc nhận xét.

## 7. API và chạy local trước khi deploy

## 7.1. Danh sách API tối thiểu

| API (tiền tố /api) | Nghiệp vụ |
|---|---|
| POST /auth/login; GET /auth/me | Đăng nhập, lấy tài khoản hiện tại; đăng xuất xóa phiên phía client. |
| GET /topics; GET /topics/{id} | Danh sách và thông tin đề tài theo quyền. |
| POST /students, GET /students/available | Giảng viên tạo tài khoản sinh viên và xem danh sách sinh viên chưa có đề tài. |
| POST /topics, POST /topics/{id}/students | Giảng viên tạo đề tài và bổ sung sinh viên vào đề tài mình phụ trách. |
| GET/POST /topics/{id}/tasks | Xem và tạo kế hoạch. |
| PATCH/DELETE /tasks/{id} | Sửa hoặc xóa công việc theo trạng thái. |
| GET/POST /tasks/{id}/documents | Danh sách phiên bản, upload multipart. |
| GET /documents/{id}/file | Xem/tải file sau khi kiểm tra quyền. |
| GET/POST /documents/{id}/comments | Tải nhận xét, tạo nhận xét hoặc phản hồi. |
| PATCH /comments/{id} | Sửa nội dung theo quyền, GV giải quyết. |
| POST /tasks/{id}/submit | SV gửi duyệt phiên bản hiện tại. |
| POST /tasks/{id}/review | GV phê duyệt/yêu cầu sửa đúng phiên bản. |

## 7.2. Môi trường local

Cài JDK 21, Maven (hoặc Maven Wrapper), Node.js LTS tương thích Vite, MySQL hoặc Docker Desktop.

Khởi động MySQL, tạo schema bằng Flyway; seed hai tài khoản SV/GV và đề tài mẫu. Secret và mật khẩu lấy từ biến môi trường, không commit vào Git.

Chạy backend: ./mvnw spring-boot:run (Windows: mvnw.cmd spring-boot:run). API tại http://localhost:8080; lưu file trong uploads/.

Chạy frontend: npm install, npm run dev; truy cập http://localhost:5173. Cấu hình VITE_API_URL; dùng Vite proxy hoặc CORS giới hạn origin.

Kiểm thử toàn bộ luồng bằng hai tài khoản ở hai trình duyệt/cửa sổ. Restart backend và database, F5 để xác nhận file và nhận xét không mất.

## 7.3. Phương án deploy sau

VPS: Docker Compose chạy backend, MySQL và Nginx phục vụ React; bind mount uploads, volume MySQL và HTTPS. Cloud: backend và database có lưu trữ bền vững, file dùng R2 private. Chốt dịch vụ sau khi biết ngân sách. Backup DB và file nhất quán, cấu hình giới hạn upload (đề xuất 30 MB/file), kiểm tra MIME/định dạng, tên file an toàn và không lộ secret.

## 8. Kế hoạch Vibe Coding và nghiệm thu

Trước ngày 1, hoàn thành nhiệm vụ 0 (làm sạch source, giữ cấu trúc và chuẩn bị skill). Sau đó triển khai MVP trong 1–2 ngày; không mở rộng P1/P2 khi P0 chưa đạt.

| Thời điểm | Việc thực hiện | Kết quả cần có |
|---|---|---|
| Nhiệm vụ 0 — trước khi code | Làm sạch source cũ, giữ cấu trúc; cài skill và tạo AGENTS.md. | Cây thư mục được giữ; cả hai công cụ đọc được skill. |
| Ngày 1 — sáng | Khởi tạo code mới trên cấu trúc sẵn có; schema, auth; thử highlight Word/PDF. | Hai tài khoản đăng nhập; kiểm chứng giải pháp annotation. |
| Ngày 1 — chiều | Đề tài, kế hoạch, tiến độ, upload local, phiên bản, dashboard. | Dữ liệu API và file thật; giao diện 70/30 cơ bản. |
| Ngày 2 — sáng | Viewer, nhận xét, anchor, phản hồi, cuộn và khôi phục. | Nhận xét được ghi DB, F5 vẫn định vị được. |
| Ngày 2 — chiều | Gửi duyệt, phê duyệt, yêu cầu sửa; kiểm thử E2E và README. | MVP local dùng được; chuẩn bị cấu hình deploy. |

## 8.1. Checklist nghiệm thu bắt buộc

Đăng nhập SV/GV, truy cập đúng đề tài; tài khoản ngoài đề tài không tải được file hoặc xem nhận xét.

Kế hoạch có tổng trọng số 100%; trạng thái và % tiến độ thay đổi đúng sau khi GV duyệt.

Upload DOCX/PDF, xem và tải xuống đúng file; file mới không ghi đè phiên bản cũ.

GV bôi chọn văn bản, lưu nhận xét, SV F5 hoặc đăng nhập lại vẫn thấy highlight; click nhận xét cuộn đúng vị trí trên cùng phiên bản.

SV phản hồi, GV đánh dấu đã giải quyết; yêu cầu sửa đưa công việc về Đang làm.

SV không thể gọi API phê duyệt; backend không dựa vào việc ẩn nút trên giao diện.

Restart ứng dụng vẫn còn file, dữ liệu và nhận xét. README cho phép người khác chạy local từ đầu.

## 8.2. Quy tắc giao cho AI lập trình

Hoàn thành nhiệm vụ 0, sử dụng cấu trúc Thesis_Track và đọc tài liệu này trước khi code. Triển khai P0 theo luồng end-to-end. Không hardcode dữ liệu nghiệp vụ, lưu file trong DB hoặc thêm chức năng ngoài phạm vi. Kiểm thử phân quyền, highlight và cập nhật README, migration, .env.example.

Các quyết định đề xuất: MySQL, dữ liệu seed, polling, một file làm việc chính trên mỗi phiên bản và R2 tùy môi trường. Chưa khóa nhà cung cấp hosting, hạn mức thực tế hoặc phiên bản chính xác của thư viện; xác định khi triển khai.
