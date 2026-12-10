import React, {useEffect, useState} from 'react'
import {Link, useLocation, useParams, useSearchParams} from 'react-router-dom'
import {ChevronDown, LayoutGrid, Search} from 'lucide-react'
import {byId, categoryFor, products, videos} from './catalogData'
import {categoryBySlug, categoryName, ranges} from './range'
import ProductCard from './ProductCard'
import ProductDetail, {QuickView, Trail, VideoCard} from './ProductDetail'
import './catalog.css'

export {VideoCard}

// Spread the main product types across the first rows. Source ordering is
// retained for all other listings, including variants with duplicate names.
const priority = [
  'customized-led-sign-board', 'active-led-video-wall', 'reception-logo-signage', 'led-running-display',
  'ss-backlit-letter', 'acrylic-office-sign-board', 'p6-outdoor-active-led-video-wall', '3d-acrylic-logo',
  'event-led-display', 'steel-3d-letter-backlit-board', 'digital-advertising-standee', 'office-name-plate',
  'led-neon-signage', 'outdoor-led-display', 'led-advertising-display-screen', 'store-front-signs',
  'seamless-indoor-led-panel', 'marketing-led-wall', '3d-brass-letter-backlit-sign-board', 'backlight-acrylic-led-letter',
  'double-sided-running-display-board', 'active-led-wall-indoor', 'conference-room-led-screen', 'globe-led-display',
  'indoor-advertising-led-display-screen', 'big-screen-video-wall', 'indoor-led-p1-8-video-wall-screen',
  'p6-led-video-wall', 'outdoor-led-wall', 'control-room-led-wall', '2-mm-indoor-led-video-wall',
  'vehicle-led-display', 'flexible-led-display', 'anamorphic-led-display', 'moving-message-display-board',
  '65-inch-adverting-display', 'smd-active-led-board', 'school-bus-led-display', 'p2-indoor-led-screen',
]
const featured = [...new Set([...priority.map(id => byId.get(id)).filter(Boolean), ...products])]
const categoryTips = {
  'electronic-display-board': 'Compare pixel pitch, display size and colour for indoor and outdoor boards.',
  'led-video-wall': 'For closer viewing, compare walls with a smaller pixel pitch.',
  'sign-boards-signages': 'Compare materials, lighting and mounting for shopfronts, reception areas and wayfinding.',
  'stainless-steel-letter': 'Compare steel grades, letter height, finish and lighting. Check the pricing unit for each style.',
  'led-sign-board': 'Choose a lighting style and compare letter materials, mounting options and sizes.',
  'digital-standee': 'Check screen size, orientation and connectivity for your display location.',
  'led-acrylic-letter': 'Compare letter height, illumination and acrylic thickness for your lettering.',
}

function relatedTo(product) {
  const category = categoryFor(product)
  const similar = featured.filter(p => category.productIds.includes(p.id) && p !== product)
  if (similar.length) return similar.slice(0, 4)
  const group = ranges.find(([, slugs]) => slugs.includes(category.slug))
  const family = group?.[1].filter(slug => slug !== 'new-items') || []
  return featured.filter(p => p !== product && family.includes(categoryFor(p).slug)).slice(0, 4)
}

function Filter({label, value, change, children}) {
  return <div className="cat-select">
    <select aria-label={label} value={value} onChange={e => change(e.target.value)}>
      {children}
    </select>
    <ChevronDown size={17} aria-hidden="true"/>
  </div>
}

