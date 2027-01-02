import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlert, LoaderCircle, Trash2, X } from 'lucide-react'
import { z } from 'zod'
import { toast } from 'sonner'
import { api, errorMessage } from '../api'
import type { Task, Topic } from '../types'
import { percent } from './Overview'

const parseWeight = (s: string) => Number(s.replace(',', '.'))
const formSchema = z.object({
  name: z.string().trim().min(1, 'Nhập tên công việc.').max(200, 'Tối đa 200 ký tự.'),
  description: z.string().trim().max(2000, 'Tối đa 2.000 ký tự.'),
  weight: z.string().trim().regex(/^\d+([,.]\d{1,2})?$/, 'Nhập số với tối đa 2 chữ số thập phân.')
    .refine(s => parseWeight(s) > 0 && parseWeight(s) <= 100, 'Trọng số phải lớn hơn 0 và tối đa 100%.'),
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Chọn ngày nộp hợp lệ.'),
})
type Fields = z.infer<typeof formSchema>
export type TaskAction = { mode: 'create', task?: never } | { mode: 'edit' | 'delete', task: Task }

interface TaskDialogProps {
  topic: Topic
  total: number
  action: TaskAction
  onDismiss: () => void
  onCreated: () => void
}

export default function TaskDialog({ topic, total, action, onDismiss, onCreated }: TaskDialogProps) {
  const { mode, task } = action
  const deleting = mode === 'delete'
  const title = { create: 'Thêm công việc', edit: 'Chỉnh sửa công việc', delete: 'Xóa công việc?' }[mode]
  const confirm = { create: 'Thêm công việc', edit: 'Lưu thay đổi', delete: 'Xóa công việc' }[mode]
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(true)
  const [failure, setFailure] = useState('')
  const [saving, setSaving] = useState(false)
  const [opener] = useState(() => document.activeElement)
  const { register, setFocus, handleSubmit, formState: { errors }, watch } = useForm<Fields>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: task?.name ?? '',
      description: task?.description ?? '',
      weight: task ? String(task.weight) : '',
      deadline: task?.deadline ?? '',
    },
  })
  const nextWeight = parseWeight(watch('weight'))
  const projected = total - (task?.weight ?? 0) + (Number.isFinite(nextWeight) ? nextWeight : 0)

  async function save(fields?: Fields) {
    if (saving) return
    setSaving(true)
    setFailure('')
    try {
      if (mode === 'delete') {
        await api.delete(`/tasks/${task.id}`)
      } else if (fields) {
        const body = { ...fields, weight: parseWeight(fields.weight) }
        if (mode === 'edit') await api.patch(`/tasks/${task.id}`, body)
        else await api.post(`/topics/${topic.id}/tasks`, body)
      }
      await queryClient.invalidateQueries({ queryKey: ['topics'] })
      if (mode === 'create') onCreated()
      toast.success({ create: 'Đã thêm công việc', edit: 'Đã cập nhật công việc', delete: 'Đã xóa công việc' }[mode])
      setOpen(false)
    } catch (error) {
      setFailure(errorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={next => { if (!saving) setOpen(next) }}>
      <Dialog.Portal>
        <Dialog.Overlay className="tt-curtain" />
        <Dialog.Content className="tt-dialog"
          onOpenAutoFocus={event => {
            if (!deleting) {
              event.preventDefault()
              setFocus('name')
            }
          }}
          onCloseAutoFocus={event => {
            event.preventDefault()
            if (!open) {
              onDismiss()
              if (opener instanceof HTMLElement) opener.focus()
            }
          }}>
          <div className="tt-dialog-head">
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close className="tt-icon" disabled={saving} aria-label="Đóng"><X size={20} /></Dialog.Close>
          </div>
          <Dialog.Description className="tt-note">
            {deleting
              ? <>Công việc <strong>“{task.name}”</strong> cùng các tài liệu và nhận xét liên quan sẽ bị xóa. Bạn không thể hoàn tác thao tác này.</>
              : <>Tổng trọng số dự kiến <strong>{percent(projected)}</strong>. Cần đủ 100% trước khi gửi duyệt.</>}
          </Dialog.Description>
          <form noValidate onSubmit={deleting ? e => { e.preventDefault(); void save() } : handleSubmit(save)}>
            {!deleting && (
              <fieldset disabled={saving}>
                <label>
                  Tên công việc
                  <input {...register('name')} required aria-invalid={!!errors.name} maxLength={200}
                    placeholder="Ví dụ: Viết đề cương nghiên cứu" />
                  {errors.name && <span role="alert">{errors.name.message}</span>}
                </label>
                <label>
                  Mô tả
                  <textarea {...register('description')} aria-invalid={!!errors.description} maxLength={2000}
                    placeholder="Nội dung và kết quả mong đợi (không bắt buộc)" rows={3} />
                  {errors.description && <span role="alert">{errors.description.message}</span>}
                </label>
                <div className="tt-fields">
                  <label>
                    Trọng số (%)
                    <input {...register('weight')} inputMode="decimal" required maxLength={6}
                      aria-invalid={!!errors.weight} placeholder="Ví dụ: 20" />
                    {errors.weight && <span role="alert">{errors.weight.message}</span>}
                  </label>
                  <label>
                    Hạn nộp
                    <input type="date" {...register('deadline')} required aria-invalid={!!errors.deadline} />
                    {errors.deadline && <span role="alert">{errors.deadline.message}</span>}
                  </label>
                </div>
              </fieldset>
            )}
            {failure && <p className="tt-error" role="alert"><CircleAlert size={18} />{failure}</p>}
            <div className="tt-buttons">
              <Dialog.Close className="tt-button" type="button" disabled={saving}>Hủy</Dialog.Close>
              <button className="tt-button" data-kind={deleting ? 'danger' : 'primary'} type="submit" disabled={saving}>
                {saving ? <LoaderCircle className="animate-spin" size={18} /> : deleting && <Trash2 size={17} />}
                {confirm}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
