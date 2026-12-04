import products from './data/products.json'
import categories from './data/categories.json'
import images from './data/image-map.json'
import videos from './data/videos.json'
import pricing from './data/pricing.json'
export { products, categories, images, videos }
export const imageFor = (product, size='card') => images[product?.images?.[0]]?.[size]?.url
const rupees = new Intl.NumberFormat('en-IN', {style:'currency',currency:'INR',minimumFractionDigits:0,maximumFractionDigits:2})
export function priceFor(product) {
  const mode = pricing.overrides[product.id] || pricing.mode
  if (mode === 'request' || product.price == null) return 'Price on request'
  return (mode === 'starting' ? 'Starting from ' : '') + rupees.format(product.price) + (product.priceUnit ? ' / ' + product.priceUnit : '')
}
