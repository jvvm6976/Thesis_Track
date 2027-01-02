import { useState, type FormEvent } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { CircleAlert, Eye, EyeOff, LoaderCircle, Search, UserPlus, X } from 'lucide-react'
import { toast } from 'sonner'
import { api, errorMessage } from '../api'
import { MAX_STUDENTS, type Topic, type User } from '../types'
import './dashboard.css'
import './team-dialog.css'

interface Props {
  mode: 'account' | 'topic' | 'add'
  topic?: Topic
  onClose: () => void
  onCreated?: (topic: Topic) => void
}

const availableKey = ['students', 'available']
const accountSchema = z.object({
  fullName: z.string().trim().min(1, 'Nhập họ và tên sinh viên.').max(160, 'Tối đa 160 ký tự.'),
  email: z.string().trim().email('Nhập địa chỉ email hợp lệ.').max(254, 'Tối đa 254 ký tự.'),
  password: z.string().min(8, 'Mật khẩu cần ít nhất 8 ký tự.')
    .refine(value => value.trim().length > 0, 'Mật khẩu không được chỉ chứa khoảng trắng.')
    .refine(value => new TextEncoder().encode(value).length <= 72, 'Mật khẩu quá dài. Tối đa 72 byte UTF-8.'),
})
type Credentials = z.infer<typeof accountSchema>

export function normalizeSearch(text: string) {
  return text.trim().toLowerCase().normalize('NFD').replace(/\p{M}+/gu, '').replaceAll('đ', 'd')
}

function AccountForm({ busy, save, back }: {
  busy: boolean
  save: (fields: Credentials) => Promise<void>
  back?: () => void
}) {
  const [visible, setVisible] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<Credentials>({
    resolver: zodResolver(accountSchema),
  })
  return (
    <form noValidate onSubmit={handleSubmit(save)} className="tt-team-step" autoComplete="off">
      <fieldset disabled={busy}>
        <label>
          Họ và tên
          <input {...register('fullName')} aria-label="Họ và tên" autoFocus required maxLength={160}
            aria-invalid={!!errors.fullName} placeholder="Nguyễn Minh Anh" />
          {errors.fullName && <span role="alert">{errors.fullName.message}</span>}
        </label>
        <label>
          Email
          <input {...register('email')} aria-label="Email" type="email" required maxLength={254}
            aria-invalid={!!errors.email} placeholder="sinhvien@truong.edu.vn" />
          {errors.email && <span role="alert">{errors.email.message}</span>}
        </label>
        <div className="tt-team-field">
          <label htmlFor="team-password">Mật khẩu</label>
          <div className="tt-team-password">
            <input {...register('password')} id="team-password" type={visible ? 'text' : 'password'}
              required aria-invalid={!!errors.password} autoComplete="new-password" placeholder="Ít nhất 8 ký tự" />
            <button type="button" className="tt-icon" aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={17} /> : <Eye size={17} />}</button>
          </div>
          {errors.password && <span role="alert">{errors.password.message}</span>}
        </div>
      </fieldset>
      <div className="tt-buttons">
        {back ? <button type="button" className="tt-button" disabled={busy} onClick={back}>Quay lại</button>
          : <Dialog.Close type="button" className="tt-button" disabled={busy}>Hủy</Dialog.Close>}
        <button type="submit" className="tt-button" data-kind="primary" disabled={busy}>
          {busy && <LoaderCircle size={16} className="animate-spin" />}Tạo tài khoản
        </button>
      </div>
    </form>
  )
}

