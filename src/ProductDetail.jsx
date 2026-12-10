import React, {useEffect, useRef, useState} from 'react'
import {Link} from 'react-router-dom'
import {ChevronRight, FileText, MonitorPlay, Phone, Play, ShoppingBag, X, ZoomIn} from 'lucide-react'
import {byId, categoryFor, coverFor, exampleFor, highlights, quoteFor, videos} from './catalogData'
import {phoneUrl} from './contactConfig'
import orderInfo from './data/order-info.json'
import descriptionReview from './data/description-review.json'
import specReview from './data/spec-review.json'
import Lightbox from './Lightbox'
import {categoryName} from './range'
import ProductCard, {Price, ProductImage} from './ProductCard'

export function Trail({category, title}) {
  return <nav className="cat-crumb" aria-label="Breadcrumb">
    <Link to="/">Home</Link>
    <ChevronRight size={15} aria-hidden="true"/>
    {category || title ? <Link to="/products">Products</Link> : <span>Products</span>}
    {category && <>
      <ChevronRight size={15} aria-hidden="true"/>
      {title ? <Link to={'/category/' + category.slug}>{categoryName(category.slug)}</Link> : <span>{categoryName(category.slug)}</span>}
    </>}
    {title && <><ChevronRight size={15} aria-hidden="true"/><span aria-current="page">{title}</span></>}
  </nav>
}

function Gallery({product}) {
  const example = exampleFor(product)
  const [index, setIndex] = useState(0)
  const [zoom, setZoom] = useState(false)
  const touch = useRef(null)
  if (example) return <figure className="cat-example">
    <ProductImage product={example} eager sizes="(max-width: 820px) 94vw, 45vw"/>
    <figcaption>Range example · <Link to={'/product/' + example.id}>{example.name}</Link>.
      Ask for a photo of the {product.name} in your enquiry.</figcaption>
  </figure>

  const cover = coverFor(product)
  const items = [cover, ...product.images.filter(id => id !== cover)].map(imageId => ({product, imageId}))
  function swipe(event) {
    if (!touch.current) return
    const dx = event.changedTouches[0].clientX - touch.current.clientX
    const dy = event.changedTouches[0].clientY - touch.current.clientY
    touch.current = null
    if (Math.abs(dx) > Math.max(45, Math.abs(dy))) {
      setIndex((index + items.length + (dx > 0 ? -1 : 1)) % items.length)
    }
  }
  return <div className="cat-pictures">
    <button className="cat-main-image" aria-label={'Zoom image ' + (index + 1) + ' of ' + items.length}
      onClick={() => setZoom(true)} onTouchEnd={swipe}
      onTouchStart={e => { touch.current = e.touches.length === 1 ? e.touches[0] : null }}>
      <ProductImage key={index} {...items[index]} eager sizes="(max-width: 820px) 94vw, (max-width: 1550px) 47vw, 705px"/>
      <span><ZoomIn size={21} aria-hidden="true"/></span>
    </button>
    {items.length > 1 && <div className="cat-thumbs">
      {items.map((item, i) => <button key={item.imageId}
        onClick={() => setIndex(i)} aria-pressed={i === index} aria-label={'View image ' + (i + 1)}>
        <ProductImage {...item} alt=""/>
      </button>)}
    </div>}
    {zoom && <Lightbox items={items} index={index} onIndex={setIndex} onClose={() => setZoom(false)}/>}
  </div>
}

function Specifications({product, brief = false}) {
  const rows = brief ? highlights(product, 4) : Object.entries(product.specs)
  if (!rows.length) return null
  return <table className="cat-specs" aria-label={'Specifications of ' + product.name}>
    <tbody>
      {rows.map(([key, value]) => <tr key={key}>
        <th scope="row">{key}</th>
        <td>{value}</td>
      </tr>)}
    </tbody>
  </table>
}

function Description({product}) {
  // Keep the original text in products.json for owner review. Some descriptions
  // describe completely different goods. Use the listing fields in those cases.
  if (Object.hasOwn(descriptionReview, product.id)) {
    const facts = highlights(product, 3)
    if (!facts.length) return <p>Ask sales for a product photo, specifications and a price for your required size.</p>
    return <p>{product.name} · {facts.map(([name, value]) => name + ' — ' + value).join(' · ')}.</p>
  }
  return product.description.filter(Boolean).map((paragraph, i) =>
    <p key={i}>{paragraph
      .replace(/^Hey guys welcome to our signage & branding solutions company named Techno World, where we provide customized size shape and design As per customer request\..*$/i,
        'Size, shape and design can be customised on request.')
      .replace(/^Hey guys Welcome to the Techno World, Here I am providing best quality of /i, '')
      .replace(/^Experience the future of visual technology with our Anamorphic LED Display,.*?This cutting-edge display offers /,
        'The Anamorphic LED Display offers ')
      .replace(/^Hey Guys Welcome To Techno World we are provide /i, '')
    }</p>)
}

