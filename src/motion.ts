import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const motion = '(prefers-reduced-motion: no-preference)'

function opening() {
  const panel = document.querySelector<HTMLElement>('.tuning')!
  if (location.hash || window.scrollY || panel.dataset.played) return

  const input = new AbortController()
  const deadline = window.setTimeout(skip,1000)
  function cleanup() {
    window.clearTimeout(deadline)
    input.abort()
  }
  const sequence = gsap.timeline({
    onComplete: () => { panel.dataset.played = 'true'; cleanup() }
  })
  sequence.set(panel,{autoAlpha:1})
    .fromTo('.tuning img',{scaleY:.02, scaleX:1.55},{scaleY:1,scaleX:1,duration:.19,ease:'power3.out'})
    .to('.tuning img',{xPercent:-9,clipPath:'inset(34% 0 15%)',duration:.055,ease:'steps(1)'},.24)
    .to('.tuning img',{xPercent:0,clipPath:'inset(0%)',duration:.05,ease:'steps(1)'})
    .to('.tuning img',{scaleY:.025,scaleX:2.5,duration:.12,ease:'power3.in'},.39)
    .to(panel,{clipPath:'inset(49.95% 0)',duration:.27,ease:'power3.inOut'},.49)
    .set(panel,{autoAlpha:0})
    .from('.brand',{clipPath:'inset(0 100% 0 0)',duration:.34,ease:'power2.out'},.57)
    .from('.headline',{y:15,duration:.32,ease:'power3.out'},.56)
    .set('.tear',{visibility:'visible'},.63)
    .fromTo('.tear',{xPercent:-4,clipPath:'inset(22% 0 71%)'},
      {xPercent:3,clipPath:'inset(62% 0 32%)',duration:.12,ease:'steps(2)'},.63)
    .to('.tear',{xPercent:-1.5,clipPath:'inset(77% 0 20%)',duration:.06,ease:'steps(1)'})
    .set('.tear',{visibility:'hidden'})
  function skip() { sequence.progress(1) }
  for (const event of ['pointerdown','keydown','wheel','touchstart']) {
    window.addEventListener(event,skip,{once:true,passive:true,signal:input.signal})
  }
  return cleanup
}

function magnets() {
  const cleanup = new AbortController()
  for (const link of document.querySelectorAll<HTMLElement>('a.explore')) {
    const x = gsap.quickTo(link,'x',{duration:.32,ease:'power3.out'})
    const y = gsap.quickTo(link,'y',{duration:.32,ease:'power3.out'})
    const reset = () => {x(0); y(0)}
    const options = {signal:cleanup.signal}
    link.addEventListener('pointermove',event => {
      if (event.pointerType !== 'mouse') return
      const box = link.getBoundingClientRect()
      x((event.clientX-box.left-box.width/2)*.08)
      y((event.clientY-box.top-box.height/2)*.16)
    },options)
    link.addEventListener('pointerleave',reset,options)
    link.addEventListener('blur',reset,options)
  }
  const hero = document.querySelector<HTMLElement>('#drop')!
  const pan = gsap.quickTo('.photo','xPercent',{duration:.85,ease:'power3.out'})
  hero.addEventListener('pointermove',event => {
    if (event.pointerType==='mouse' && innerWidth>980) pan((event.clientX/innerWidth-.5)*1.6)
  },{signal:cleanup.signal})
  hero.addEventListener('pointerleave',()=>pan(0),{signal:cleanup.signal})
  return () => cleanup.abort()
}

export function cinematicMotion(media: gsap.MatchMedia) {
  media.add(motion,opening)
  media.add(motion+' and (hover: hover) and (pointer: fine)',magnets)
  media.add(motion,() => {
    gsap.to('.photo',{yPercent:() => matchMedia('(max-aspect-ratio:4/5)').matches ? 0 : 13,opacity:.48,ease:'none',
      scrollTrigger:{trigger:'#drop',start:'top top',end:'bottom top',invalidateOnRefresh:true,scrub:true}})
    gsap.fromTo('#manifesto', {clipPath:'polygon(0 9%, 100% 0, 100% 100%, 0 100%)'},
      {clipPath:'polygon(0 0%, 100% 0, 100% 100%, 0 100%)',ease:'none',
       scrollTrigger:{trigger:'#manifesto',start:'top bottom',end:'top 58%',scrub:true}})
    gsap.from('#manifesto h2 span',{
      clipPath:'inset(0 0 100% 0)',yPercent:16,stagger:.105,duration:.56,ease:'power3.out',
      scrollTrigger:{trigger:'#manifesto h2',start:'top 92%',once:true}
    })
    gsap.from('.bookhead h2',{clipPath:'inset(0 100% 0 0)',ease:'none',
      scrollTrigger:{trigger:'#lookbook',start:'top 95%',end:'top 48%',scrub:true}})
    gsap.from('#collection h2',{clipPath:'inset(0 0 100% 0)',yPercent:12,ease:'none',
      scrollTrigger:{trigger:'#collection',start:'top 90%',end:'top 43%',scrub:true}})
    for (const [i,piece] of Array.from(document.querySelectorAll('.piece .views')).entries()) {
      gsap.from(piece,{clipPath:'inset(0 0 38% 0)',y:46,ease:'none',
        scrollTrigger:{trigger:piece.parentElement,start:'top bottom',end:()=>innerWidth>760?'top '+(68-i*6)+'%':'top 62%',scrub:true}})
    }
    gsap.from('.film-frame',{scale:1.09,yPercent:-3,ease:'none',
      scrollTrigger:{trigger:'.end',start:'top bottom',end:'top top',scrub:true}})
    gsap.from('.end h2',{yPercent:14,opacity:.3,ease:'none',
      scrollTrigger:{trigger:'.end h2',start:'top bottom',end:'top 72%',scrub:true}})

    // Collapse the last frame once, then leave a readable, interactive poster.
    const off = gsap.timeline({paused:true})
      .to('.screen img',{scaleY:.008,duration:.24,ease:'power3.in'})
      .fromTo('.beam',{scaleX:1,opacity:1},{immediateRender:false,scaleX:0,opacity:.2,duration:.23,ease:'power2.in'},.22)
      .set('.beam',{opacity:0})
      .set('.screen img',{scaleY:1,opacity:0})
      .to('.screen img',{opacity:1,duration:.52,ease:'power2.out'},.6)
    ScrollTrigger.create({trigger:'footer',start:'bottom bottom+=3',once:true,
      onEnter:() => {off.play()}})
  })
}
