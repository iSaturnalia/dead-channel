import { useLayoutEffect, useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import gsap from 'gsap'
import { Viewer } from './Interactions'
import { frames } from './data'
import type Lenis from 'lenis'

export const desktop = '(min-width: 981px) and (min-height: 580px) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

export function Lookbook({engine}: {engine: {current: Lenis | null}}) {
  const section = useRef<HTMLElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const meter = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [viewer,setViewer] = useState<number|null>(null)
  const drag = useRef({x:0, moved:false})
  const move = useRef((_step:number) => {})
  useLayoutEffect(() => {
    const row = strip.current!
    const area = section.current!
    const media = gsap.matchMedia()
    media.add({pinned: desktop, always: 'all'}, ctx => {
      const pinned = ctx.conditions!.pinned
      const crops = pinned ? Array.from(row.querySelectorAll<HTMLElement>('.window img')) : []
      let positions: number[] = []
      let current = 0
      const measure = () => {
        positions = Array.from(row.children, child => {
          const el = child as HTMLElement
          return el.offsetLeft + (el.offsetWidth - row.clientWidth) / 2
        })
      }
      function update() {
        const x = row.scrollLeft
        current = positions.reduce((best,pos,i) => Math.abs(pos-x)<Math.abs(positions[best]-x)?i:best,0)
        crops.forEach((img,i) => {
          const offset = gsap.utils.clamp(-1,1,(x-positions[i+1])/row.clientWidth*2)
          img.style.transform = 'translateX('+offset*3+'%) scale(1.065)'
        })
        setIndex(current)
        meter.current!.style.transform = 'scaleX(' + ((1 + (frames.length-1)*x/Math.max(1,row.scrollWidth-row.clientWidth))/frames.length) + ')'
      }
      measure()
      const pin = pinned ? ScrollTrigger.create({
        trigger: area, start:'top top', end:'bottom bottom',
        onUpdate: self => {row.scrollLeft = self.progress * (row.scrollWidth-row.clientWidth)},
        onRefresh: self => {measure(); row.scrollLeft = self.progress * (row.scrollWidth-row.clientWidth); update()}
      }) : null
      const observer = new ResizeObserver(() => {measure(); update()})
      observer.observe(row)
      row.addEventListener('scroll',update)
      update()
      move.current = step => {
        if (current + step < 0 || current + step >= positions.length) return
        const x = positions[current+step]
        if (pin) {
          const y = pin.start + (pin.end-pin.start)*gsap.utils.clamp(0,1,x/(row.scrollWidth-row.clientWidth))
          if (engine.current) engine.current.scrollTo(y,{duration:.55})
          else window.scrollTo(0,y)
        } else row.scrollTo({left:x,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
      }
      return () => {
        crops.forEach(img => img.style.removeProperty('transform'))
        observer.disconnect()
        row.removeEventListener('scroll',update)
        pin?.kill()
      }
    })
    return () => media.revert()
  },[engine])

  return <section ref={section} id="lookbook" aria-label="Lookbook" onKeyDown={e => {
    if (e.key==='ArrowRight' || e.key==='ArrowLeft') {
      e.preventDefault()
      move.current(e.key==='ArrowRight'?1:-1)
    }
  }}>
    <div className="stage">
      <div className="pair bookhead">
        <div><p className="edition">[ Lookbook / Drop 001 ]</p><h2>No Signal.</h2></div>
        <p>Noise. Flash. Concrete. Presence.</p>
      </div>
      <div ref={strip} className="strip" tabIndex={0} role="group" aria-label="Campaign photos. Use left and right arrow keys">
        {frames.map(({src,alt,caption},i) => <figure key={src}>
          <button className="frame-open" aria-label={'View '+caption} aria-haspopup="dialog"
            tabIndex={i===index?0:-1}
            onPointerDown={e=>{
              drag.current={x:e.clientX,moved:false}
              if(e.pointerType==='mouse') e.currentTarget.setPointerCapture(e.pointerId)
            }}
            onPointerMove={e=>{
              if(e.pointerType==='mouse' && e.buttons===1 && !drag.current.moved && Math.abs(e.clientX-drag.current.x)>45) {
                drag.current.moved=true
                move.current(e.clientX<drag.current.x?1:-1)
              }
            }}
            onClick={e=>{if(!e.detail || !drag.current.moved) setViewer(i)}}>
          {i>0 && i<5 ?
            <span className="window"><img src={src} alt={alt} loading="lazy" width="1086" height="1448" draggable={false} /></span> :
            <img src={src} alt={alt} loading="lazy" width={i===5?1672:1086} height={i===5?941:1448} draggable={false} />}
          </button>
          <figcaption>0{i+1} &nbsp;/&nbsp; {caption}</figcaption>
        </figure>)}
      </div>
      <div className="controls">
        <span aria-live="polite">0{index+1} / 06</span>
        <div className="rail"><div ref={meter}/></div>
        {[-1,1].map(step => <button key={step} onClick={() => move.current(step)}
          aria-disabled={index+step<0 || index+step>=frames.length}
          aria-label={step===1?'Next photo':'Previous photo'}>
          <svg viewBox="0 0 32 24" fill="none" stroke="currentColor" aria-hidden="true">
            <path d="M1 12H31M20 1L31 12 20 23"/>
          </svg>
        </button>)}
      </div>
    </div>
    {viewer!==null && <Viewer start={viewer} close={last=>{
      setViewer(null)
      if(last!==index) move.current(last-index)
      strip.current?.focus({preventScroll:true})
    }}/>}
  </section>
}
