import React,{useEffect,useRef,useState} from 'react'
import {Link,useLocation,useParams,useSearchParams} from 'react-router-dom'
import {products,categories,images,videos,imageFor,priceFor} from './catalogData'
import './catalog.css'

function Picture({product, imageId, full=false, eager=false}) {
  const file=images[imageId || product.images[0]]?.[full?'full':'card']
  if (!file) return <span>Image unavailable</span>
  return <img src={file.url} width={file.width} height={file.height} loading={eager?'eager':'lazy'} decoding="async" alt={product.name}/>
}
function Specs({product,limit}) {
  const rows=Object.entries(product.specs).slice(0,limit)
  if (!rows.length) return <p>Ask about specifications in your enquiry.</p>
  return <dl className="cat-specs">{rows.map(([key,value])=><div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl>
}
function Save({product,add}) {
  const [saved,setSaved]=useState(false)
  useEffect(()=>setSaved(false),[product.id])
  return <button className="cat-button" onClick={()=>{add(product);setSaved(true)}}>{saved?'Added to quote basket':'Add to quote basket'}</button>
}
function Card({product,quick}) {
  return <article className="cat-card">
    <Link className="cat-photo" to={'/product/'+product.id}><Picture product={product}/></Link>
    <div className="cat-info"><small>{product.category}</small><h3><Link to={'/product/'+product.id}>{product.name}</Link></h3>
    <div className="cat-card-foot"><span>{priceFor(product)}</span><button aria-label={'Quick view '+product.name} onClick={()=>quick(product)}>Quick view</button></div></div>
  </article>
}
function Quick({product,close,add}) {
  const ref=useRef(null)
  useEffect(()=>{const d=ref.current;d.showModal();return ()=>d.close()},[])
  return <dialog className="cat-modal" ref={ref} aria-label={'Quick view of '+product.name} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}>
    <button className="cat-close" onClick={close} aria-label="Close quick view">×</button>
    <div className="cat-photo"><Picture product={product}/></div>
    <div className="cat-modal-body"><small>{product.category}</small><h2>{product.name}</h2><p className="cat-price">{priceFor(product)}</p>
    <Specs product={product} limit={4}/><div className="cat-actions"><Save product={product} add={add}/><Link to={'/product/'+product.id} onClick={close}>Full details</Link></div></div>
  </dialog>
}
export function VideoCard({video}) {
  const [play,setPlay]=useState(false)
  const p=products.find(x=>x.id===video.productId)
  return <article className="cat-video">{play?<iframe title={video.title} loading="lazy" allowFullScreen src={'https://www.youtube-nocookie.com/embed/'+encodeURIComponent(video.id)} />:<button aria-label={'Load video: '+video.title} onClick={()=>setPlay(true)}>{p&&<Picture product={p}/>}<span>▶ Play video</span></button>}<h3>{video.title}</h3><a href={video.originalUrl} target="_blank" rel="noreferrer">Watch on YouTube</a></article>
}
function Missing(){return <section className="cat-wrap"><small>404</small><h1>Page unavailable</h1><Link to="/products">Browse the catalogue</Link></section>}
function Detail({product,add,quick}) {
  const [index,setIndex]=useState(0)
  const imageId=product.images[index]
  const cat=categories.find(c=>c.productIds.includes(product.id))
  const related=products.filter(p=>p.category===product.category && p.id!==product.id).slice(0,3)
  return <div className="cat-wrap"><nav className="cat-crumb" aria-label="Breadcrumb"><Link to="/products">Products</Link> / <Link to={'/category/'+cat?.slug}>{product.category}</Link></nav>
  <div className="cat-detail"><div><div className="cat-main-image"><Picture product={product} imageId={imageId} full eager/></div>
    <div className="cat-thumbs">{product.images.map((id,i)=><button key={id} onClick={()=>setIndex(i)} aria-label={'View image '+(i+1)} aria-pressed={index===i}><Picture product={product} imageId={id}/></button>)}</div></div>
    <div><small>{product.category}</small><h1>{product.name}</h1><p className="cat-price">{priceFor(product)}</p><div className="cat-actions"><Save product={product} add={add}/><Link to={'/contact?product='+encodeURIComponent(product.id)}>Get quote</Link></div><h2>Specifications</h2><Specs product={product}/></div></div>
    {product.description?.length>0 && !['school-sign-board','wooden-outdoor-sign-board'].includes(product.id) && <details className="cat-description"><summary>Product description</summary>{product.description.map((d,i)=><p key={i}>{d}</p>)}</details>}
    {videos.filter(v=>v.productId===product.id).map(v=><VideoCard video={v} key={v.id}/>)}
    {related.length>0&&<section><h2>Related products</h2><div className="cat-grid">{related.map(p=><Card product={p} key={p.id} quick={quick}/>)}</div></section>}
  </div>
}
function Browse({category,quick}) {
  const [params,setParams]=useSearchParams()
  const search=params.get('q')||'', sort=params.get('sort')||'featured',filter=params.get('range')||''
  const [count,setCount]=useState(18)
  useEffect(()=>setCount(18),[search,sort,filter,category?.slug])
  function update(k,v){const next=new URLSearchParams(params);if(v)next.set(k,v);else next.delete(k);setParams(next,{replace:true})}
  const active=category||categories.find(c=>c.slug===filter)
  const query=search.trim().toLowerCase()
  const list=products.filter(p=>(!active||active.productIds.includes(p.id))&&(!query||[p.name,p.category,...Object.values(p.specs)].join(' ').toLowerCase().includes(query)))
  if(sort==='name')list.sort((a,b)=>a.name.localeCompare(b.name))
  if(sort==='price')list.sort((a,b)=>(a.price??Infinity)-(b.price??Infinity))
  return <div className="cat-wrap"><nav className="cat-crumb" aria-label="Breadcrumb"><Link to="/">Home</Link> / {category?<Link to="/products">Products</Link>:'Products'}</nav>
    <h1>{category?.name||'Product catalogue'}</h1><p className="cat-lead">{category?'Explore the range and compare specifications.':'Explore LED displays, signage and lettering by application, material or product name.'}</p>
    <div className="cat-tools"><label>Search<input type="search" value={search} onChange={e=>update('q',e.target.value)} placeholder="Search products or specifications"/></label>
    {!category&&<label>Category<select value={filter} onChange={e=>update('range',e.target.value)}><option value="">All categories</option>{categories.map(c=><option key={c.slug} value={c.slug}>{c.name}</option>)}</select></label>}
    <label>Sort by<select value={sort} onChange={e=>update('sort',e.target.value)}><option value="featured">Featured</option><option value="name">Name A–Z</option><option value="price">Listed price, low to high</option></select></label></div>
    <p className="cat-result" aria-live="polite">{list.length} {list.length===1?'product':'products'}{active&&!category&&<> · <Link to={'/category/'+active.slug}>Open category</Link></>}</p>
    {list.length?<div className="cat-grid">{list.slice(0,count).map(p=><Card key={p.id} product={p} quick={quick}/>)}</div>:<p>No matching products. Try a different name or category.</p>}
    {count<list.length&&<button className="cat-more" onClick={()=>setCount(count+18)}>Show more products</button>}
  </div>
}
export default function Catalog({add}) {
  const {slug}=useParams(),{pathname}=useLocation()
  const [quick,setQuick]=useState(null)
  useEffect(()=>setQuick(null),[pathname])
  let body
  if(pathname.startsWith('/product/')){const product=products.find(p=>p.id===slug);body=product?<Detail key={slug} product={product} quick={setQuick} add={add}/>:<Missing/>}
  else if(pathname==='/videos')body=<div className="cat-wrap"><h1>Product videos</h1><div className="cat-grid">{videos.map(v=><VideoCard key={v.id} video={v}/>)}</div></div>
  else{const category=categories.find(c=>c.slug===slug);body=pathname.startsWith('/category/')&&!category?<Missing/>:<Browse category={category} quick={setQuick}/>}
  return <>{body}{quick&&<Quick product={quick} close={()=>setQuick(null)} add={add}/>}</>
}
