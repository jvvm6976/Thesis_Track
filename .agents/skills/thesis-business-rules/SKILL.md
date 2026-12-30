---
name: thesis-business-rules
description: Áp dụng khi sửa quyền truy cập, kế hoạch, tiến độ và luồng duyệt khóa luận.
---
Chỉ giảng viên tạo tài khoản sinh viên và đề tài. Chỉ giảng viên phụ trách được bổ sung thành viên. Mỗi đề tài có 1–4 sinh viên, mỗi sinh viên thuộc tối đa một đề tài. Kiểm tra lại toàn bộ lựa chọn khi ghi để tránh gán trùng khi có nhiều yêu cầu đồng thời.

Kiểm tra tư cách thành viên hoặc giảng viên phụ trách trên mỗi thao tác. Mọi sinh viên trong nhóm được sửa kế hoạch đang làm và tải phiên bản mới. Trọng số dương, tổng đúng 100% trước khi gửi bản mới nhất. Khóa khi chờ duyệt hoặc hoàn thành. Chỉ giảng viên duyệt đúng bản đã gửi trong cùng giao dịch ghi đánh giá. Yêu cầu sửa trả về đang làm. Tiến độ bằng tổng trọng số đã hoàn thành.
