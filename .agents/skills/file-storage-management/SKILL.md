---
name: file-storage-management
description: Dùng khi thay đổi dịch vụ lưu, tải, xóa và quản lý phiên bản tài liệu khóa luận.
---
Local dùng MinIO riêng tư với volume bền vững. Chỉ lưu metadata và object_key duy nhất trong PostgreSQL. Truy cập qua dịch vụ storage và API kiểm tra quyền. Kiểm tra tên, loại, nội dung và giới hạn 30 MiB. Không ghi đè. Khi di chuyển sang S3 hoặc R2 giữ key và đối chiếu từng file trước khi chuyển cấu hình.
