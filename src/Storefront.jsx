import React, {useEffect, useRef, useState} from 'react'
import {Link, NavLink, useLocation, useNavigate} from 'react-router-dom'
import {ChevronDown, FileText, Images, Mail, MapPin, Menu, Moon, Phone, Search, ShoppingBag, Sun, X} from 'lucide-react'
import company from './data/company.json'
import nav from './data/navigation.json'
import {categories, products, priceFor, imageFor} from './catalogData'
import {cover, categoryName, productById, ranges} from './range'
import {phoneUrl, salesEmail} from './contactConfig'
import './storefront.css'

const phone = '+91 79426 37520'
const mapUrl = company.mapLinks[0].url

function Brand() {
  return <Link className="wordmark" to="/" aria-label="Techno World home">
    <img src="/mark.svg" alt="" width="60" height="35"/>Techno World
  </Link>
}

function CategoryLinks({slugs}) {
  return slugs.map(slug => <Link key={slug} to={'/category/' + slug}>{categoryName(slug)}</Link>)
}

function MegaMenu({type}) {
  const groups = type === 0 ? ranges : type === 1 ? ranges.slice(0,1) : ranges.slice(1,3)
  const highlights = type === 1 ? ['led-video-wall','display-screen','digital-standee'] : ['led-sign-board','stainless-steel-letter']
  return <div className="mega" id="range-menu">
    <div className="wrap">
      <div className="menu-groups">
        {groups.map(([name,slugs]) => <div key={name}>
          {type === 0 && <Link to={'/category/'+slugs[0]} tabIndex={-1} aria-hidden="true">
            <img className="menu-cover" src={cover(slugs[0]).card.url} alt=""/>
          </Link>}
          <strong>{name}</strong>
          <CategoryLinks slugs={slugs}/>
        </div>)}
        {type > 0 && highlights.map(slug => <Link key={slug} className="menu-highlight" to={'/category/'+slug}>
          <img src={cover(slug).card.url} alt=""/><strong>{categoryName(slug)}</strong>
        </Link>)}
      </div>
      <div className="menu-base">
        <Link to="/categories">All {categories.length} categories</Link>
        <Link to="/products">Browse all products</Link>
        {type !== 2 && <Link to="/simulator">LED board simulator</Link>}
      </div>
    </div>
  </div>
}

function MobileMenu() {
  return <div className="mobile-menu">
    <Link to="/products">All Products</Link>
    <Link to="/categories">Shop by Category</Link>
    {ranges.map(([name,slugs]) => <details key={name}>
      <summary>{name}<ChevronDown size={18}/></summary>
      <CategoryLinks slugs={slugs}/>
    </details>)}
    <Link to="/#gallery">Product Gallery</Link>
    {nav.map(([title,to]) => <Link key={to} to={to}>{title}</Link>)}
    <Link to="/simulator">LED Board Simulator</Link>
    <Link className="primary" to="/contact">Get a Quote</Link>
  </div>
}

function SiteSearch({close}) {
  const ref = useRef(null)
  const [query,setQuery] = useState('')
  const navigate = useNavigate()
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    dialog.querySelector('input').focus()
    return () => dialog.close()
  }, [])
  const q = query.trim().toLowerCase()
  const matches = text => text.toLowerCase().includes(q)
  const groups = categories.filter(c => matches(c.name) || matches(categoryName(c.slug))).slice(0,4)
  const hits = q ? products.filter(p => matches([p.name,p.category,...Object.values(p.specs)].join(' ')))
    .sort((a,b) => Number(matches(b.name)) - Number(matches(a.name))) :
    ['led-running-display','reception-logo-signage','customized-led-sign-board','active-led-video-wall'].map(id => productById.get(id)).filter(Boolean)

  return <dialog className="site-search" ref={ref} onCancel={close} aria-label="Product search"
    onClick={e => { if (e.target === ref.current || e.target.closest('a')) close() }}>
    <div>
      <form onSubmit={e => { e.preventDefault(); navigate(q ? '/products?q='+encodeURIComponent(query.trim()) : '/products'); close() }}>
        <Search size={23}/>
        <input type="search" value={query} onChange={e => setQuery(e.target.value)}
          aria-label="Search products and categories" placeholder="Search products and categories" maxLength={120}/>
        <button type="button" className="iconbtn" onClick={close} aria-label="Close search"><X/></button>
      </form>
      <div className="suggestions">
        {groups.length > 0 && <div>
          <h2>Categories</h2>
          {groups.map(c => <Link key={c.slug} to={'/category/'+c.slug}>{categoryName(c.slug)}</Link>)}
        </div>}
        <div>
          <h2 aria-live="polite">{q ? hits.length + ' matching products' : 'Suggested products'}</h2>
          {hits.slice(0,5).map(p => <Link key={p.id} to={'/product/'+p.id}>
            <img src={imageFor(p)} alt=""/><span>{p.name}<small>{priceFor(p)}</small></span>
          </Link>)}
          {!hits.length && <p>Try a shorter term such as “acrylic” or “P6”.</p>}
        </div>
      </div>
      <Link to={q && hits.length ? '/products?q='+encodeURIComponent(query.trim()) : '/products'} className="search-all">
        {q && hits.length ? 'See all results' : 'Browse all products'}
      </Link>
    </div>
  </dialog>
}

