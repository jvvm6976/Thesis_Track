import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { FileWarning, LoaderCircle, MessageSquarePlus } from 'lucide-react'
import { toast } from 'sonner'
import type { CommentDto } from '../types'
import type { Mark, Quote } from './anchors'

const Word = lazy(() => import('./Word'))
const Pdf = lazy(() => import('./Pdf'))

export type PageProps = {
  file: Blob
  width: number
  comments: CommentDto[]
  active: number | null
  draft: Quote | null
  onError: () => void
  onSelect: (quote: Quote | null, x: number, y: number) => void
}

export function Highlights({ marks, active }: { marks: Mark[]; active: number | null }) {
  return <div className="rv-highlights" aria-hidden>
    {marks.flatMap(mark => mark.rects.map(({ x, y, w, h }, i) =>
      <span key={mark.id + '-' + i} className="rv-highlight" data-comment-id={mark.id}
        data-active={mark.id === active || mark.id === -1} data-resolved={mark.resolved}
        style={{ left: x * 100 + '%', top: y * 100 + '%', width: w * 100 + '%', height: h * 100 + '%' }} />
    ))}
  </div>
}

export function Loading() {
  return <div className="rv-center" role="status"><LoaderCircle className="rv-spin" />Đang tải tài liệu…</div>
}

type Props = Pick<PageProps, 'file' | 'comments' | 'active' | 'draft'> & {
  pdf: boolean
  zoom: number
  onQuote: (quote: Quote) => void
}

export default function Viewer({ pdf, zoom, onQuote, ...props }: Props) {
  const [error, setError] = useState(false)
  const [width, setWidth] = useState(0)
  const container = useRef<HTMLDivElement>(null)
  const [popup, setPopup] = useState<{ left: number; top: number; quote: Quote } | null>(null)
  const Reader = pdf ? Pdf : Word

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const size = entry.contentRect.width
      if (size > 0) setWidth(Math.floor(Math.min(940, size)))
    })
    observer.observe(container.current!)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!popup) return
    function close(e: Event) {
      if (e.target instanceof Element && !e.target.closest('.rv-quote-btn')) setPopup(null)
    }
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') setPopup(null)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', escape)
    }
  }, [popup])

  function onSelect(quote: Quote | null, x: number, y: number) {
    const bounds = container.current?.getBoundingClientRect()
    if (!quote || !bounds) return setPopup(null)
    if (quote.selectedText.length > 2000) {
      setPopup(null)
      toast.error('Vui lòng chọn tối đa 2.000 ký tự.')
      return
    }
    const left = Math.max(5, Math.min(bounds.width - 145, x - bounds.left - 62))
    const top = Math.max(5, Math.min(bounds.height - 45, y - bounds.top + 7))
    setPopup({ left, top, quote })
  }

  return <div className="rv-preview">
    <div className="rv-scroll" ref={container} onScroll={() => setPopup(null)}>
      {error ? <div className="rv-center"><FileWarning size={30} />
        Không thể xem trước tài liệu này. Bạn có thể tải bản gốc về máy.
      </div> : width > 0 && <Suspense fallback={<Loading />}>
        <Reader {...props} width={Math.round(width * zoom / 100)} onError={() => setError(true)} onSelect={onSelect} />
      </Suspense>}
    </div>
    {popup && <button className="rv-quote-btn rv-btn rv-primary" style={{ top: popup.top, left: popup.left }}
      onPointerDown={e => e.preventDefault()}
      onClick={() => { onQuote(popup.quote); setPopup(null) }}>
      <MessageSquarePlus size={16} /> Nhận xét
    </button>}
  </div>
}
