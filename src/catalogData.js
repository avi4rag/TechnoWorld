import products from './data/products.json'
import categories from './data/categories.json'
import images from './data/image-map.json'
import videos from './data/videos.json'
import pricing from './data/pricing.json'
import specReview from './data/spec-review.json'
export { products, categories, images, videos }
export const byId = new Map(products.map(p => [p.id, p]))
export const categoryFor = product => categories.find(c => c.productIds.includes(product.id))
export const quoteFor = product => '/contact?product=' + encodeURIComponent(product.id)

// These two source listings only supply a "Request Seller for Photos" icon.
// Use a labelled range example, keeping it distinct from the product itself.
const exampleIds = {
  'moment-sign-board': 'premium-business-signage',
  'direction-sign-board-2859816327555': 'direction-sign-board',
}
export const exampleFor = product => byId.get(exampleIds[product?.id])

// Prefer a complete unit over a flyer or a component in the first image.
// Every product photograph is retained in the gallery.
const covers = {
  'moving-message-display-board': 2,
  'school-bus-led-display': 1,
  'globe-led-display': 2,
  'anamorphic-led-display': 1,
  'rgb-outdoor-scrolling-led-display-panel': 1,
  'bus-led-display': 5,
  'advertising-led-display-screen': 1,
  'outdoor-led-display-2859243507030': 1,
  'led-ticker-display': 2,
  '65-inch-adverting-display': 2,
  'p2-indoor-led-screen': 1,
  'reception-led-display': 3,
  'flexible-led-display': 3,
  'acrylic-office-sign-board': 1,
  'acp-sign-board': 2,
  'store-front-signs': 1,
  'p6-outdoor-active-led-video-wall': 1,
  'active-led-wall-indoor': 1,
  'big-screen-video-wall': 1,
  'p6-outdoor-active-led-video-wall-2859078697955': 3,
  '2-mm-indoor-led-video-wall': 1,
  'control-room-led-wall': 3,
  'indoor-advertising-led-display-screen': 2,
  'led-sign-board': 2,
  'custom-ss-golden-with-light-glow': 2,
}
export function coverFor(product) {
  const source = exampleFor(product) || product
  return source?.images[covers[source.id] ?? 0] || source?.images[0]
}
export const imageFor = (product, size='card') => images[coverFor(product)]?.[size]?.url
const rupees = new Intl.NumberFormat('en-IN', {style:'currency',currency:'INR',minimumFractionDigits:0,maximumFractionDigits:2})
export function priceFor(product) {
  const mode = pricing.overrides[product.id] || pricing.mode
  if (mode === 'request' || product.price == null) return 'Request Price'
  return (mode === 'starting' ? 'Starting from ' : '') + rupees.format(product.price) + (product.priceUnit ? ' / ' + product.priceUnit : '')
}

const priorities = [
  'Pixel Pitch', 'Environmental Usage', 'Usage', 'Screen Size', 'Material Grade',
  'Letter Material', 'Lighting Type', 'Illumination', 'Material', 'Finish', 'Acrylic Type',
  'Board Material', 'Display Type', 'Display Color', 'Display Size', 'Usage Area',
]
export function highlights(product, limit = 2) {
  const keys = [...new Set([...priorities, ...Object.keys(product.specs)])]
  const skip = specReview[product.id]?.fields || []
  const facts = []
  for (const key of keys) {
    const value = product.specs[key]
    if (key === 'Availability' || !value || value.length > 26 || skip.includes(key)) continue
    if (facts.some(([, other]) => other === value)) continue
    facts.push([key, value])
    if (facts.length === limit) break
  }
  return facts
}
