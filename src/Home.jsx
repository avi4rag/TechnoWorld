import React, {useRef, useState} from 'react'
import {Link} from 'react-router-dom'
import {ChevronDown, ChevronLeft, ChevronRight, ChevronUp, FileText, LayoutGrid, Maximize2, Phone} from 'lucide-react'
import {categories, images, quoteFor} from './catalogData'
import {cover, categoryBySlug, categoryName, productById, ranges} from './range'
import {phoneUrl, salesPhone} from './contactConfig'
import ProductCard, {ProductImage} from './ProductCard'
import Lightbox from './Lightbox'
import selection from './data/showroom.json'
import './home.css'

const slides = [
  {
    title:['LED Sign Boards &','Digital Displays'],
    copy:'Custom sign boards, video walls and illuminated letters for shops, offices and events.',
    alt:'Illustrative café storefront with illuminated channel letters and a red LED cup',
    url:'/products', link:'Browse Products'
  },
  {
    title:['Indoor & Outdoor','LED Video Walls'],
    copy:'Compare pixel pitch and screen sizes for a reception area, a shop window or an outdoor event.',
    image:'5532696cbbffb1bd', alt:'Curved LED video wall showing a landscape',
    url:'/category/led-video-wall', link:'View Video Walls', product:'active-led-video-wall'
  },
  {
    title:['Backlit Letters','& Shop Signs'],
    copy:'Choose a metal finish, lighting colour and letter size for your shopfront or reception wall.',
    image:'c545bc696f3a39ae', alt:'Halo-lit jewellery shop lettering against a dark fascia',
    url:'/category/led-sign-board', link:'View Sign Boards', product:'3d-brass-letter-backlit-sign-board'
  }
]

function Hero() {
  const [index, select] = useState(0)
  const slide = slides[index]
  const start = useRef(null)
  const next = offset => select(i => (i+offset+slides.length)%slides.length)
  function swipe(e) {
    const end = e.changedTouches[0]
    const dx = end.clientX - start.current.clientX
    if (Math.abs(dx)>55 && Math.abs(end.clientY-start.current.clientY)<40) next(dx>0 ? -1 : 1)
  }

  return <section className={'showcase slide-'+index} aria-label="Featured ranges" aria-roledescription="carousel"
    onTouchStart={e => { start.current = e.touches[0] }} onTouchEnd={swipe}
    onKeyDown={e => { if(e.key==='ArrowRight') next(1); if(e.key==='ArrowLeft') next(-1) }}>
    <div className="showcase-photo" key={index}>
      {slide.image ? <img src={images[slide.image].full.url} alt={slide.alt}/> :
        <img src="/media/ember.webp" alt={slide.alt} width="2172" height="724"
          srcSet="/media/ember-small.webp 1080w, /media/ember-medium.webp 1440w, /media/ember.webp 2172w"
          sizes="(max-width: 700px) 170vw, 100vw" fetchPriority="high"/>}
    </div>
    <div className="wrap showcase-copy">
      <div aria-live="polite" aria-atomic="true">
        <h1>{slide.title[0]}<br/>{slide.title[1]}</h1>
        <p>{slide.copy}</p>
      </div>
      <div className="showcase-links">
        <Link to={slide.product ? '/contact?product='+slide.product : '/contact'} className="primary">
          <FileText size={18}/>Get a Free Quote
        </Link>
        <Link className="secondary" to={slide.url}>{slide.link}</Link>
      </div>
      <div className="slide-controls">
        <div className="slide-tabs">
          {slides.map(({title},i) => <button key={i} onClick={() => select(i)} aria-pressed={i===index}
            aria-label={'Show '+title.join(' ')}/>)}
        </div>
        {!index && <small>Shopfront concept</small>}
        <button className="slide-step" aria-label="Previous slide" onClick={() => next(-1)}><ChevronLeft/></button>
        <button className="slide-step" aria-label="Next slide" onClick={() => next(1)}><ChevronRight/></button>
      </div>
    </div>
  </section>
}

function CategoryGrid({slugs}) {
  return <div className="range-grid">{slugs.map(slug => {
    const {card, full} = cover(slug)
    const count = categoryBySlug.get(slug).productIds.length
    return <Link key={slug} className="range" to={'/category/'+slug}>
      <div className="range-photo">
        <img src={card.url} width={card.width} height={card.height} alt="" loading="lazy"
          srcSet={card.width < full.width ? card.url+' '+card.width+'w, '+full.url+' '+full.width+'w' : undefined}
          sizes="(max-width: 740px) 45vw, (max-width: 1000px) 30vw, (max-width: 1560px) 22vw, 340px"/>
      </div>
      <div><h3>{categoryName(slug)}</h3><span>{count} {count===1?'product':'products'}</span></div>
    </Link>
  })}</div>
}

export function CategoryDirectory() {
  return <section className="wrap directory">
    <nav aria-label="Breadcrumb"><Link to="/">Home</Link> / Product categories</nav>
    <h1>All Product Categories</h1>
    <div className="group-links">
      {ranges.map(([name],i) => <Link to={'#group-'+i} key={name}>{name}</Link>)}
    </div>
    {ranges.map(([name,slugs],i) => <section id={'group-'+i} key={name}>
      <h2>{name}</h2><CategoryGrid slugs={slugs}/>
    </section>)}
  </section>
}

