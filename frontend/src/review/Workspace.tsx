import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, CalendarDays, Check, ChevronDown, Download, FileText, FileUp, Inbox, Info, LoaderCircle, Minus, Plus, Send, Upload, X } from 'lucide-react'
import { toast } from 'sonner'
import type { CommentDto, Doc, Task, Topic, User } from '../types'
import { api, errorMessage } from '../api'
import Discussion, { scrollBehavior } from './Discussion'
import Viewer, { Loading } from './Viewer'
import Divider from './Divider'
import type { Quote } from './anchors'
import './review.css'

const states = { IN_PROGRESS: 'Đang làm', PENDING: 'Chờ duyệt', COMPLETED: 'Hoàn thành' }
const actions = { SUBMIT: 'Gửi duyệt', APPROVED: 'Phê duyệt', CHANGES_REQUESTED: 'Yêu cầu sửa', INFO: 'Chi tiết công việc' }
type Action = keyof typeof actions
type WorkspaceProps = { user: User; task: Task; topic: Topic }
const emptyComments: CommentDto[] = []

export default function Workspace({ user, task, topic }: WorkspaceProps) {
  const [params, setParams] = useSearchParams()
  const input = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [action, setAction] = useState<Action>()
  const client = useQueryClient()
  const lecturer = user.role === 'LECTURER'
  const writable = !lecturer && task.status === 'IN_PROGRESS'
  const endpoint = '/tasks/' + task.id
  const key = ['documents', task.id]
  const docs = useQuery({
    queryKey: key,
    queryFn: async ({ signal }) => (await api.get<Doc[]>(endpoint + '/documents', { signal })).data,
    refetchInterval: 7000,
  })
  const versions = docs.data ?? []
  const latest = versions[0]
  const doc = versions.find(item => item.id === Number(params.get('doc'))) ?? latest
  const requested = doc?.reviews.some(review => review.decision === 'CHANGES_REQUESTED')
  const total = topic.tasks.reduce((sum, item) => sum + Math.round(item.weight * 100), 0) / 100
  const reviewable = lecturer && task.status === 'PENDING' && doc && task.submittedDocumentId === doc.id
  const choose = (id: number) => setParams({ doc: String(id) }, { replace: true })

  useEffect(() => {
    if (doc && Number(params.get('doc')) !== doc.id) setParams({ doc: String(doc.id) }, { replace: true })
  }, [doc, params, setParams])

  const upload = useMutation({
    mutationFn: async (file: File) => {
      const data = new FormData()
      data.append('file', file)
      return (await api.post<Doc>(endpoint + '/documents', data)).data
    },
    onSuccess: async data => {
      await client.cancelQueries({ queryKey: key })
      client.setQueryData<Doc[]>(key, (old = []) => [data, ...old.filter(item => item.id !== data.id)])
      choose(data.id)
      toast.success('Đã tải lên phiên bản ' + data.version)
    },
    onError: e => toast.error(errorMessage(e)),
  })

  function addFile(file?: File) {
    if (!file || !writable || upload.isPending) return
    if (!/\.(pdf|docx)$/i.test(file.name)) return toast.error('Chỉ hỗ trợ tệp DOCX và PDF.')
    if (!file.size || file.size > 30 * 1024 * 1024) return toast.error('Chọn tệp có nội dung, tối đa 30 MB.')
    upload.mutate(file)
  }

  const transition = useMutation({
    mutationFn: async (content: string) => {
      if (action === 'SUBMIT') await api.post(endpoint + '/submit', { documentId: doc.id })
      else await api.post(endpoint + '/review', { documentId: doc.id, content, decision: action })
    },
    onSuccess: () => {
      setAction(undefined)
      toast.success(action === 'SUBMIT' ? 'Đã gửi duyệt' : action === 'APPROVED' ? 'Đã phê duyệt' : 'Đã gửi yêu cầu chỉnh sửa')
    },
    onError: e => { setAction(undefined); toast.error(errorMessage(e)) },
    onSettled: () => Promise.all([
      client.invalidateQueries({ queryKey: key }),
      client.invalidateQueries({ queryKey: ['topics'] }),
    ]),
  })

  const busy = upload.isPending || transition.isPending
  const uploadButton = <button className="rv-btn" disabled={busy} onClick={() => input.current?.click()}>
    {upload.isPending ? <LoaderCircle size={16} className="rv-spin" /> : <Upload size={16} />}
    {upload.isPending ? 'Đang tải lên…' : doc ? 'Tải bản mới' : 'Tải tài liệu lên'}
  </button>

  return <main className="rv-workspace" onDragOver={event => {
    event.preventDefault()
    if (writable && !busy) setDragging(true)
  }} onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragging(false) }}
    onDrop={event => {
      event.preventDefault()
      setDragging(false)
      if (!busy) addFile(event.dataTransfer.files[0])
    }}>
    <input type="file" accept=".docx,.pdf" hidden ref={input} aria-label="Chọn tài liệu" onChange={event => {
      addFile(event.currentTarget.files?.[0])
      event.currentTarget.value = ''
    }} />
    {dragging && <div className="rv-drop"><FileUp />Thả tệp DOCX hoặc PDF để tải lên</div>}
    <div className="rv-heading">
      <Link className="rv-btn rv-back" to={'/topics/' + topic.id} aria-label="Về kế hoạch"><ArrowLeft size={19} /></Link>
      <div className="rv-task">
        <div><h1 title={task.name}>{task.name}</h1>
          <button aria-label="Chi tiết công việc" className="rv-icon" onClick={() => setAction('INFO')}><Info size={16} /></button>
        </div>
        <div className="rv-meta">
          <span className="rv-status" data-state={task.status}>{states[task.status]}</span>
          <span><CalendarDays size={14} />{task.deadline.split('-').reverse().join('/')}</span>
          <span>Trọng số {task.weight}%</span>
        </div>
      </div>
      <div className="rv-actions">
        {writable && doc && uploadButton}
        {writable && doc && doc.id === latest.id && !requested && <button className="rv-btn rv-primary" disabled={busy}
          onClick={() => total === 100 ? setAction('SUBMIT') : toast.error('Tổng trọng số hiện là ' + total + '%. Hãy điều chỉnh kế hoạch về 100% trước khi gửi.')}>
          <Send size={16} />Gửi duyệt</button>}
        {reviewable && <>
          <button className="rv-btn" disabled={busy} onClick={() => setAction('CHANGES_REQUESTED')}>Yêu cầu sửa</button>
          <button className="rv-btn rv-primary" disabled={busy} onClick={() => setAction('APPROVED')}><Check size={17} />Phê duyệt</button>
        </>}
        {doc && doc.id !== latest.id && <button className="rv-btn rv-primary" onClick={() => choose(latest.id)}>Xem bản mới nhất</button>}
      </div>
    </div>
    {doc ? <DocumentWorkspace key={doc.id} doc={doc} user={user} versions={versions} choose={choose} /> :
      <section className="rv-panel rv-center rv-empty">
        {docs.isPending ? <Loading /> : docs.error ? <>
          <p role="alert">{errorMessage(docs.error)}</p>
          <button className="rv-btn" onClick={() => docs.refetch()}>Thử lại</button>
        </> : <>
          <span className="rv-empty-icon">{writable ? <FileUp size={32} /> : <Inbox size={32} />}</span>
          <h2>Chưa có tài liệu</h2>
          <p>{writable ? 'Kéo thả tệp DOCX hoặc PDF vào đây. Dung lượng tối đa 30 MB.' : 'Sinh viên chưa tải tài liệu lên cho công việc này.'}</p>
          {writable && uploadButton}
        </>}
      </section>}
    {action && <ActionDialog task={task} doc={doc} action={action} busy={busy} onClose={() => setAction(undefined)}
      confirm={content => transition.mutate(content)} />}
  </main>
}

