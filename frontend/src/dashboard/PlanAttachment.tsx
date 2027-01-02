import { useRef } from 'react'
import * as Menu from '@radix-ui/react-dropdown-menu'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Download, LoaderCircle, Paperclip, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { api, errorMessage } from '../api'
import type { Topic } from '../types'

export default function PlanAttachment({ topic, student }: { topic: Topic, student: boolean }) {
  const picker = useRef<HTMLInputElement>(null)
  const queryClient = useQueryClient()
  const endpoint = `/topics/${topic.id}/plan`
  const file = topic.planFile
  const title = file ? `Kế hoạch tham khảo – ${file.originalName}` : 'Kế hoạch tham khảo'

  const upload = useMutation({
    mutationFn: async (selected: File) => {
      const form = new FormData()
      form.append('file', selected)
      await api.post(endpoint, form)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['topics'] })
      toast.success('Đã cập nhật tệp kế hoạch tham khảo')
    },
    onError: error => toast.error(errorMessage(error)),
  })

  const download = useMutation({
    mutationFn: async (name: string) => {
      const { data } = await api.get<Blob>(endpoint + '/file', { responseType: 'blob' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(data)
      link.download = name
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 30000)
    },
    onError: error => toast.error(errorMessage(error)),
  })
  const busy = upload.isPending || download.isPending

  return (
    <Menu.Root modal={false}>
      <Menu.Trigger className="tt-icon tt-attachment" data-attached={!!file}
        title={title} aria-label={title} aria-busy={busy} disabled={busy}>
        {busy ? <LoaderCircle className="animate-spin" size={18} /> : <Paperclip size={18} />}
      </Menu.Trigger>
      {student && (
        <input hidden ref={picker} type="file" accept=".docx,.pdf" aria-label="Chọn tệp kế hoạch tham khảo"
          onChange={e => {
            const selected = e.target.files?.[0]
            e.target.value = ''
            if (!selected) return
            if (!/\.(docx|pdf)$/i.test(selected.name)) return toast.error('Chỉ hỗ trợ tệp DOCX và PDF.')
            if (!selected.size || selected.size > 30 * 1024 * 1024)
              return toast.error('Chọn tệp có nội dung, tối đa 30 MB.')
            upload.mutate(selected)
          }} />
      )}
      <Menu.Portal>
        <Menu.Content className="tt-filter-menu tt-attachment-menu" align="start" sideOffset={6} collisionPadding={12}>
          <Menu.Label className="tt-attachment-label">
            <strong>Kế hoạch tham khảo</strong>
            {file ? <>
              <span>{file.originalName}</span>
              <small>{Math.ceil(file.sizeBytes / 1024).toLocaleString('vi-VN')} KB · {new Date(file.createdAt).toLocaleDateString('vi-VN')}</small>
            </> : !student && <span>Sinh viên chưa đính kèm tệp.</span>}
            {student && <small>DOCX hoặc PDF, tối đa 30 MB.</small>}
          </Menu.Label>
          <Menu.Group>
            {file && <Menu.Item onSelect={() => download.mutate(file.originalName)}>
              <Download size={16} />Tải xuống
            </Menu.Item>}
            {student && <Menu.Item onSelect={() => picker.current?.click()}>
              <Upload size={16} />{file ? 'Thay tệp hiện tại' : 'Đính kèm tệp'}
            </Menu.Item>}
          </Menu.Group>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  )
}
