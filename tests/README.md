# Kiểm tra tích hợp trên Windows

Bộ kiểm tra trình duyệt sử dụng Python 3, Playwright, python-docx và Google Chrome. Chạy từ thư mục gốc. Dữ liệu thử nghiệm cần một đề tài trống của `sv2`. Dùng tên dự án riêng để không ghi vào volume local đang sử dụng.

```powershell
python -m pip install playwright python-docx
docker compose -p thesis-e2e -f compose.yaml -f tests/compose.yaml up -d --build --wait
python tests/acceptance.py
```

Kịch bản tạo DOCX có đoạn lặp, chữ đậm và ô bảng, tạo PDF hai trang, rồi mở hai phiên Chrome. Kịch bản kiểm tra tệp tham khảo, thêm, sửa, xóa công việc, nộp, nhận xét, F5, thu phóng, cuộn, phản hồi, giải quyết, yêu cầu sửa, duyệt bản mới, tải file và tính tiến độ.

Sau khi kiểm tra, lệnh sau xóa **riêng** container và volume thử nghiệm của dự án `thesis-e2e` để lần chạy kế tiếp có dữ liệu mới.

```powershell
docker compose -p thesis-e2e -f compose.yaml -f tests/compose.yaml down -v
```

Không cần cài Python hoặc Chrome để chạy ứng dụng qua Docker.
