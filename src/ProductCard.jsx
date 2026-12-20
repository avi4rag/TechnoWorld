import React from 'react'
import {Link} from 'react-router-dom'
import {Eye} from 'lucide-react'
import {coverFor, exampleFor, highlights, images, priceFor, quoteFor} from './catalogData'
import './cards.css'

export function Price({product}) {
  const [amount, unit] = priceFor(product).split(' / ')
  return <span className="pc-price">{amount}{unit && <span> / {unit}</span>}</span>
}

export function ProductImage({product, imageId, alt, sizes, eager = false}) {
  const {card, full} = images[imageId || coverFor(product)]
  const srcSet = sizes && full.width > card.width
    ? card.url + ' ' + card.width + 'w, ' + full.url + ' ' + full.width + 'w'
    : undefined
  return <img
    src={sizes ? full.url : card.url}
    srcSet={srcSet}
    sizes={srcSet ? sizes : undefined}
    width={full.width}
    height={full.height}
    loading={eager ? 'eager' : 'lazy'}
    fetchPriority={eager ? 'high' : undefined}
    decoding="async"
    alt={alt ?? (exampleFor(product) || product).name}
  />
}

export default function ProductCard({product, quick, imageId, eager = false}) {
  const url = '/product/' + product.id
  const example = exampleFor(product)
  const preview = imageId || coverFor(product)
  const {width, height} = images[preview].card
  const specs = highlights(product)
  return <article className="pc-card">
    <div className="pc-media">
      <Link to={url} tabIndex={-1} aria-hidden="true" className={width / height < 0.93 || width / height > 1.5 ? 'pc-fit' : ''}>
        <ProductImage product={product} imageId={preview} alt="" eager={eager}
          sizes="(max-width: 650px) 45vw, (max-width: 1023px) 30vw, (max-width: 1550px) 22vw, 340px"/>
      </Link>
      {example && <small>Range example</small>}
      {quick && <button aria-label={'Quick view ' + product.name} title="Quick view" onClick={() => quick(product)}>
        <Eye size={19} aria-hidden="true"/>
      </button>}
    </div>
    <div className="pc-info">
      <h3><Link to={url}>{product.name}</Link></h3>
      <p>{specs.length ? specs.map(([key, value]) =>
        <span key={key} title={key}>{value}{key === 'Pixel Pitch' && !/^P/i.test(value) ? ' pitch' : ''}</span>
      ) : 'Ask for specifications'}</p>
      <Price product={product}/>
    </div>
    <div className="pc-actions">
      <Link to={url} aria-label={'View Details for ' + product.name}>View Details</Link>
      <Link to={quoteFor(product)} aria-label={'Get Best Quote for ' + product.name}>Get Best Quote</Link>
    </div>
  </article>
}
