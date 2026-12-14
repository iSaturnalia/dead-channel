import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {frames} from './data'

export function Sound() {
  const [enabled,setEnabled] = useState(false)
  const audio = useRef<AudioContext | null>(null)
  useEffect(() => () => { void audio.current?.close() },[])
  useEffect(() => {
    if (!enabled) return
    const ctx = audio.current!
    // Short, filtered noise bursts only. No audio files or continuous playback.
    const burst = (staticNoise:boolean) => {
      const length = staticNoise ? .115 : .032
      const buffer = ctx.createBuffer(1,Math.floor(ctx.sampleRate*length),ctx.sampleRate)
      const samples = buffer.getChannelData(0)
      for (let i=0;i<samples.length;i++) samples[i]=(Math.random()*2-1)*Math.exp(-5*i/samples.length)
      const sound = ctx.createBufferSource()
      sound.buffer = buffer
      const filter = ctx.createBiquadFilter()
      filter.type = staticNoise?'highpass':'lowpass'
      filter.frequency.value = staticNoise?1400:2300
      const gain = ctx.createGain()
      gain.gain.value = staticNoise ? .065 : .13
      sound.connect(filter).connect(gain).connect(ctx.destination)
      sound.start()
    }
    burst(true)
    const click = (e:MouseEvent) => {
      const target = (e.target as Element).closest('button,a')
      if(target && !target.matches('.sound,[aria-disabled=true]')) burst(!!target.closest('#lookbook'))
    }
    document.addEventListener('click',click,true)
    return () => document.removeEventListener('click',click,true)
  },[enabled])
  if(!window.AudioContext) return null
  return <button className="sound" aria-pressed={enabled} onClick={async()=>{
    if(!enabled) {
      audio.current ??= new AudioContext()
      await audio.current.resume()
    }
    setEnabled(!enabled)
  }}>Sound {enabled?'on':'off'}</button>
}

export function Cursor() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const el = ref.current!
    const media = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
    const hide = () => {el.hidden=true}
    const move = (e:PointerEvent) => {
      const area = (e.target as Element).closest('.piece,.frame-open,.studio')
      if(!media.matches || e.pointerType!=='mouse' || !area || document.querySelector('dialog[open]')) return hide()
      el.hidden=false
      el.textContent = area.matches('.frame-open') ? (e.buttons?'Drag':'View') : 'Open'
      el.style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0)'
    }
    window.addEventListener('pointermove',move)
    window.addEventListener('pointerdown',move)
    window.addEventListener('blur',hide)
    document.addEventListener('pointerleave',hide)
    window.addEventListener('scroll',hide,true)
    window.addEventListener('click',hide,true)
    media.addEventListener('change',hide)
    return () => {
      window.removeEventListener('pointermove',move)
      window.removeEventListener('pointerdown',move)
      window.removeEventListener('blur',hide)
      document.removeEventListener('pointerleave',hide)
      window.removeEventListener('scroll',hide,true)
      window.removeEventListener('click',hide,true)
      media.removeEventListener('change',hide)
    }
  },[])
  return <div ref={ref} className="cursor" aria-hidden="true" hidden/>
}

export function Viewer({start,close}:{start:number,close:(last:number)=>void}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [at,setAt]=useState(start)
  const [zoom,setZoom]=useState(false)
  const box=useRef<HTMLDivElement>(null)
  const origin=useRef(0)
  useLayoutEffect(()=>{
    const el=box.current!
    el.scrollLeft=(el.scrollWidth-el.clientWidth)/2
    el.scrollTop=(el.scrollHeight-el.clientHeight)/2
  },[zoom,at])
  const change=(step:number)=>{
    setZoom(false)
    setAt(i=>(i+step+frames.length)%frames.length)
  }
  useEffect(()=>{
    const node=dialog.current!
    node.showModal()
    return ()=>node.close()
  },[])
  const frame=frames[at]
  return <dialog ref={dialog} className="viewer" data-lenis-prevent aria-label="Fullscreen lookbook"
    onCancel={e=>{e.preventDefault();close(at)}}
    onKeyDown={e=>{
      e.stopPropagation()
      if(e.key==='ArrowLeft'||e.key==='ArrowRight') change(e.key==='ArrowRight'?1:-1)
    }}>
    <div className="pair"><span className="edition">[ Drop 001 / 0{at+1} ]</span>
      <button onClick={()=>close(at)}>[ Close ]</button></div>
    <div className="lightbox" ref={box} data-zoom={zoom}
      onPointerDown={e=>{origin.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}}
      onPointerMove={e=>{
        if(zoom && e.pointerType==='mouse' && e.buttons===1){
          e.currentTarget.scrollBy(-e.movementX,-e.movementY)
        }
      }}
      onPointerUp={e=>{
        if(!zoom && Math.abs(e.clientX-origin.current)>42) change(e.clientX<origin.current?1:-1)
      }}>
      <img key={at} src={frame.src} alt={frame.alt} draggable={false}/>
    </div>
    <div className="pair viewer-tools">
      <button aria-label="Previous frame" onClick={()=>change(-1)}>← Prev</button>
      <span aria-live="polite">{frame.caption}</span>
      <button aria-pressed={zoom} onClick={()=>setZoom(!zoom)}>{zoom?'Fit':'Zoom +'}</button>
      <button aria-label="Next frame" onClick={()=>change(1)}>Next →</button>
    </div>
  </dialog>
}
