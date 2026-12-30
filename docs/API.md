# Hợp đồng giữa React và Spring

API như mục 7.1. Tiền tố /api. JSON camelCase, GET danh sách trả mảng trực tiếp. ID số, ngày yyyy-MM-dd, thời điểm ISO 8601. Lỗi HTTP trả {message}. Authorization Bearer JWT.

- User {id,fullName,email,role: STUDENT | LECTURER}. Login {email,password} trả {token,user}. Me trả User.
- Topic {id,name,students:User[],lecturer:User,progress:number,tasks:Task[],planFile:PlanFile|null} cho cả danh sách và chi tiết. Trường `students` thay thế `student`.
- POST /students {fullName,email,password} tạo tài khoản STUDENT, trả 201 và User. Email được chuẩn hóa về chữ thường và phải duy nhất.
- GET /students/available trả User[] chỉ gồm sinh viên chưa có đề tài trong hệ thống.
- POST /topics {name,studentIds:number[]} tạo đề tài do giảng viên hiện tại phụ trách, trả 201 và Topic.
- POST /topics/{id}/students {studentIds:number[]} bổ sung thành viên, trả 200 và Topic. Chỉ giảng viên phụ trách được bổ sung.

Bốn API quản lý trên chỉ dành cho giảng viên. Danh sách ID phải khác rỗng, không trùng và gồm các sinh viên chưa có đề tài. Cả nhóm sau khi ghi phải có từ 1 đến 4 người. Nếu có lỗi, toàn bộ lần gán bị hủy. Mã 400 cho đầu vào không hợp lệ, 403 cho thiếu quyền, 409 khi email trùng, sinh viên đã được gán hoặc nhóm không còn đủ chỗ.

- POST /topics/{id}/plan multipart trường file thay tệp tham khảo và trả PlanFile {originalName,sizeBytes,createdAt}. GET /topics/{id}/plan/file tải tệp hiện tại.
- Task {id,topicId,name,description,weight:number,deadline,status: IN_PROGRESS | PENDING | COMPLETED,submittedDocumentId:number|null,sortOrder:number}. POST/PATCH {name,description,weight,deadline} trả Task.
- GET /tasks/{id}/documents mới nhất trước, POST multipart trường file trả Doc. Doc {id,taskId,originalName,mimeType,sizeBytes,version,createdAt,reviews:Review[]}. Review {id,documentId,decision: APPROVED | CHANGES_REQUESTED,content,createdAt}. GET /documents/{id}/file trả blob.
- GET comments mảng phẳng. CommentDto {id,documentId,author:User,content,parentId:number|null,selectedText:string|null,anchorData:object|null,status: OPEN | RESOLVED,createdAt}. POST {content,parentId?,selectedText?,anchorData?}, PATCH {content?,status?} trả CommentDto.
- POST submit {documentId}, POST review {documentId,decision,content}. Trả Task.
