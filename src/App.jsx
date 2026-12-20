import React, {Suspense, lazy, useEffect, useState} from 'react'
import {Routes, Route, Link, useLocation} from 'react-router-dom'
import '@fontsource-variable/dm-sans/index.css'
import '@fontsource-variable/manrope/index.css'
import './theme.css'
import Home, {CategoryDirectory} from './Home'
import {Header, Footer, MobileActions} from './Storefront'
import {productById} from './range'
import {usePageMetadata} from './metadata'

const Catalog = lazy(() => import('./Catalog'))
const Experience = lazy(() => import('./Experience'))
const catalogPaths = ['/products','/category/:slug','/product/:slug','/videos']
const otherPaths = ['/simulator','/contact','/quote','/about','/how-we-work','/terms','/privacy','/testimonials']

export default function App({CatalogView = Catalog, ExperienceView = Experience}) {
  const {pathname, hash} = useLocation()
  // Keep the server's empty basket until storage supplies a selection or the
  // visitor changes it. An untouched page never writes over a saved basket.
  const [selection, setBasket] = useState()
  const basket = selection ?? []
  const [notice, notify] = useState('')
  usePageMetadata(pathname)

  useEffect(() => {
    // Existing browsers saved full records. Always resolve IDs against current listings.
    try {
      const saved = JSON.parse(localStorage.getItem('tw-basket'))
      if (Array.isArray(saved) && saved.length) {
        const ids = new Set(saved.map(item => item?.id || item))
        setBasket(Array.from(ids, id => productById.get(id)).filter(Boolean))
      }
    } catch {}
  }, [])
  useEffect(() => {
    if (selection === undefined) return
    try { localStorage.setItem('tw-basket', JSON.stringify(selection.map(p => p.id))) } catch {}
  }, [selection])
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => notify(''), 3000)
    return () => clearTimeout(timer)
  }, [notice])
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
      return
    }
    const target = hash.slice(1)
    const go = () => document.getElementById(target)?.scrollIntoView()
    if (document.getElementById(target)) return go()
    const observer = new MutationObserver(() => {
      if (document.getElementById(target)) { go(); observer.disconnect() }
    })
    observer.observe(document.getElementById('main'), {subtree:true, childList:true})
    return () => observer.disconnect()
  }, [pathname, hash])

  function add(product) {
    setBasket((list = []) => list.some(p => p.id === product.id) ? list : [...list, product])
    notify(product.name + ' saved to your quote basket')
  }
  const remove = id => setBasket((list = []) => list.filter(p => p.id !== id))

  return <>
    <a className="skip" href="#main">Skip to content</a>
    <Header count={basket.length}/>
    <main id="main" tabIndex="-1">
      <Suspense key={pathname} fallback={<p role="status" className="wrap pending">Loading…</p>}>
        <Routes>
          <Route path="/" element={<Home/>}/>
          <Route path="/categories" element={<CategoryDirectory/>}/>
          {catalogPaths.map(path => <Route key={path} path={path} element={<CatalogView add={add} basket={basket}/>}/>)}
          {otherPaths.map(path => <Route key={path} path={path} element={<ExperienceView basket={basket} add={add} remove={remove}/>}/>)}
          <Route path="*" element={<section className="wrap errorpage">
            <h1>Page not found</h1><Link to="/products" className="primary">Browse products</Link>
          </section>}/>
        </Routes>
      </Suspense>
    </main>
    <Footer/>
    <MobileActions/>
    <div className="toast" role="status">{notice && <Link to="/quote">{notice}</Link>}</div>
  </>
}