export default function TeamDialog({ mode, topic, onClose, onCreated }: Props) {
  const [opener] = useState(() => document.activeElement)
  const [open, setOpen] = useState(true)
  const [account, setAccount] = useState(mode === 'account')
  const [name, setName] = useState('')
  const [search, setSearch] = useState('')
  const [ids, setIds] = useState<number[]>([])
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)
  const client = useQueryClient()
  const available = useQuery({
    queryKey: availableKey,
    queryFn: async ({ signal }) => (await api.get<User[]>('/students/available', { signal })).data,
    enabled: open && mode !== 'account',
    staleTime: 0,
    refetchInterval: 10000,
  })
  const members = topic?.students ?? []
  const slots = MAX_STUDENTS - members.length
  const students = (available.data ?? []).filter(s => !members.some(m => m.id === s.id))
  // A different lecturer may assign a student while this form is open.
  const selected = students.filter(s => ids.includes(s.id))
  const selectionChanged = selected.length !== ids.length
  const remaining = slots - selected.length
  const query = normalizeSearch(search)
  const matches = students.filter(s => !query || normalizeSearch(s.fullName + ' ' + s.email).includes(query))
  const action = mode === 'add' ? 'Thêm sinh viên' : 'Tạo đề tài'
  const title = account ? 'Tạo tài khoản sinh viên' : action
  const inline = account && mode !== 'account'
  const valid = (mode === 'add' ? !!topic : !!name.trim()) && selected.length > 0
    && remaining >= 0 && !selectionChanged && !available.isError

  function changeStep(next: boolean) {
    setFailure('')
    setAccount(next)
  }

  function toggle(id: number) {
    setFailure('')
    setIds(selected.some(s => s.id === id)
      ? selected.filter(s => s.id !== id).map(s => s.id)
      : [...selected.map(s => s.id), id])
  }

  async function saveAccount(fields: Credentials) {
    if (busy) return
    setBusy(true)
    setFailure('')
    try {
      // Keep credentials out of the query and mutation caches.
      const { data: student } = await api.post<User>('/students', fields)
      if (inline) {
        await client.cancelQueries({ queryKey: availableKey })
        client.setQueryData<User[]>(availableKey, (old = []) => [student, ...old.filter(s => s.id !== student.id)])
        setIds([...selected.map(s => s.id), student.id])
        setSearch('')
        changeStep(false)
      } else {
        setOpen(false)
      }
      toast.success('Đã tạo tài khoản cho ' + student.fullName)
      void client.invalidateQueries({ queryKey: availableKey })
    } catch (error) {
      setFailure(errorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  async function saveTopic(event: FormEvent) {
    event.preventDefault()
    if (!valid || busy) return
    setBusy(true)
    setFailure('')
    const studentIds = selected.map(student => student.id)
    try {
      if (mode === 'add' && topic) {
        await api.post('/topics/' + topic.id + '/students', { studentIds })
      } else {
        const { data } = await api.post<Topic>('/topics', { name: name.trim(), studentIds })
        onCreated?.(data)
      }
      toast.success(mode === 'add' ? 'Đã thêm sinh viên vào đề tài' : 'Đã tạo đề tài')
      setOpen(false)
    } catch (error) {
      setFailure(errorMessage(error))
    } finally {
      await Promise.all([
        client.invalidateQueries({ queryKey: ['topics'] }),
        client.invalidateQueries({ queryKey: availableKey }),
      ])
      setBusy(false)
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={next => { if (!busy) setOpen(next) }}>
      <Dialog.Portal>
        <Dialog.Overlay className="tt-curtain" />
        <Dialog.Content className="tt-dialog tt-team" onOpenAutoFocus={e => e.preventDefault()}
          onEscapeKeyDown={event => {
            if (inline) {
              event.preventDefault()
              if (!busy) changeStep(false)
            }
          }}
          onCloseAutoFocus={event => {
            event.preventDefault()
            if (open) return
            onClose()
            if (opener instanceof HTMLElement) opener.focus()
          }}>
          <div className="tt-dialog-head">
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close className="tt-icon" disabled={busy} aria-label="Đóng"><X size={20} /></Dialog.Close>
          </div>
          <Dialog.Description className="tt-note">
            {account ? (inline ? 'Sau khi tạo tài khoản, sinh viên sẽ được chọn trong biểu mẫu đề tài.'
              : 'Sinh viên dùng email và mật khẩu này để đăng nhập.')
              : topic ? <strong>{topic.name}</strong> : <>Chọn từ 1 đến {MAX_STUDENTS} sinh viên chưa có đề tài.</>}
          </Dialog.Description>
          {failure && <div className="tt-error" role="alert"><CircleAlert size={17} />{failure}</div>}
          {account ? <AccountForm busy={busy} save={saveAccount} back={inline ? () => changeStep(false) : undefined} />
            : <form className="tt-team-step" onSubmit={saveTopic}>
              <fieldset disabled={busy}>
                {mode === 'topic' && <label>
                  Tên đề tài
                  <textarea autoFocus required name="name" maxLength={500} rows={2} placeholder="Nhập tên đề tài khóa luận"
                    value={name} onChange={event => setName(event.target.value)} />
                </label>}
                <div className="tt-team-field">
                  <div className="tt-team-caption">
                    <strong>Sinh viên tham gia</strong>
                    <span role="status">{remaining > 0 ? 'Còn ' + remaining + ' chỗ' : remaining === 0 ? 'Đã đủ nhóm' : 'Vượt giới hạn'} · {members.length + selected.length}/{MAX_STUDENTS}</span>
                  </div>
                  <div className="tt-team-chips">
                    {members.map(s => <span key={s.id} title={s.email}>{s.fullName}</span>)}
                    {selected.map(s => <button key={s.id} type="button" title={s.email}
                      aria-label={'Bỏ chọn ' + s.fullName} onClick={() => toggle(s.id)}>
                      {s.fullName}<X size={14} /></button>)}
                  </div>
                  {selectionChanged && <div className="tt-team-changed" role="alert">
                    Một số sinh viên vừa được phân công. Hãy kiểm tra lại danh sách.
                    <button type="button" onClick={() => {
                      setIds(selected.map(s => s.id))
                      setFailure('')
                    }}>Đã kiểm tra</button>
                  </div>}
                  {remaining < 0 && <span role="alert">Nhóm vừa có thêm thành viên. Hãy bỏ chọn bớt sinh viên.</span>}
                  <div className="tt-team-search">
                    <Search size={17} />
                    <input type="search" aria-label="Tìm sinh viên" placeholder="Tìm theo tên hoặc email"
                      value={search} autoFocus={mode === 'add'} onChange={event => setSearch(event.target.value)}
                      onKeyDown={event => { if (event.key === 'Enter') event.preventDefault() }} />
                  </div>
                  <div className="tt-team-list" role="group" aria-label="Sinh viên chưa có đề tài">
                    {available.isPending ? <p role="status">Đang tải danh sách…</p>
                      : available.isError ? <p role="alert">{errorMessage(available.error)}{' '}
                        <button type="button" onClick={() => available.refetch()}>Thử lại</button></p>
                      : !matches.length ? <p>{query ? 'Không tìm thấy sinh viên phù hợp.' : 'Chưa có sinh viên nào có thể tham gia.'}</p>
                      : matches.map(s => {
                        const checked = ids.includes(s.id)
                        return <label key={s.id} className="tt-team-row">
                          <input type="checkbox" checked={checked} disabled={!checked && remaining <= 0}
                            onChange={() => toggle(s.id)} />
                          <span>{s.fullName}<small>{s.email}</small></span>
                        </label>
                      })}
                  </div>
                  {remaining > 0 && <button type="button" className="tt-team-new" onClick={() => changeStep(true)}>
                    <UserPlus size={16} />Tạo tài khoản sinh viên
                  </button>}
                </div>
              </fieldset>
              <div className="tt-buttons">
                <Dialog.Close type="button" className="tt-button" disabled={busy}>Hủy</Dialog.Close>
                <button className="tt-button" data-kind="primary" type="submit" disabled={busy || !valid}>
                  {busy && <LoaderCircle size={16} className="animate-spin" />}{action}
                </button>
              </div>
            </form>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