export function Header({count}) {
  const [open,setOpen] = useState(null)
  const [search,setSearch] = useState(false)
  const [compact,setCompact] = useState(false)
  const root = useRef(null)
  const trigger = useRef()
  const location = useLocation()
  useEffect(() => { setOpen(null); setSearch(false) },[location])
  useEffect(() => {
    const check = () => setCompact(window.scrollY > 65)
    check()
    window.addEventListener('scroll',check,{passive:true})
    return () => window.removeEventListener('scroll',check)
  },[])
  useEffect(() => {
    if (open === null) return
    function outside(e) { if (!root.current.contains(e.target)) setOpen(null) }
    function escape(e) {
      if (e.key === 'Escape') { setOpen(null); trigger.current?.focus() }
    }
    const resize = () => setOpen(null)
    document.addEventListener('pointerdown',outside)
    document.addEventListener('focusin',outside)
    document.addEventListener('keydown',escape)
    window.addEventListener('resize',resize)
    return () => {
      document.removeEventListener('pointerdown',outside)
      document.removeEventListener('focusin',outside)
      document.removeEventListener('keydown',escape)
      window.removeEventListener('resize',resize)
    }
  }, [open])
  function toggle(e, type) {
    trigger.current = e.currentTarget
    setOpen(open === type ? null : type)
  }

  return <>
    <div className="utility-strip">
      <div className="wrap">
        <a href={mapUrl} target="_blank" rel="noreferrer"><MapPin/>New Delhi, India</a>
        <span>GSTIN {company.gstNumber}</span>
        <Link to="/#gallery"><Images/>Product Gallery</Link>
        <a href={phoneUrl}><Phone/>{phone}</a>
      </div>
    </div>
    <header className={'store-header'+(compact?' compact':'')} ref={root}
      onClick={e => { if(e.target.closest('a')) setOpen(null) }}>
      <div className="wrap store-row">
        <Brand/>
        <nav aria-label="Main navigation" className="desktop-nav">
          {['Products','LED Displays','Signage'].map((name,i) => <React.Fragment key={name}>
            <button onClick={e => toggle(e,i)} aria-expanded={open===i} aria-controls={open===i?'range-menu':undefined}>
              {name}<ChevronDown size={15}/>
            </button>
            {open === i && <MegaMenu type={i}/>}
          </React.Fragment>)}
          {nav.map(([title,to]) => <NavLink key={to} to={to}>{title}</NavLink>)}
        </nav>
        <div className="store-actions">
          <button className="iconbtn" aria-label="Search products" onClick={() => { setOpen(null); setSearch(true) }}><Search/></button>
          <Link className="iconbtn bag" to="/quote" aria-label={'Quote basket, '+count+' products'} title="Quote basket">
            <ShoppingBag/><b>{count}</b>
          </Link>
          <Link className="primary" to="/contact">Get a Quote</Link>
          <button className="iconbtn menu-toggle" aria-expanded={open === 'mobile'}
            aria-label={open === 'mobile' ? 'Close menu':'Open menu'} onClick={e => toggle(e,'mobile')}>
            {open === 'mobile'?<X/>:<Menu/>}
          </button>
        </div>
      </div>
      {open === 'mobile' && <MobileMenu/>}
      {search && <SiteSearch close={() => setSearch(false)}/>}
    </header>
  </>
}

export function MobileActions() {
  const {pathname} = useLocation()
  if (/^\/(contact|quote|simulator)\/?$/.test(pathname)) return null
  const product = productById.get(pathname.split('/')[2])
  return <aside aria-label="Sales enquiries" className="mobile-actions">
    <a href={phoneUrl}><Phone size={18}/>Call Now</a>
    <Link to={product ? '/contact?product='+product.id : '/contact'}><FileText size={18}/>{product ? 'Get Best Quote' : 'Get a Quote'}</Link>
  </aside>
}

function Appearance() {
  const [dark,setDark] = useState(false)
  useEffect(() => setDark(document.documentElement.dataset.theme === 'dark'), [])
  function change() {
    const theme = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('tw-theme',theme) } catch {}
    setDark(!dark)
  }
  return <button aria-label="Switch colour theme" onClick={change}>
    {dark ? <Sun size={16}/> : <Moon size={16}/>}{dark ? 'Light' : 'Dark'} mode
  </button>
}

export function Footer() {
  return <footer className="store-footer">
    <div className="wrap footer-main">
      <div className="footer-brand">
        <Brand/>
        <p>LED video walls, electronic displays and custom signage for shops, offices and events.</p>
        <p>GSTIN {company.gstNumber}</p>
      </div>
      <div>
        <h2>Products</h2>
        <CategoryLinks slugs={['led-sign-board','led-video-wall','electronic-display-board','stainless-steel-letter','name-plates-boards']}/>
        <Link to="/categories">All categories</Link>
      </div>
      <div>
        <h2>Company</h2>
        <Link to="/about">About us</Link>
        <Link to="/how-we-work">How we work</Link>
        <Link to="/testimonials">Customer reviews</Link>
        <Link to="/#gallery">Product gallery</Link>
        <Link to="/videos">Product videos</Link>
        <Link to="/contact">Contact us</Link>
      </div>
      <div>
        <h2>Enquiries</h2>
        <Link to="/contact">Get a quote</Link>
        <Link to="/quote">Quote basket</Link>
        <Link to="/simulator">LED simulator</Link>
      </div>
      <div className="footer-office">
        <h2>New Delhi office</h2>
        <address>{company.address.contactText}</address>
        <a href={mapUrl} target="_blank" rel="noreferrer"><MapPin/>Get directions</a>
        <a href={phoneUrl}><Phone/>{phone}</a>
        <a href={'mailto:'+salesEmail}><Mail/>{salesEmail}</a>
      </div>
    </div>
    <div className="wrap footer-fine">
      <span>© {new Date().getFullYear()} Techno World. All rights reserved.</span>
      <Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Appearance/>
    </div>
  </footer>
}