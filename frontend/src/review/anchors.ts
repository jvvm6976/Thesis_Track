import type { CommentDto } from '../types'

type Rect = { x: number; y: number; w: number; h: number }
type TextAnchor = { type: 'text'; start: number; end: number; prefix: string; suffix: string }
type PdfAnchor = { type: 'pdf'; page: number; rects: Rect[] }
export type Quote = { selectedText: string; anchorData: TextAnchor | PdfAnchor }
export type Mark = { id: number; rects: Rect[]; resolved: boolean }

const normalize = (s: string) => s.replace(/\s/g, ' ')
const clamp = (v: number) => Math.min(1, Math.max(0, v))

function relativeRects(range: Range, bounds: DOMRect) {
  // Limit each rectangle to the text itself. Range.getClientRects() on a whole
  // paragraph also includes the containing block, table cells and margins.
  const doc = range.startContainer.ownerDocument!
  const nodes: Node[] = []
  const root = range.commonAncestorContainer
  if (root.nodeType === Node.TEXT_NODE) nodes.push(root)
  else {
    const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      if (range.intersectsNode(walker.currentNode)) nodes.push(walker.currentNode)
    }
  }
  const rects: Rect[] = []
  const segment = doc.createRange()
  for (const node of nodes) {
    segment.selectNodeContents(node)
    if (node === range.startContainer) segment.setStart(node, range.startOffset)
    if (node === range.endContainer) segment.setEnd(node, range.endOffset)
    for (const rect of segment.getClientRects()) {
      const x = clamp((rect.left - bounds.left) / bounds.width)
      const y = clamp((rect.top - bounds.top) / bounds.height)
      const w = clamp((rect.right - bounds.left) / bounds.width) - x
      const h = clamp((rect.bottom - bounds.top) / bounds.height) - y
      if (w > 0 && h > 0 && rect.width > 0.25) rects.push({ x, y, w, h })
    }
  }
  return rects
}

// Index UTF-16 offsets exactly as the DOM Range API does, independently of
// the runs into which Word splits bold text, links, headers and table cells.
export function wordIndex(body: HTMLElement) {
  const doc = body.ownerDocument
  const runs: { node: Text; start: number; end: number }[] = []
  let content = ''
  const walker = doc.createTreeWalker(body, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const node = walker.currentNode as Text
    if (!node.length) continue
    const start = content.length
    content += normalize(node.data)
    runs.push({ node, start, end: content.length })
  }

  function quote(range: Range): Quote | null {
    if (!body.contains(range.commonAncestorContainer)) return null
    const before = doc.createRange()
    before.selectNodeContents(body)
    before.setEnd(range.startContainer, range.startOffset)
    const raw = normalize(range.toString())
    const selectedText = raw.trim()
    if (!selectedText) return null
    const start = before.toString().length + raw.indexOf(selectedText)
    const end = start + selectedText.length
    const prefix = content.slice(Math.max(0, start - 32), start)
    const suffix = content.slice(end, end + 32)
    return { selectedText, anchorData: { type: 'text', start, end, prefix, suffix } }
  }

  function locate(anchor: TextAnchor, selected: string) {
    const { start, end, prefix, suffix } = anchor
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || start >= end ||
        content.slice(start, end) !== normalize(selected) ||
        !content.slice(0, start).endsWith(prefix) || !content.slice(end).startsWith(suffix)) return []
    const first = runs.find(run => run.end > start)
    const last = runs.find(run => run.end >= end)
    if (!first || !last) return []
    const range = doc.createRange()
    range.setStart(first.node, start - first.start)
    range.setEnd(last.node, end - last.start)
    return relativeRects(range, body.getBoundingClientRect())
  }
  return { quote, locate }
}

export function pdfQuote(range: Range, page: HTMLElement): Quote | null {
  const selectedText = normalize(range.toString()).trim()
  if (!selectedText || !page.contains(range.commonAncestorContainer)) return null
  const rects = relativeRects(range, page.getBoundingClientRect())
  if (!rects.length) return null
  return { selectedText, anchorData: { type: 'pdf', page: Number(page.dataset.page), rects } }
}

export function marksFor(comments: CommentDto[], draft: Quote | null, page: number | ReturnType<typeof wordIndex>) {
  const marks: Mark[] = []
  const targets = draft ? [...comments, { ...draft, id: -1, status: 'OPEN' }] : comments
  for (const comment of targets) {
    const anchor = comment.anchorData
    if (!anchor || !comment.selectedText) continue
    let rects: Rect[] = []
    if (typeof page === 'number' && anchor.type === 'pdf' && anchor.page === page && Array.isArray(anchor.rects)) {
      rects = (anchor.rects as Rect[]).filter(r => r && [r.x, r.y, r.w, r.h].every(v => v >= 0 && v <= 1) && r.w && r.h)
    } else if (typeof page !== 'number' && anchor.type === 'text') {
      rects = page.locate(anchor, comment.selectedText)
    }
    if (rects.length) marks.push({ id: comment.id, rects, resolved: comment.status === 'RESOLVED' })
  }
  return marks
}
