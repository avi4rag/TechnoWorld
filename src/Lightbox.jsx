import React, {useEffect, useRef, useState} from 'react'
import {Link} from 'react-router-dom'
import {ChevronLeft, ChevronRight, ZoomIn, ZoomOut, X} from 'lucide-react'
import {images, quoteFor} from './catalogData'
import './lightbox.css'

export default function Lightbox({items, index, onClose, onIndex}) {
  const ref = useRef(null)
  const stage = useRef(null)
  const start = useRef(null)
  const [zoom, setZoom] = useState(1)
  const {product, imageId, subject} = items[index]
  const many = items.length > 1
  const link = '/product/'+product.id

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  useEffect(() => {
    const el = stage.current
    el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2
    el.scrollTop = (el.scrollHeight - el.clientHeight) / 2
  }, [zoom, index])

  function move(delta) {
    setZoom(1)
    onIndex((index + delta + items.length) % items.length)
  }
  function key(e) {
    if (e.key === 'ArrowRight') move(1)
    if (e.key === 'ArrowLeft') move(-1)
    if (e.key === '+' || e.key === '=') setZoom(Math.min(3, zoom+1))
    if (e.key === '-') setZoom(Math.max(1, zoom-1))
  }
  function swipe(e) {
    if (!start.current || zoom > 1) return
    const dx = e.changedTouches[0].screenX - start.current.screenX
    const dy = e.changedTouches[0].screenY - start.current.screenY
    if (Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)) move(dx>0 ? -1 : 1)
    start.current = null
  }
  return <dialog className="lightbox" aria-label="Product photographs" ref={ref} onCancel={onClose} onKeyDown={key}>
    <div className="lb-bar">
      <span aria-live="polite">{index+1} / {items.length}</span>
      <button aria-label="Zoom out" disabled={zoom===1} onClick={() => setZoom(zoom-1)}><ZoomOut/></button>
      <button aria-label="Zoom in" disabled={zoom===3} onClick={() => setZoom(zoom+1)}><ZoomIn/></button>
      <button onClick={onClose} aria-label="Close gallery"><X/></button>
    </div>
    <div className="lb-view">
      {many && <button aria-label="Previous photograph" onClick={() => move(-1)}><ChevronLeft/></button>}
      <div className="lb-stage" ref={stage} onTouchStart={e => {start.current = e.touches[0]}} onTouchEnd={swipe}>
        <img key={imageId} src={images[imageId].full.url} alt={subject || product.name}
          style={{width:zoom*100+'%',height:zoom*100+'%',cursor:zoom===1?'zoom-in':'zoom-out'}}
          onClick={() => setZoom(zoom===1 ? 2 : 1)}/>
      </div>
      {many && <button aria-label="Next photograph" onClick={() => move(1)}><ChevronRight/></button>}
    </div>
    <div className="lb-info">
      <div><h2>{product.name}</h2>{subject && <p>{subject}</p>}</div>
      <Link to={link} onClick={onClose}>View Details</Link>
      <Link to={quoteFor(product)} className="primary" onClick={onClose}>Get Best Quote</Link>
    </div>
  </dialog>
}