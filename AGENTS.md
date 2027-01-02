# Thesis Track

Đọc docs/REQUIREMENTS.md và skill liên quan trong .agents/skills trước khi sửa. Chạy local bằng Docker Compose. Ưu tiên P0 rồi mới P1, để P2 sau MVP.

- Java 21, Spring Boot 3.x, Maven Wrapper, controller → service → repository trong src. PostgreSQL, Flyway và MinIO riêng tư. Xác thực JWT, BCrypt, kiểm tra quyền theo đề tài ở backend.
- React TypeScript TSX + Vite trong frontend. Chỉ tiếng Việt. Giao diện sáng, hỗ trợ bàn phím, chuyển động nhẹ và tôn trọng reduced motion.
- Không lưu khóa bí mật trong Git. Dùng .env cho cấu hình local. Không đẩy nhánh khi chưa được yêu cầu.
- Kiểm tra build và luồng hai vai trò, phiên bản, khôi phục highlight, quyền truy cập và dữ liệu sau restart.
