export interface User {
  id: number
  fullName: string
  email: string
  role: 'STUDENT' | 'LECTURER'
}
export const MAX_STUDENTS = 4

export interface Topic {
  id: number
  name: string
  planFile: { originalName: string; sizeBytes: number; createdAt: string } | null
  students: User[]
  lecturer: User
  progress: number
  tasks: Task[]
}
export type TaskStatus = 'IN_PROGRESS' | 'PENDING' | 'COMPLETED'
export interface Task {
  id: number
  topicId: number
  name: string
  description: string
  weight: number
  deadline: string
  status: TaskStatus
  submittedDocumentId: number | null
  sortOrder: number
}
export interface Doc {
  id: number
  taskId: number
  originalName: string
  mimeType: string
  sizeBytes: number
  version: number
  createdAt: string
  reviews: Review[]
}
export interface Review {
  id: number
  documentId: number
  decision: 'APPROVED' | 'CHANGES_REQUESTED'
  content: string
  createdAt: string
}
export interface CommentDto {
  id: number
  documentId: number
  author: User
  content: string
  parentId: number | null
  selectedText: string | null
  anchorData: any
  status: 'OPEN' | 'RESOLVED'
  createdAt: string
}
