import React from 'react'
import {createRoot,hydrateRoot} from 'react-dom/client'
import {BrowserRouter} from 'react-router-dom'
import App from './App'

async function mount() {
  const section = location.pathname.split('/')[1]
  const initial = {}
  if (['products','product','category','videos'].includes(section)) {
    initial.CatalogView = (await import('./Catalog')).default
  } else if (section && section !== 'categories' && section !== '404') {
    initial.ExperienceView = (await import('./Experience')).default
  }
  const root = document.getElementById('root')
  const app = <BrowserRouter><App {...initial}/></BrowserRouter>
  const canonical = document.querySelector('link[rel=canonical]')?.href
  const sameRoute = canonical && new URL(canonical).pathname === (location.pathname.replace(/\/$/,'') || '/')
  if (root.hasChildNodes() && sameRoute && !location.search) hydrateRoot(root, app)
  else createRoot(root).render(app)
}
mount()