function Browse({category, quick}) {
  const [params, setParams] = useSearchParams()
  const search = params.get('q') || ''
  const sort = params.get('sort') || 'featured'
  const filter = params.get('range') || ''
  const unit = params.get('unit') || ''
  const [count, setCount] = useState(16)
  useEffect(() => setCount(16), [search, sort, filter, unit, category])
  function update(key, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key === 'range') next.delete('unit')
    setParams(next, {replace: true})
  }

  const active = category || categoryBySlug.get(filter)
  const scope = active ? featured.filter(p => active.productIds.includes(p.id)) : featured
  const units = [...new Set(scope.map(p => p.priceUnit?.toLowerCase()).filter(Boolean))]
  const query = search.trim().toLowerCase()
  const list = scope.filter(p => {
    if (unit && p.priceUnit?.toLowerCase() !== unit) return false
    if (!query) return true
    const terms = [p.name, p.category, ...Object.values(p.specs), categoryName(categoryFor(p).slug)]
    return terms.join(' ').toLowerCase().includes(query)
  })
  if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'en-IN'))
  else if (sort === 'price') list.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity))
  else if (query) list.sort((a, b) =>
    Number(b.name.toLowerCase().includes(query)) - Number(a.name.toLowerCase().includes(query)))

  const heading = category ? categoryName(category.slug) : 'Product Catalogue'
  const tip = categoryTips[active?.slug]
  return <div className="wrap catalogue" data-category={active?.slug}>
    <Trail category={category}/>
    <div className="cat-heading">
      <h1>{heading}</h1>
      <Link to="/categories"><LayoutGrid size={17} aria-hidden="true"/>All categories</Link>
    </div>
    {tip && <p className="cat-lead">{tip}
      {active.slug === 'electronic-display-board' && <> <Link to="/simulator">Try the LED simulator</Link></>}
    </p>}
    <div className="cat-tools">
      <div className="cat-search">
        <Search size={19} aria-hidden="true"/>
        <input id="catalog-search" type="search" value={search} onChange={e => update('q', e.target.value)}
          aria-label="Search catalogue" placeholder={category ? 'Search this category' : 'Search products or specifications'}/>
      </div>
      {!category && <Filter label="Category" value={filter} change={v => update('range',v)}>
        <option value="">All categories</option>
        {ranges.map(([name, slugs]) => <optgroup key={name} label={name}>
          {slugs.map(slug => <option key={slug} value={slug}>{categoryName(slug)}</option>)}
        </optgroup>)}
      </Filter>}
      {(units.length > 1 || unit) && <Filter label="Price unit" value={unit} change={v => update('unit',v)}>
        <option value="">All price units</option>
        {units.map(item => <option key={item} value={item}>Per {item}</option>)}
      </Filter>}
      <Filter label="Sort by" value={sort} change={v => update('sort',v)}>
        <option value="featured">Featured</option>
        <option value="name">Name A–Z</option>
        <option value="price">Price, low to high</option>
      </Filter>
    </div>
    <p className="cat-result" role="status">
      {list.length} {list.length === 1 ? 'product' : 'products'}
      {active && !category && <Link to={'/category/' + active.slug}>Open category</Link>}
      {(search || filter || unit || sort !== 'featured') &&
        <button onClick={() => setParams({}, {replace:true})}>Clear filters</button>}
    </p>
    {list.length > 0
      ? <div className="cat-grid">
          {list.slice(0, count).map(p => <ProductCard key={p.id} product={p} quick={quick}/>)}
        </div>
      : <p>No matching products. Try a different specification or <Link className="cat-open" to="/contact">ask sales</Link>.</p>}
    {count < list.length &&
      <button className="cat-more secondary" onClick={() => setCount(count + 16)}>Show more products</button>}
  </div>
}

function Missing() {
  return <section className="wrap catalogue">
    <h1>Page unavailable</h1>
    <Link className="cat-open" to="/products">Browse the catalogue</Link>
  </section>
}

export default function Catalog({add, basket = []}) {
  const {slug} = useParams()
  const {pathname, search} = useLocation()
  const [quick, setQuick] = useState(null)
  useEffect(() => setQuick(null), [pathname, search])
  let body
  if (pathname.startsWith('/product/')) {
    const product = byId.get(slug)
    body = product
      ? <ProductDetail key={slug} product={product} related={relatedTo(product)} quick={setQuick} add={add} basket={basket}/>
      : <Missing/>
  } else if (pathname.replace(/\/$/, '') === '/videos') {
    body = <div className="wrap catalogue">
      <Trail title="Product videos"/>
      <h1>Product Videos</h1>
      <div className="cat-videos">{videos.map(v => <VideoCard key={v.id} video={v}/>)}</div>
    </div>
  } else {
    const category = categoryBySlug.get(slug)
    body = slug && !category ? <Missing/> : <Browse category={category} quick={setQuick}/>
  }
  return <>
    {body}
    {quick && <QuickView product={quick} close={() => setQuick(null)} add={add} basket={basket}/>}
  </>
}
