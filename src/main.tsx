import { StrictMode, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import '@fontsource/anton/latin-400.css'
import '@fontsource/space-grotesk/latin-700.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { assets } from './data'
import { Collection } from './Collection'
import { Lookbook, desktop } from './Lookbook'
import './style.css'
import './drop.css'
import './motion.css'
import './polish.css'
import { Cursor, Sound } from './Interactions'
import { cinematicMotion } from './motion'

gsap.registerPlugin(ScrollTrigger)


function Arrow() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M3 21 21 3M5 3h16v16" />
  </svg>
}

function Header() {
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  return (
    <header onKeyDown={event => {
      if (event.key === 'Escape' && open) {
        setOpen(false)
        toggle.current?.focus()
      }
    }} onBlur={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }}>
      <a className="brand" href="#drop" onClick={() => setOpen(false)}>
        <img src={assets + 'brand/dc-mark-acid.svg'} alt="" />
        <img src={assets + 'brand/dc-wordmark-white.svg'} alt="Dead Channel" />
      </a>
      <Sound />
      <button className="menu" ref={toggle} onMouseDown={event => event.currentTarget.focus()} aria-controls="navigation" aria-expanded={open}
        onClick={() => setOpen(!open)}>{open ? '[ Close ]' : '[ Menu ]'}</button>
      <nav id="navigation" className={open ? 'open' : ''} aria-label="Main">
        <a href="#drop" aria-current="page" onClick={() => setOpen(false)}>Drop 001</a>
        {['Manifesto', 'Lookbook', 'Collection'].map(label =>
          <a key={label} href={'#' + label.toLowerCase()} onClick={() => setOpen(false)}>{label}</a>)}
        <a href="#collection" onClick={() => setOpen(false)}>Preorder <Arrow /></a>
      </nav>
    </header>
  )
}

function Hero() {
  return (
    <section id="drop">
      <img className="photo" src={assets + 'campaign/hero-01.webp'} width="1672" height="941"
        fetchPriority="high" alt="Model wearing the washed black Static Hoodie with a distressed back print in a concrete garage" />
      <Header />
      <div className="cover">
        <p className="edition">[ Drop 001 ]</p>
        <div className="headline">
          <h1>No <span>Signal<i>.</i></span></h1>
          <div className="tear" aria-hidden="true">No <span>Signal<i>.</i></span></div>
        </div>
        <p className="slogan">Wear the noise.</p>
        <a className="explore" href="#collection">
          Explore drop <Arrow />
        </a>
      </div>
      <div className="metadata">
        <a href="#manifesto" className="scroll"><Arrow /> Scroll to disconnect</a>
        <span>DC-001 &nbsp;/&nbsp; Static Hoodie</span>
      </div>
    </section>
  )
}

function App() {
  const engine = useRef<Lenis | null>(null)
  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add(desktop, () => {
      const lenis = new Lenis({autoRaf:true, lerp:.13, anchors:true})
      engine.current = lenis
      lenis.on('scroll',ScrollTrigger.update)
      return () => { lenis.destroy(); engine.current = null }
    })
    cinematicMotion(media)
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load',refresh)
    document.fonts.ready.then(refresh)
    return () => {window.removeEventListener('load',refresh); media.revert()}
  }, [])
  return <main>
    <div className="tuning" aria-hidden="true">
      <img src={assets+'brand/dc-mark-acid.svg'} alt=""/>
    </div>
    <svg className="grain" aria-hidden="true" focusable="false">
      <defs>
        <filter id="film"><feTurbulence type="fractalNoise" baseFrequency=".82" numOctaves="2" stitchTiles="stitch"/>
          <feColorMatrix type="saturate" values="0"/>
        </filter>
        <pattern id="noise" width="160" height="160" patternUnits="userSpaceOnUse">
          <rect width="160" height="160" filter="url(#film)"/>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#noise)"/>
    </svg>
    <Cursor />
    <Hero />
    <section id="manifesto">
      <div className="pair"><span>[ Manifesto ]</span><span>Dead Channel / 001</span></div>
      <h2><span>We don't need your signal.</span>{' '}
        <span>We speak in noise.</span>{' '}
        <span>Not for approval.</span>{' '}
        <span>For presence.</span></h2>
      <img src={assets+'brand/dc-mark-black.svg'} alt="" />
    </section>
    <Lookbook engine={engine}/>
    <Collection />
    <section className="end">
      <div className="screen"><div className="film-frame"><img src={assets+'campaign/bonus-01-seated.webp'} alt="Seated model wearing the black Signal Cargo pants" width="1086" height="1448" loading="lazy"/></div><span className="beam" aria-hidden="true"/></div>
      <div>
        <p className="edition">[ End of transmission ]</p>
        <h2>No signal.<br/>Full presence.</h2>
        <a href="#collection" className="explore">Get the drop <Arrow/></a>
      </div>
      <footer>
        <a href="#drop">Dead Channel / Drop 001 ↑</a>
        <a className="studio" href="https://essencedesign30.github.io/untitledlabagency/" target="_blank" rel="noopener noreferrer">Concept by ↗ <strong>UNTITLED LAB</strong></a>
      </footer>
    </section>
  </main>
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
