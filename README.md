# ThesisTrack

Ứng dụng quản lý tiến độ khóa luận bằng tiếng Việt. Sinh viên lập kế hoạch, nộp các phiên bản DOCX hoặc PDF và trao đổi với giảng viên. Giảng viên nhận xét trực tiếp trên tài liệu và duyệt từng công việc.

## Chạy trên Windows với Docker Desktop

Mở Docker Desktop ở chế độ Linux containers và mở PowerShell tại thư mục dự án. Chỉ cần Docker Compose v2 để chạy ứng dụng. Lần dựng đầu cần Internet để tải image và thư viện Maven, npm.

```powershell
Set-Location D:\Thesis_Track
docker compose up -d --build --wait
docker compose ps
```

Khi cả bốn dịch vụ báo `healthy`, mở **[http://localhost:5173](http://localhost:5173)**.

Máy hiện tại đã có `.env` ở thư mục gốc. Khi clone sang máy mới, tạo file trước lệnh `docker compose up` bằng PowerShell. Script tạo mật khẩu ngẫu nhiên và giữ nguyên file đã có.

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\init-env.ps1
```

Ở hệ điều hành khác, sao chép `.env.example` thành `.env` rồi điền các dòng còn trống. Dùng giá trị ngẫu nhiên riêng cho từng khóa, tối thiểu 32 byte cho `JWT_SECRET`, 8 ký tự cho `MINIO_SECRET_KEY`. Frontend dùng đường dẫn tương đối `/api` qua Nginx nên không cần file môi trường thứ hai. Không đưa `.env` lên Git.

## Tài khoản dùng thử

Xem mật khẩu dùng chung cho ba tài khoản trong PowerShell.

```powershell
Get-Content .env | Select-String '^DEMO_PASSWORD='
```

| Email | Vai trò | Dữ liệu ban đầu |
| --- | --- | --- |
| `sv@thesis.local` | Sinh viên Nguyễn Minh Anh | 6 công việc, 35% đã duyệt, 1 công việc chờ duyệt |
| `sv2@thesis.local` | Sinh viên Trần Gia Huy | Đề tài chưa lập kế hoạch |
| `gv@thesis.local` | Giảng viên Nguyễn Hoàng Nam | Cả hai đề tài |

Ứng dụng tạo dữ liệu mẫu khi bảng người dùng trống. Đổi `DEMO_PASSWORD` sau lần khởi chạy đầu không cập nhật mật khẩu trong DB. Giữ lại file `.env` khi dùng lại volume cũ. Phiên JWT kéo dài 12 giờ, lưu riêng trong từng tab. Mở hai tab mới để thử hai vai trò. Đăng xuất qua tên người dùng ở góc phải.

### Tạo tài khoản và phân công sinh viên

Đăng nhập bằng tài khoản giảng viên và mở **Đề tài phụ trách**.

1. Chọn **Tạo tài khoản sinh viên**, nhập họ tên, email chưa được sử dụng và mật khẩu từ 8 ký tự, tối đa 72 byte UTF-8. Sinh viên có thể đăng nhập ngay và sẽ thấy thông báo chờ phân công nếu chưa có đề tài.
2. Chọn **Tạo đề tài**, nhập tên và chọn **1–4 sinh viên**. Tìm theo tên hoặc email. Chỉ sinh viên chưa tham gia đề tài nào trong hệ thống xuất hiện ở đây. Nếu danh sách trống, có thể tạo tài khoản ngay trong biểu mẫu. Hệ thống giữ bản nháp và chọn sẵn sinh viên vừa tạo.
3. Để bổ sung thành viên, nhấn biểu tượng thêm người cạnh số lượng trên dòng đề tài hoặc mở đề tài rồi nhấn **Thêm sinh viên**. Khi đủ 4 người, nút thêm sẽ ẩn.

Giảng viên tạo đề tài là người phụ trách và là người duy nhất được bổ sung thành viên. Các sinh viên trong nhóm có cùng quyền đối với kế hoạch, tài liệu, thảo luận và việc gửi duyệt. Thành viên mới xem được cả tài liệu và nhận xét trước đó. Một sinh viên chỉ tham gia tối đa một đề tài. Tạo tài khoản là thao tác riêng, tài khoản vẫn tồn tại nếu sau đó hủy biểu mẫu đề tài.

Khi nâng cấp từ phiên bản cũ, dùng `docker compose up -d --build --wait` với các volume hiện có. Flyway V3 chuyển sinh viên cũ thành thành viên đầu tiên của nhóm. Tải lại các tab đã mở để sử dụng giao diện mới.

### Thử luồng đánh giá

1. Đăng nhập bằng tài khoản giảng viên, chọn đề tài của Nguyễn Minh Anh và mở **Thu thập và xử lý dữ liệu**. Bôi chọn văn bản trên bản Word có sẵn, nhấn **Nhận xét**, nhập nội dung và gửi.
2. Dùng tài khoản sinh viên tương ứng ở tab khác. Mở cùng công việc, nhấn F5, chọn đoạn trích trong nhận xét để cuộn đến phần đã tô và trả lời.
3. Giảng viên chọn **Giải quyết**, sau đó **Yêu cầu sửa** và ghi lý do. Sinh viên tải **bản mới** lên, chọn **Gửi duyệt**. Đổi phiên bản trong thanh công cụ để xem nhận xét cũ.
4. Giảng viên mở bản mới nhất và **Phê duyệt**. Tiến độ mẫu tăng từ 35% lên 50%. Chỉ các công việc hoàn thành được cộng vào tiến độ. Khi thử với sinh viên thứ hai, phân bổ đủ 100% trước khi gửi duyệt.

Tệp tối đa 30 MiB. Biểu tượng kẹp giấy cạnh **Kế hoạch thực hiện** cho phép đính kèm một tệp tham khảo. Tệp này được thay thế khi tải lại. Tài liệu trong từng công việc luôn được lưu thành phiên bản riêng.

Trên máy tính, kéo thanh giữa để đổi tỷ lệ xem tài liệu và nhận xét. Nhấn đúp hoặc dùng phím Enter để trở về 70/30. Trên điện thoại dùng hai tab và công cụ thu phóng. Trang tự cập nhật sau khoảng 6–8 giây khi đang mở. Thông báo thay đổi trạng thái hiển thị trong phiên làm việc.

## Dừng, chạy lại và kiểm tra

```powershell
docker compose logs --tail 100 backend
docker compose down
docker compose up -d --wait
```

`down` giữ hai volume `thesis-track_database` và `thesis-track_objects`. **Thêm `-v` sẽ xóa cả dữ liệu PostgreSQL và tệp MinIO**. Chỉ dùng khi thực sự muốn làm mới dữ liệu. Khi sao lưu, lưu cả hai volume ở cùng thời điểm cùng cấu hình kết nối.

| Dịch vụ | Địa chỉ local |
| --- | --- |
| React TSX + Vite, Nginx | [localhost:5173](http://localhost:5173) |
| Spring Boot 3, Java 21 | [Sức khỏe API](http://localhost:8080/api/health) · [Swagger UI](http://localhost:8080/swagger-ui/index.html) |
| PostgreSQL 17, Flyway | `db:5432` trong mạng Docker |
| MinIO | API nội bộ `minio:9000`, [console quản trị](http://localhost:9001) dùng `MINIO_ACCESS_KEY` và `MINIO_SECRET_KEY` từ `.env` |

Nếu cổng bận, đổi `WEB_PORT`, `API_PORT` hoặc `MINIO_CONSOLE_PORT` trong `.env`, chạy lại `docker compose up -d --build --wait` và dùng cổng mới. Các cổng chỉ gắn với 127.0.0.1. Nếu tải thư viện bị gián đoạn, kiểm tra mạng và chạy lại lệnh dựng để dùng bộ nhớ đệm Docker.

## Phát triển và kiểm thử

- Mã backend nằm trong `src`. Docker build chạy kiểm thử Maven. Có thể dùng `.\mvnw.cmd test` nếu có JDK 21.
- Mã React trong `frontend`. Dùng Node.js 22 LTS, chạy `npm ci` và `npm run build` tại thư mục này để kiểm tra kiểu và tạo bản phát hành. Khi chạy `npm run dev`, Vite chuyển tiếp `/api` tới 127.0.0.1:8080.
- [Kịch bản kiểm thử trình duyệt](tests/README.md) chạy với môi trường tách biệt để không thay đổi dữ liệu cá nhân.
- [Đặc tả và thay đổi công nghệ](docs/REQUIREMENTS.md) · [Hợp đồng API](docs/API.md) · [Quy tắc dự án](AGENTS.md).

### Giới hạn MVP

DOCX có thể khác Word ở phông chữ, bảng và bố cục phức tạp. PDF cần lớp văn bản để bôi chọn, mỗi lần chọn nằm trong một trang. Có thể nhận xét chung cả khi không chọn được văn bản. Chú thích thuộc riêng từng phiên bản, không sửa file gốc. Tài khoản giảng viên được cấp sẵn. Cấu hình dùng thử dành cho máy cá nhân.