function DocumentWorkspace({ user, doc, versions, choose }: { user: User; doc: Doc; versions: Doc[]; choose: (id: number) => void }) {
  const [zoom, setZoom] = useState(100)
  const [ratio, setRatio] = useState(() => Number(localStorage.getItem('thesis.ratio')) || 70)
  const [quote, setQuote] = useState<Quote | null>(null)
  const [active, setActive] = useState<number | null>(null)
  const [discussion, setDiscussion] = useState(false)
  const section = useRef<HTMLElement>(null)
  const endpoint = '/documents/' + doc.id
  const pdf = /\.pdf$/i.test(doc.originalName)
  const file = useQuery({
    queryKey: ['file', doc.id],
    queryFn: async ({ signal }) => (await api.get<Blob>(endpoint + '/file', { signal, responseType: 'blob' })).data,
    staleTime: Infinity,
    gcTime: 30000,
  })
  const comments = useQuery({
    queryKey: ['comments', doc.id],
    queryFn: async ({ signal }) => (await api.get<CommentDto[]>(endpoint + '/comments', { signal })).data,
    refetchInterval: 6000,
  })

  function download() {
    if (!file.data) return
    const link = document.createElement('a')
    link.href = URL.createObjectURL(file.data)
    link.download = doc.originalName
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  }

  function locate(id: number) {
    const target = section.current?.querySelector<HTMLElement>('[data-comment-id="' + id + '"]')
    const viewport = section.current?.querySelector('.rv-scroll')
    if (!target || !viewport) {
      toast.info('Không tìm thấy vị trí đoạn trích trong tài liệu.')
      return
    }
    setActive(id)
    setDiscussion(false)
    const bounds = viewport.getBoundingClientRect()
    const rect = target.getBoundingClientRect()
    viewport.scrollBy({
      top: rect.top - bounds.top - bounds.height * 0.36,
      left: rect.left - bounds.left - bounds.width * 0.25,
      behavior: scrollBehavior(),
    })
  }

  return <>
    <div className="rv-tabs">
      <button aria-pressed={!discussion} onClick={() => setDiscussion(false)}>Tài liệu</button>
      <button aria-pressed={discussion} onClick={() => setDiscussion(true)}>Nhận xét ({comments.data?.length ?? 0})</button>
    </div>
    <div className="rv-columns" data-discussion={discussion}
      style={{gridTemplateColumns: 'minmax(445px,' + ratio + 'fr) 18px minmax(330px,' + (100-ratio) + 'fr)'}}>
      <section className="rv-panel rv-document" ref={section} aria-label="Tài liệu">
        <div className="rv-toolbar">
          <div className="rv-filename">
            <span data-pdf={pdf}><FileText size={18} /></span>
            <b title={doc.originalName}>{doc.originalName}</b>
          </div>
          <div className="rv-version">
            <select value={doc.id} onChange={event => choose(Number(event.target.value))} aria-label="Phiên bản">
              {versions.map(item => <option value={item.id} key={item.id}>Phiên bản {item.version}</option>)}
            </select>
            <ChevronDown size={14} />
          </div>
          <div className="rv-zoom">
            <button className="rv-icon" aria-label="Thu nhỏ" disabled={zoom <= 50} onClick={() => setZoom(z => z - 25)}><Minus size={16} /></button>
            <button aria-label="Vừa chiều rộng" title="Vừa chiều rộng" onClick={() => setZoom(100)}>{zoom}%</button>
            <button className="rv-icon" aria-label="Phóng to" disabled={zoom >= 200} onClick={() => setZoom(z => z + 25)}><Plus size={16} /></button>
          </div>
          <button className="rv-icon" title="Tải xuống" aria-label="Tải xuống" disabled={!file.data} onClick={download}><Download size={18} /></button>
        </div>
        {file.data ? <Viewer file={file.data} pdf={pdf} zoom={zoom} comments={comments.data ?? emptyComments}
          active={active} draft={quote} onQuote={value => { setQuote(value); setDiscussion(true); setActive(null) }} />
          : file.error ? <div className="rv-center" role="alert">Không thể tải tài liệu.
            <button className="rv-btn" onClick={() => file.refetch()}>Thử lại</button>
          </div> : <Loading />}
      </section>
      <Divider value={ratio} change={setRatio} />
      <Discussion doc={doc} user={user} comments={comments.data ?? emptyComments}
        error={comments.isError} loading={comments.isPending} active={active} locate={locate}
        quote={quote} cancelQuote={() => setQuote(null)} />
    </div>
  </>
}

