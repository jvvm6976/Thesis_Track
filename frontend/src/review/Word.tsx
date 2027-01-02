import { useEffect, useMemo, useRef, useState } from 'react'
import { renderAsync } from 'docx-preview'
import { marksFor, wordIndex } from './anchors'
import { Highlights, Loading, type PageProps } from './Viewer'

type Layout = { width: number; height: number; index: ReturnType<typeof wordIndex> }

// Keep uploaded styles out of the application and prohibit scripts, network
// resources and embedded HTML in the preview, even for untrusted documents.
const shell = `<!doctype html><html lang="vi"><head>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; font-src data: blob:; img-src data: blob:">
<style>
html,body{margin:0;padding:0;overflow:hidden}
body{width:max-content}
.docx-wrapper{background:transparent!important;padding:0!important;align-items:center!important}
.docx-wrapper>section.docx{width:210mm;min-height:297mm;padding:22mm;box-shadow:none!important;margin-bottom:12px!important}
.docx-wrapper>section.docx:last-child{margin-bottom:0!important}
::selection{background:#acd1ff}
</style></head><body></body></html>`

export default function Word({ file, width, onError, comments, active, draft, onSelect }: PageProps) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [layout, setLayout] = useState<Layout>()
  const [ready, setReady] = useState(false)
  const onFailure = useRef(onError)

  useEffect(() => {
    if (!ready) return
    const doc = frame.current!.contentDocument!
    let disposed = false
    let observer: ResizeObserver | undefined
    const root = doc.createElement('div')
    // docx-preview empties its style host. Preserve the CSP and layout rules
    // in <head> and keep the generated CSS out of the text index.
    const styles = doc.createElement('div')
    styles.hidden = true
    doc.body.replaceChildren(styles, root)
    renderAsync(file, root, styles, {
      renderAltChunks: false,
      useBase64URL: true,
      ignoreFonts: true,
      renderComments: false,
    }).then(async () => {
      if (disposed) return
      for (const link of root.querySelectorAll('a')) link.removeAttribute('href')
      await doc.fonts.ready
      if (disposed) return
      const index = wordIndex(root)
      observer = new ResizeObserver(() => {
        const { width, height } = root.getBoundingClientRect()
        if (!width || !height) return onFailure.current()
        setLayout({ width, height, index })
      })
      observer.observe(root)
    }).catch(() => { if (!disposed) onFailure.current() })
    return () => {
      disposed = true
      observer?.disconnect()
    }
  }, [file, ready])

  useEffect(() => {
    if (!layout) return
    const iframe = frame.current!
    const doc = iframe.contentDocument!
    function select() {
      const selection = doc.getSelection()
      if (!selection?.rangeCount || selection.isCollapsed) return onSelect(null, 0, 0)
      const range = selection.getRangeAt(0)
      const rect = range.getBoundingClientRect()
      const bounds = iframe.getBoundingClientRect()
      const scale = bounds.width / layout!.width
      onSelect(layout!.index.quote(range), bounds.left + rect.left * scale, bounds.top + rect.bottom * scale)
    }
    function clear() { onSelect(null, 0, 0) }
    doc.addEventListener('pointerdown', clear)
    doc.addEventListener('pointerup', select)
    doc.addEventListener('keyup', select)
    return () => {
      doc.removeEventListener('pointerdown', clear)
      doc.removeEventListener('pointerup', select)
      doc.removeEventListener('keyup', select)
    }
  }, [layout, onSelect])

  const marks = useMemo(() => layout ? marksFor(comments, draft, layout.index) : [], [comments, draft, layout])
  const scale = layout ? width / layout.width : 1
  return <>
    {!layout && <Loading />}
    <div className="rv-page rv-word" style={{ width, height: layout ? layout.height * scale : 0 }}>
      <iframe title="Nội dung Word" sandbox="allow-same-origin" ref={frame} srcDoc={shell} onLoad={() => setReady(true)}
        style={layout && { width: Math.ceil(layout.width), height: Math.ceil(layout.height), transform: 'scale(' + scale + ')' }} />
      <Highlights marks={marks} active={active} />
    </div>
  </>
}
