# Hợp đồng giữa React và Spring

API như mục 7.1. Tiền tố /api. JSON camelCase, GET danh sách trả mảng trực tiếp. ID số, ngày yyyy-MM-dd, thời điểm ISO 8601. Lỗi HTTP trả {message}. Authorization Bearer JWT.

- User {id,fullName,email,role: STUDENT | LECTURER}. Login {email,password} trả {token,user}. Me trả User.
- Topic {id,name,student:User,lecturer:User,progress:number,tasks:Task[],planFile:PlanFile|null} cho cả danh sách và chi tiết.
- POST /topics/{id}/plan multipart trường file thay tệp tham khảo và trả PlanFile {originalName,sizeBytes,createdAt}. GET /topics/{id}/plan/file tải tệp hiện tại.
- Task {id,topicId,name,description,weight:number,deadline,status: IN_PROGRESS | PENDING | COMPLETED,submittedDocumentId:number|null,sortOrder:number}. POST/PATCH {name,description,weight,deadline} trả Task.
- GET /tasks/{id}/documents mới nhất trước, POST multipart trường file trả Doc. Doc {id,taskId,originalName,mimeType,sizeBytes,version,createdAt,reviews:Review[]}. Review {id,documentId,decision: APPROVED | CHANGES_REQUESTED,content,createdAt}. GET /documents/{id}/file trả blob.
- GET comments mảng phẳng. CommentDto {id,documentId,author:User,content,parentId:number|null,selectedText:string|null,anchorData:object|null,status: OPEN | RESOLVED,createdAt}. POST {content,parentId?,selectedText?,anchorData?}, PATCH {content?,status?} trả CommentDto.
- POST submit {documentId}, POST review {documentId,decision,content}. Trả Task.
