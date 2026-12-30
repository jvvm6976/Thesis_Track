import { useRef } from 'react'

type Drag = { start: number; width: number; left: number; next: number }

export default function Divider({value,change}: {value:number; change:(value:number)=>void}) {
  const drag = useRef<Drag | null>(null)
  function setRatio(next:number) {
    const ratio = Math.min(80, Math.max(50, Math.round(next)))
    change(ratio)
    localStorage.setItem('thesis.ratio',String(ratio))
  }
  // Move a guide during the drag. Redraw the PDF canvases only on release.
  return <div role="separator" aria-orientation="vertical" aria-label="Độ rộng vùng tài liệu"
    aria-valuemin={50} aria-valuemax={80} aria-valuenow={value} aria-valuetext={value+'%'}
    tabIndex={0} className="rv-divider" title="Kéo để chia hai vùng. Nhấn đúp để đặt lại 70/30."
    onDoubleClick={() => setRatio(70)}
    onKeyDown={e => {
      const keys:Record<string, number> = {ArrowLeft:value-5,ArrowRight:value+5,Enter:70,Home:50,End:80}
      if (Object.hasOwn(keys,e.key)) {
        e.preventDefault()
        setRatio(keys[e.key])
      }
    }}
    onPointerDown={e => {
      if (!e.isPrimary || e.button !== 0) return
      const bar = e.currentTarget
      bar.setPointerCapture(e.pointerId)
      const bounds = bar.parentElement!.getBoundingClientRect()
      drag.current = {
        start:e.clientX, width:bounds.width - bar.offsetWidth,
        left:bar.getBoundingClientRect().left-bounds.left, next:value
      }
    }}
    onPointerMove={e => {
      const d = drag.current
      if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return
      const x = d.left + e.clientX - d.start
      const left = Math.max(445, d.width*.5, Math.min(d.width-330, d.width*.8, x))
      d.next = left * 100 / d.width
      e.currentTarget.style.transform = 'translateX(' + (left-d.left) + 'px)'
    }}
    onPointerUp={() => { if (drag.current) setRatio(drag.current.next) }}
    onLostPointerCapture={e => {
      drag.current = null
      e.currentTarget.style.transform = ''
    }}/>
}