function Browse() {
  const [expanded,setExpanded] = useState(false)
  return <section className="wrap ranges" id="browse">
    <div className="home-title">
      <h2>Browse Our Products</h2>
      <Link to="/categories"><LayoutGrid size={17}/><span>View All {categories.length} Categories</span><span>View all</span></Link>
    </div>
    <CategoryGrid slugs={selection.categories.slice(0,expanded ? 16 : 8)}/>
    <button className="more-ranges" aria-expanded={expanded} onClick={() => {
      if (expanded) document.getElementById('browse').scrollIntoView()
      setExpanded(!expanded)
    }}>{expanded ? <>Show fewer categories <ChevronUp/></> : <>More categories <ChevronDown/></>}</button>
  </section>
}

function Featured() {
  const [group, setGroup] = useState(0)
  return <section className="featured">
    <div className="wrap">
      <div className="home-title"><h2>Featured Products</h2>
        <div className="product-switch">
          {['Displays','Signage'].map((name,i) => <button aria-pressed={i===group} key={name} onClick={() => setGroup(i)}>{name}</button>)}
        </div>
      </div>
      <div className="featured-grid" aria-live="polite">
        {selection.featured.filter((_,i) => (group ? [1,3,4,5] : [0,2,6,7]).includes(i))
          .map(({productId,imageId}) => <ProductCard key={productId} product={productById.get(productId)} imageId={imageId}/>)}
      </div>
    </div>
  </section>
}

const tips = [
  'An acrylic layer can carry light through a letter. Ask about the thickness, edge finish and colour against your wall.',
  'A brushed metal face softens reflections. Compare it with a polished finish under your shop or office lighting.',
  'Light comes through the face of the letter. Choose this style when you want the text itself to light up after dark.',
  'A hidden light casts a halo onto the wall behind each letter. The wall colour and distance from the surface affect how that glow looks.',
  'A continuous line of light works well for handwritten lettering and outlines. Share your artwork to check the tightest curves.',
  'For changing offers or video, start with the screen width and the distance to your nearest viewer. These help narrow down pixel pitch.'
]

function Materials() {
  const [index,choose] = useState(3)
  const {productId,imageId,subject} = selection.materials[index]
  return <section className="materials">
    <div className="material-photo"><ProductImage key={imageId} imageId={imageId} sizes="(max-width: 800px) 100vw, 55vw" alt={subject}/></div>
    <div className="wrap">
      <div>
        <h2>Materials & Lighting</h2>
        <div className="finish-list">
          {selection.materials.map((m,i) => <button key={m.imageId} onClick={() => choose(i)} aria-pressed={i===index}>
            <img src={images[m.imageId].card.url} alt="" loading="lazy"/>{m.subject}
          </button>)}
        </div>
        <div aria-live="polite">
          <h3>{subject}</h3>
          <p>{tips[index]}</p>
          <Link to={'/product/'+productId}>View product details</Link>
          <Link to={quoteFor(productById.get(productId))}>Get a quote</Link>
        </div>
      </div>
    </div>
  </section>
}

const photos = selection.gallery.map(entry => ({...entry,product:productById.get(entry.productId)}))
const filters = ['All', ...new Set(photos.map(p => p.group))]

function Gallery() {
  const [filter, setFilter] = useState('All')
  const [index, select] = useState(null)
  const [limit, setLimit] = useState(5)
  const items = photos.filter(p => filter==='All' || p.group===filter)
  return <section className="wrap gallery" id="gallery">
    <div className="home-title">
      <h2>Product Gallery</h2>
      <div className="gallery-filters">{filters.map(f => <button key={f} aria-pressed={filter===f} onClick={() => {
        setFilter(f)
        setLimit(5)
      }}>{f}</button>)}</div>
    </div>
    <div className={'gallery-grid'+(items.length<5?' few':'')}>
      {items.slice(0,limit).map((p,i) => <button key={p.imageId} data-wide={p.wide || undefined} onClick={() => select(i)} aria-label={'Open '+p.subject}>
        <ProductImage imageId={p.imageId} sizes={i===0 || p.wide?'(max-width: 740px) 95vw, 44vw':'(max-width: 740px) 45vw, 25vw'} alt={p.subject}/>
        <Maximize2 size={18}/>
      </button>)}
    </div>
    {limit < items.length && <button className="more-ranges" onClick={() => setLimit(n => n+8)}>More photos <ChevronDown/></button>}
    {index !== null && <Lightbox items={items} index={index} onIndex={select} onClose={() => select(null)}/>}
  </section>
}

export default function Home() {
  return <>
    <Hero/>
    <Browse/>
    <Featured/>
    <Materials/>
    <Gallery/>
    <section className="sales-strip">
      <div className="wrap">
        <div>
          <h2>Need help sizing your sign?</h2>
          <p>Share the width of your wall and where people will see it from.</p>
        </div>
        <a href={phoneUrl}><Phone size={18}/>{salesPhone}</a>
        <Link to="/contact" className="primary">Get a Quote</Link>
      </div>
    </section>
  </>
}