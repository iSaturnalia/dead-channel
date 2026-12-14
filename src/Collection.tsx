import { useRef, useState } from 'react'
import { products, type Product } from './data'

function Views({item, back}: {item: Product, back: boolean}) {
  return <span className="views" data-back={back}>
    {['front','back'].map((side,i) => <img key={side} src={item.src + '-' + side + '.webp'}
      width="768" height="1024" loading="lazy" alt={item.name + ' — ' + side} aria-hidden={Boolean(i) !== back} />)}
  </span>
}

function Details({item, initialBack}: {item: Product, initialBack: boolean}) {
  const [back, setBack] = useState(initialBack)
  const touch=useRef({x:0,y:0,dragged:false})
  const [zoom,setZoom] = useState(false)
  const [size, setSize] = useState('')
  const [done, setDone] = useState(false)
  return <>
    <div className="angles">
      <button className="magnify" aria-label="Zoom product" aria-pressed={zoom}
        onPointerDown={e=>{touch.current={x:e.clientX,y:e.clientY,dragged:false}}}
        onClick={e=>{if (!e.detail || !touch.current.dragged) setZoom(!zoom)}}
        onPointerMove={e=>{
          if (e.pointerType==='touch' && Math.hypot(e.clientX-touch.current.x,e.clientY-touch.current.y)>6) touch.current.dragged=true
          const el=e.currentTarget
          const box=el.getBoundingClientRect()
          el.style.setProperty('--x',100*(e.clientX-box.left)/box.width+'%')
          el.style.setProperty('--y',100*(e.clientY-box.top)/box.height+'%')
        }}>
        <Views item={item} back={back} />
        <span className="zoom-label">{zoom?'−':'+'}</span>
      </button>
      {['Front','Back'].map((side,i) => <button key={side} aria-pressed={back === Boolean(i)}
        onClick={() => setBack(Boolean(i))}>{side}</button>)}
    </div>
    <h3>{item.name}</h3>
    <p className="edition">{item.color}</p>
    <p className="description">{item.description}</p>
    {done ? <div role="status" className="receipt">
      <strong>Demo complete / {size}</strong>
      <p>No order was placed. No payment was taken.</p>
    </div> : <>
      <fieldset><legend>Size / Demo</legend>
        {['S','M','L','XL'].map(s => <button key={s} onClick={() => setSize(s)} aria-pressed={size===s}>{s}</button>)}
      </fieldset>
      <p>Concept only. No payment or shipping.</p>
      <button className="explore" disabled={!size} onClick={() => setDone(true)}>
        {size ? 'Demo preorder / ' + size : 'Select a size'}
      </button>
    </>}
  </>
}

function Card({item}: {item: Product}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const [back,setBack] = useState(false)
  const [hover,setHover] = useState(false)
  const [open,setOpen] = useState(false)
  const visibleBack = back !== hover
  return <article>
    <button ref={opener} className="piece" aria-haspopup="dialog" aria-label={'View ' + item.name}
      onPointerEnter={e => setHover(e.pointerType === 'mouse' && matchMedia('(hover: hover)').matches)}
      onPointerLeave={() => setHover(false)}
      onClick={() => {setOpen(true); dialog.current?.showModal(); dialog.current?.scrollTo(0,0)}}>
      <Views item={item} back={visibleBack} />
      <span className="pair">{item.name}<span aria-hidden="true">+</span></span>
    </button>
    <div className="pair sku">{item.sku}
      <button onClick={() => setBack(!back)} aria-label={'Show ' + (back?'front':'back') + ' of ' + item.name}>
        [ {back?'Show front':'Show back'} ]
      </button>
    </div>
    <dialog ref={dialog} aria-labelledby={'title-' + item.sku} data-lenis-prevent
      onClose={() => {setOpen(false); opener.current?.focus({preventScroll:true})}}
      onClick={e => {if (e.target === e.currentTarget && e.clientX < e.currentTarget.getBoundingClientRect().left) e.currentTarget.close()}}>
      <div className="pair bar">
        <span id={'title-' + item.sku}>{item.sku} / {item.name}</span>
        <button onClick={() => dialog.current?.close()}>[ Close ]</button>
      </div>
      {open && <Details item={item} initialBack={visibleBack} />}
    </dialog>
  </article>
}

export function Collection() {
  return <section id="collection" aria-labelledby="uniform">
    <div className="pair"><span className="edition">[ Collection / Drop 001 ]</span><span>03 items</span></div>
    <h2 id="uniform">The uniform.</h2>
    <p className="slogan">Three pieces. One frequency.</p>
    <div className="products">{products.map(item => <Card key={item.sku} item={item} />)}</div>
  </section>
}
