import {useEffect} from 'react'
import {applySeo} from './seo'

// Static pages already carry the right metadata on direct visits. Reuse the
// same catalogue and schema builder on client navigation, without fetching HTML.
export function usePageMetadata(path) {
  useEffect(() => {
    const canonical = document.querySelector('link[rel=canonical]')?.href
    const current = path.replace(/\/$/, '') || '/'
    if (canonical && new URL(canonical).pathname === current && document.querySelector('#page-schema')) return
    applySeo(current)
  }, [path])
}