type DialogProps = {
  task: Task
  doc?: Doc
  action: Action
  busy: boolean
  onClose: () => void
  confirm: (content: string) => void
}
function ActionDialog({ task, doc, action, busy, onClose, confirm }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const [text, setText] = useState('')
  const required = action === 'CHANGES_REQUESTED'
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog ref={ref} className="rv-modal" aria-labelledby="rv-action" onCancel={event => { event.preventDefault(); if (!busy) onClose() }}>
    <form onSubmit={event => {
      event.preventDefault()
      if (!busy && action !== 'INFO' && (!required || text.trim())) confirm(text.trim())
    }}>
      <div><h2 id="rv-action">{actions[action]}</h2>
        <button className="rv-icon" type="button" disabled={busy} onClick={onClose} aria-label="Đóng"><X size={18} /></button>
      </div>
      {action === 'INFO' ? <>
        <b>{task.name}</b>
        <p>{task.description || 'Chưa có mô tả cho công việc này.'}</p>
      </> : <>
        <p>Phiên bản {doc?.version} · {doc?.originalName}</p>
        {action === 'SUBMIT' ? <p>Công việc và tài liệu sẽ được khóa trong thời gian chờ giảng viên duyệt.</p> :
          <label>{required ? 'Nội dung cần chỉnh sửa' : 'Lời nhắn cho sinh viên (không bắt buộc)'}
            <textarea autoFocus rows={4} maxLength={2000} value={text} required={required} onChange={event => setText(event.target.value)} />
          </label>}
        <div>
          <button type="button" className="rv-btn" disabled={busy} onClick={onClose}>Hủy</button>
          <button className="rv-btn rv-primary" disabled={busy || (required && !text.trim())}>{actions[action]}</button>
        </div>
      </>}
    </form>
  </dialog>
}
