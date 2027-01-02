import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import 'react-pdf/dist/Page/TextLayer.css'
import { toast } from 'sonner'
import { marksFor, pdfQuote } from './anchors'
import { Highlights, Loading, type PageProps } from './Viewer'

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

function Sheet({ number, ratio, visible, width, comments, active, draft, onSelect }: PageProps & {
  number: number; ratio: number; visible: boolean
}) {
  const marks = useMemo(() => marksFor(comments, draft, number), [comments, draft, number])
  function select(page: HTMLElement) {
    const selection = getSelection()
    if (!selection?.rangeCount || selection.isCollapsed) return onSelect(null, 0, 0)
    const range = selection.getRangeAt(0)
    const quote = pdfQuote(range, page)
    if (!quote) {
      onSelect(null, 0, 0)
      toast.info('Vui lòng chọn văn bản trong cùng một trang PDF.')
      return
    }
    const bounds = range.getBoundingClientRect()
    onSelect(quote, bounds.left, bounds.bottom)
  }

  return <div className="rv-page" data-page={number}
    style={{ width, height: width * ratio }}
    onPointerUp={event => select(event.currentTarget)}
    onKeyUp={event => select(event.currentTarget)}>
    {visible && <Page pageNumber={number} width={width} renderAnnotationLayer={false}
      devicePixelRatio={Math.min(1.75, window.devicePixelRatio)}
      loading={<Loading />} error={<div className="rv-center">Không thể hiển thị trang {number}.</div>} />}
    <Highlights marks={marks} active={active} />
  </div>
}

export default function Pdf(props: PageProps) {
  const [pages, setPages] = useState<number[]>([])
  const [visible, setVisible] = useState<Set<number>>(() => new Set([1]))
  const root = useRef<HTMLDivElement>(null)
  const onError = useRef(props.onError)

  // Reserve the exact space for every page while retaining only the canvases
  // around the viewport. This also keeps off-screen anchors addressable.
  const onLoad = useCallback(async (pdf: PDFDocumentProxy) => {
    const ratios: number[] = []
    try {
      for (let n = 1; n <= pdf.numPages; n += 12) {
        const batch = Array.from({ length: Math.min(12, pdf.numPages - n + 1) }, (_, i) => pdf.getPage(n + i))
        for (const page of await Promise.all(batch)) {
          const { height, width } = page.getViewport({ scale: 1 })
          ratios.push(height / width)
        }
        if (n === 1 || ratios.length === pdf.numPages) setPages([...ratios])
      }
    } catch {
      onError.current()
    }
  }, [])

  useEffect(() => {
    if (!pages.length || !root.current) return
    const observer = new IntersectionObserver(entries => {
      setVisible(previous => {
        const next = new Set(previous)
        for (const entry of entries) {
          const number = Number((entry.target as HTMLElement).dataset.page)
          if (entry.isIntersecting) next.add(number)
          else next.delete(number)
        }
        return next
      })
    }, { root: root.current.closest('.rv-scroll'), rootMargin: '600px 0px' })
    root.current.querySelectorAll('[data-page]').forEach(page => observer.observe(page))
    return () => observer.disconnect()
  }, [pages])

  return <div ref={root} className="rv-pdf">
    <Document file={props.file} loading={<Loading />} onLoadSuccess={onLoad} onLoadError={props.onError} onSourceError={props.onError}
      onPassword={() => props.onError()} error={null}>
      {pages.length === 0 && <Loading />}
      {pages.map((ratio, index) =>
        <Sheet key={index} {...props} number={index + 1} ratio={ratio} visible={visible.has(index + 1)} />
      )}
    </Document>
  </div>
}