function Actions({product, add, basket}) {
  const saved = basket.some(p => p.id === product.id)
  return <div className="cat-actions">
    <Link className="primary" to={quoteFor(product)}>Get Best Quote</Link>
    <a className="secondary" href={phoneUrl}><Phone size={17} aria-hidden="true"/>Call Now</a>
    {saved
      ? <Link className="cat-save" to="/quote"><ShoppingBag size={18} aria-hidden="true"/>View quote basket</Link>
      : <button className="cat-save" onClick={() => add(product)}>
          <ShoppingBag size={18} aria-hidden="true"/>Add to quote basket
        </button>}
  </div>
}

export function VideoCard({video}) {
  const [play, setPlay] = useState(false)
  const product = byId.get(video.productId)
  return <article className="cat-video">
    {play
      ? <iframe title={video.title} loading="lazy" allowFullScreen
          src={'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(video.id) + '?autoplay=1'}
          allow="autoplay; encrypted-media; picture-in-picture"/>
      : <button aria-label={'Play video for ' + video.title} onClick={() => setPlay(true)}>
          <ProductImage product={product} alt="" sizes="(max-width: 650px) 95vw, 34vw"/>
          <span><Play size={23} fill="currentColor" aria-hidden="true"/></span>
        </button>}
    <h3><Link to={'/product/' + product.id}>{video.title}</Link></h3>
    <div>
      <Link to={quoteFor(product)}>Get Best Quote</Link>
      <a href={video.originalUrl} target="_blank" rel="noreferrer">Watch on YouTube</a>
    </div>
  </article>
}

export function QuickView({product, close, add, basket}) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog className="cat-modal" ref={ref} aria-label={'Quick view of ' + product.name} onCancel={close}
    onClick={e => { if (e.target === ref.current) close() }}>
    <div className="cat-modal-content">
      <button className="cat-close" onClick={close} aria-label="Close quick view"><X size={21}/></button>
      <div className="cat-modal-image">
        <ProductImage product={product} eager sizes="(max-width: 690px) 92vw, 400px"/>
        {exampleFor(product) && <small>Range example · Ask sales for a product photo.</small>}
      </div>
      <div className="cat-info">
        <h2>{product.name}</h2>
        <Price product={product}/>
        <Specifications product={product} brief/>
        <Actions product={product} add={add} basket={basket}/>
        <Link className="cat-open" to={'/product/' + product.id} onClick={close}>View full details</Link>
      </div>
    </div>
  </dialog>
}

export default function ProductDetail({product, add, basket, quick, related}) {
  const category = categoryFor(product)
  const {minimum, brochure} = orderInfo[product.id] || {}
  const hasSpecs = Object.keys(product.specs).length > 0
  const canPreview = /scroll|ticker|running|moving message/i.test(product.name)
  return <div className="wrap catalogue">
    <Trail category={category} title={product.name}/>
    <div className="cat-detail">
      <Gallery product={product}/>
      <div className="cat-info">
        <h1>{product.name}</h1>
        <Price product={product}/>
        {minimum && <p className="cat-minimum">Minimum order <strong>{minimum}</strong></p>}
        {specReview[product.id] && <p className="cat-confirm">{specReview[product.id].note}</p>}
        <Actions product={product} add={add} basket={basket}/>
        {(brochure || canPreview) && <div className="cat-resources">
          {brochure && <a href={brochure} target="_blank" rel="noreferrer" aria-label="Product brochure (PDF)">
            <FileText size={18} aria-hidden="true"/>Brochure (PDF)
          </a>}
          {canPreview && <Link to="/simulator" aria-label="Try the LED simulator">
            <MonitorPlay size={18} aria-hidden="true"/>LED simulator
          </Link>}
        </div>}
        {hasSpecs && <><h2>Specifications</h2><Specifications product={product}/></>}
        <section className="cat-description">
          <h2>Product description</h2>
          <Description product={product}/>
        </section>
      </div>
    </div>
    {videos.filter(v => v.productId === product.id).map(video =>
      <section className="cat-section" key={video.id}>
        <h2>Product video</h2>
        <VideoCard video={video}/>
      </section>)}
    {related.length > 0 && <section className="cat-section">
      <h2>Related products</h2>
      <div className="cat-grid">
        {related.map(p => <ProductCard product={p} key={p.id} quick={quick}/>)}
      </div>
    </section>}
  </div>
}
