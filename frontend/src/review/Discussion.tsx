import { useEffect, useRef, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CheckCheck, CircleCheck, CornerDownRight, MessageCircle, MessageSquareText, Pencil, Reply, RotateCcw, Send, X } from 'lucide-react'
import { toast } from 'sonner'
import { api, errorMessage } from '../api'
import type { CommentDto, Doc, User } from '../types'
import type { Quote } from './anchors'

const when = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' })
const filters = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'OPEN', label: 'Đang mở' },
  { value: 'RESOLVED', label: 'Đã giải quyết' },
] as const

type Props = {
  user: User
  doc: Doc
  comments: CommentDto[]
  error: boolean
  loading: boolean
  active: number | null
  locate: (id: number) => void
  quote: Quote | null
  cancelQuote: () => void
}

export default function Discussion({ user, doc, comments, error, loading, active, locate, quote, cancelQuote }: Props) {
  const [filter, setFilter] = useState<typeof filters[number]['value']>('ALL')
  const [mode, setMode] = useState<{ kind: 'reply' | 'edit'; item: CommentDto } | null>(null)
  const [text, setText] = useState('')
  const input = useRef<HTMLTextAreaElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const client = useQueryClient()
  const lecturer = user.role === 'LECTURER'
  const key = ['comments', doc.id]

  useEffect(() => {
    if (quote) {
      if (mode) setText('')
      setMode(null)
      input.current?.focus({ preventScroll: true })
    }
  }, [quote]) // A fresh selection always starts a top-level discussion.

  function reset() {
    cancelQuote()
    setText('')
    setMode(null)
  }

  function compose(kind: 'reply' | 'edit', item: CommentDto) {
    cancelQuote()
    setMode({ kind, item })
    setText(kind === 'edit' ? item.content : '')
    input.current?.focus({ preventScroll: true })
  }

  const save = useMutation({
    mutationFn: async () => {
      const content = text.trim()
      if (mode?.kind === 'edit') return (await api.patch<CommentDto>('/comments/' + mode.item.id, { content })).data
      return (await api.post<CommentDto>('/documents/' + doc.id + '/comments',
        { content, parentId: mode?.item.id, ...quote })).data
    },
    onSuccess: async data => {
      reset()
      setFilter('ALL')
      await client.invalidateQueries({ queryKey: key })
      requestAnimationFrame(() => {
        list.current?.querySelector('[data-message="' + data.id + '"]')?.scrollIntoView({ block: 'nearest', behavior: scrollBehavior() })
      })
    },
    onError: e => toast.error(errorMessage(e)),
  })

  const resolve = useMutation({
    mutationFn: (item: CommentDto) => api.patch('/comments/' + item.id,
      { status: item.status === 'OPEN' ? 'RESOLVED' : 'OPEN' }),
    onSuccess: () => client.invalidateQueries({ queryKey: key }),
    onError: e => toast.error(errorMessage(e)),
  })

  const threads = comments.filter(item => item.parentId == null && (filter === 'ALL' || item.status === filter))
  const replies = new Map<number, CommentDto[]>()
  for (const item of comments) {
    if (!item.parentId) continue
    const group = replies.get(item.parentId) ?? []
    group.push(item)
    replies.set(item.parentId, group)
  }

  function message(item: CommentDto, closed: boolean) {
    return <div data-message={item.id} key={item.id} className={item.parentId ? 'rv-reply' : ''}>
      <div className="rv-author">
        {item.parentId && <CornerDownRight size={14} />}
        <span className="rv-avatar" data-teacher={item.author.role === 'LECTURER'}>{item.author.fullName.trim().split(' ').at(-1)?.[0]}</span>
        <div><b>{item.author.fullName}</b><time dateTime={item.createdAt}>{when.format(new Date(item.createdAt))}</time></div>
        {item.author.id === user.id && !closed && <button className="rv-icon" title="Sửa nhận xét" aria-label="Sửa nhận xét"
          disabled={save.isPending} onClick={() => compose('edit', item)}><Pencil size={14} /></button>}
      </div>
      {item.selectedText && <button className="rv-excerpt" title="Đi đến đoạn trích"
        onClick={() => locate(item.id)}>{item.selectedText}</button>}
      <p>{item.content}</p>
    </div>
  }

  const placeholder = mode?.kind === 'edit' ? 'Sửa nội dung' : mode ? 'Viết phản hồi…' :
    lecturer || quote ? 'Viết nhận xét…' : 'Đặt câu hỏi…'

  return <aside className="rv-panel rv-discussion" aria-label="Nhận xét và hỏi đáp">
    <div className="rv-discussion-head">
      <h2><MessageSquareText size={19} /> Nhận xét <span>{comments.length}</span></h2>
      <div className="rv-filters">
        {filters.map(option => <button key={option.value} aria-pressed={filter === option.value}
          onClick={() => setFilter(option.value)}>{option.label}</button>)}
      </div>
    </div>
    <div ref={list} className="rv-thread-list">
      {doc.reviews.map(review => <section key={review.id} className="rv-decision" data-approved={review.decision === 'APPROVED'}>
        <b>{review.decision === 'APPROVED' ? 'Đã phê duyệt' : 'Yêu cầu chỉnh sửa'}</b>
        <time dateTime={review.createdAt}>{when.format(new Date(review.createdAt))}</time>
        {review.content && <p>{review.content}</p>}
      </section>)}
      {error && <p role="alert">Chưa tải được nhận xét. Hệ thống sẽ thử lại.</p>}
      {loading && <p role="status">Đang tải nhận xét…</p>}
      {!loading && !error && !threads.length && <div className="rv-center">
        <span className="rv-empty-icon"><MessageCircle size={23} /></span>
        <b>{filter === 'ALL' ? 'Chưa có nhận xét' : 'Không có nhận xét phù hợp'}</b>
        {filter === 'ALL' && <p>Bôi chọn văn bản để nhận xét trực tiếp hoặc gửi tin nhắn bên dưới.</p>}
      </div>}
      {threads.map(item => {
        const closed = item.status === 'RESOLVED'
        return <article key={item.id} className="rv-thread" data-active={active === item.id}
          onClick={event => {
            if (item.selectedText && !(event.target as Element).closest('button') && getSelection()?.isCollapsed) locate(item.id)
          }}>
          {message(item, closed)}
          {replies.get(item.id)?.map(reply => message(reply, closed))}
          <div className="rv-thread-actions">
            {!closed && <button disabled={save.isPending} onClick={() => compose('reply', item)}><Reply size={15} />Trả lời</button>}
            {closed && <span><CheckCheck size={15} />Đã giải quyết</span>}
            {lecturer && <button disabled={resolve.isPending} onClick={() => resolve.mutate(item)}>
              {closed ? <><RotateCcw size={14} />Mở lại</> : <><CircleCheck size={15} />Giải quyết</>}
            </button>}
          </div>
        </article>
      })}
    </div>
    <form className="rv-compose" onSubmit={event => {
      event.preventDefault()
      if (text.trim() && !save.isPending) save.mutate()
    }}>
      {(mode || quote) && <div className="rv-context">
        <div><strong>{quote ? 'Đoạn trích' : mode?.kind === 'edit' ? 'Sửa nội dung' : 'Trả lời ' + mode?.item.author.fullName}</strong>
          <p>{quote?.selectedText ?? mode?.item.content}</p></div>
        <button type="button" className="rv-icon" aria-label="Hủy" disabled={save.isPending} onClick={reset}><X size={16} /></button>
      </div>}
      <div className="rv-input">
        <textarea ref={input} maxLength={2000} rows={2} placeholder={placeholder} aria-label={placeholder} value={text}
          disabled={save.isPending} onChange={event => setText(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) event.currentTarget.form?.requestSubmit()
            if (event.key === 'Escape') reset()
          }} />
        <button className="rv-btn rv-primary" aria-label={mode?.kind === 'edit' ? 'Lưu thay đổi' : 'Gửi nhận xét'}
          title="Gửi (Ctrl + Enter)" disabled={!text.trim() || save.isPending}><Send size={16} /></button>
      </div>
    </form>
  </aside>
}

export function scrollBehavior(): ScrollBehavior {
  return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
}
