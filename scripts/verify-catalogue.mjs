/**
 * Run `node scripts/verify-catalogue.mjs` after `npm run build`.
 * Checks static HTML and local files only. No live submissions or external fetches.
 */
import assert from 'node:assert/strict'
import {existsSync, readFileSync, statSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {routes} from '../src/seo.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = path => readFileSync(root + path, 'utf8').replace(/^\uFEFF/, '')
const data = name => JSON.parse(read('src/data/' + name + '.json'))
const products = data('products')
const categories = data('categories')
const company = data('company')
const pricing = data('pricing')
const videos = data('videos')
const orders = data('order-info')
const images = data('image-map')
const byId = new Map(products.map(p => [p.id, p]))
const origin = 'https://www.technoworldpro.com'
const placeholder = 'd32fb6cc9986788d'
const site = new Map()
const assets = new Set()
const rupees = new Intl.NumberFormat('en-IN', {style:'currency', currency:'INR', minimumFractionDigits:0, maximumFractionDigits:2})

// Guard against losing records from the December 2026 import, including same-name variants.
assert.equal(byId.size, 259)
assert.equal(new Set(products.flatMap(p => p.sourceProductIds)).size, 259)
assert.equal(new Set(categories.map(c => c.slug)).size, 34)
assert.equal(new Set(products.flatMap(p => p.images)).size, 942)
assert.equal(new Set(videos.map(v => v.id)).size, 6)
assert.equal(Object.values(orders).filter(o => o.brochure).length, 88)
assert.equal(Object.values(orders).filter(o => o.minimum).length, 113)
assert.equal(new Set(routes).size, routes.length)
assert.deepEqual(new Set(categories.flatMap(c => c.productIds)), new Set(byId.keys()))
for (const id of Object.keys(orders)) assert(byId.has(id), 'Orphan order information ' + id)

// The capture is omitted from some checkouts. When present, compare with the original
// records independently of the application's generated JSON and rendered pages.
const captured = existsSync(root + 'analysis/data/products.json')
if (captured) {
  const original = JSON.parse(read('analysis/data/products.json'))
  assert.equal(products.length, original.length)
  for (const record of original) {
    const product = byId.get(record.id)
    assert(product, 'Dropped product ' + record.id)
    for (const key of ['name','sourceProductIds','category','price','priceUnit','specs']) {
      assert.deepEqual(product[key], record[key], record.id + ' source ' + key)
    }
    assert.deepEqual(product.description, record.occurrences[0].descriptions, record.id + ' source text')
    assert.deepEqual(product.images, record.images.filter(i => i.localPath).map(i => i.imageId), record.id + ' source images')
  }
}

// React SSR escapes tag contents and quotes attributes. Remove hydration comments
// before comparing the visible text, including Indian currency and punctuation.
const entities = {amp:'&', lt:'<', gt:'>', quot:'"', '#x27':"'", '#39':"'", nbsp:' '}
const decode = raw => raw.replace(/&(amp|lt|gt|quot|#x27|#39|nbsp);/gi, (_, key) => entities[key.toLowerCase()])
const clean = raw => String(raw).replace(/\s+/g, ' ').trim()
const text = raw => clean(decode(raw.replace(/<[^>]+>/g, '')))
const links = html => [...html.matchAll(/<a\b[^>]*?\bhref="([^"]*)"/gi)].map(m => decode(m[1]))
function checkAsset(href, page) {
  const url = new URL(href, origin + page)
  if (url.origin !== origin) return
  const path = decodeURIComponent(url.pathname)
  if (assets.has(path)) return
  const file = statSync(root + 'dist' + path, {throwIfNoEntry:false})
  assert(file?.isFile() && file.size, page + ' missing asset ' + path)
  assets.add(path)
}

for (const [id, image] of Object.entries(images)) {
  for (const variant of ['card','full']) {
    const file = image[variant]
    assert(file?.url && file.width > 0 && file.height > 0, 'Invalid image metadata ' + id)
    checkAsset(file.url, '/')
  }
}

// The homepage curation can change without touching the source catalogue.
const selection = data('showroom')
const covers = data('covers')
for (const section of ['materials','featured','gallery']) {
  for (const item of selection[section]) {
    assert(byId.get(item.productId)?.images.includes(item.imageId), section+' invalid image '+item.imageId)
  }
}
for (const category of categories) {
  const id = covers[category.slug]
  assert(category.productIds.some(key => byId.get(key).images.includes(id)), 'Invalid cover for '+category.slug)
}
const sitemap = new Set([...read('dist/sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => decode(m[1])))
for (const path of routes) {
  const base = 'dist' + (path === '/' ? '' : path)
  const html = read(base + '/index.html')
  if (path !== '/') assert(read(base + '.html') === html, 'Different HTML alias for ' + path)
  const canonical = origin + path
  assert(html.match(/<title>([^<]+)<\/title>/)?.[1]?.trim(), path + ' missing title')
  assert(html.includes('<link rel="canonical" href="' + canonical + '"'), path + ' canonical')
  assert.match(html, /<meta name="description" content="[^"]+"/, path + ' description')
  assert.equal(sitemap.has(canonical), !html.includes('name="robots" content="noindex'), path + ' sitemap')
  const raw = html.match(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]+?)<\/script>/)?.[1]
  assert(raw, path + ' missing JSON-LD')
  const schema = JSON.parse(raw)
  assert.equal(schema['@context'], 'https://schema.org', path)
  const graph = schema['@graph']
  const crumbs = graph.find(x => x['@type'] === 'BreadcrumbList')?.itemListElement
  assert.equal(crumbs?.at(-1)?.item, canonical, path + ' breadcrumb')
  for (const crumb of crumbs) assert(routes.includes(new URL(crumb.item).pathname), path + ' missing breadcrumb destination')
  if (['/','/about','/contact'].includes(path)) {
    const business = graph.find(x => x['@type'] === 'LocalBusiness')
    assert.equal(business?.taxID, company.gstNumber, path + ' GST')
    assert.equal(business?.telephone, company.structuredPhone, path + ' phone')
    assert.equal(business?.email, company.email, path + ' email')
  }
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1]
  assert(main && /<h1\b/.test(main), path + ' missing prerendered heading')
  if (path === '/products' || path.startsWith('/category/')) {
    const levels = [...main.matchAll(/<h([1-6])\b/g)].map(match => Number(match[1]))
    assert.deepEqual(levels.slice(0, 3), [1, 2, 3], path + ' page, results and product headings')
    const photos = [...main.matchAll(/<img\b[^>]*>/gi)].map(match => match[0])
    assert.match(photos[0], /\bfetchpriority="high"/i, path + ' leading product image priority')
    assert.match(photos[0], /\bloading="eager"/i, path + ' leading product image loading')
    assert(photos.slice(1).every(tag => /\bloading="lazy"/i.test(tag)), path + ' deferred product images')
  }
  for (const [,url] of html.matchAll(/<(?:script|link|img|source)\b[^>]*?\b(?:src|href)="([^"]+)"/gi)) {
    if (url !== canonical) checkAsset(decode(url), path)
  }
  for (const [,set] of html.matchAll(/\b(?:image)?srcset="([^"]+)"/gi)) {
    for (const candidate of set.split(',')) checkAsset(decode(candidate.trim().split(/\s+/)[0]), path)
  }
  const ogImage = html.match(/property="og:image" content="([^"]+)"/)?.[1]
  if (ogImage) checkAsset(ogImage, path)
  site.set(path, {main, graph, links:links(html), ids:new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]))})
}

let internal = 0
for (const [path, page] of site) {
  for (const href of page.links) {
    assert(href && href !== '#', path + ' empty link')
    const url = new URL(href, origin + path)
    if (url.origin !== origin) continue
    const destination = site.get(url.pathname.replace(/\/$/, '') || '/')
    assert(destination, path + ' broken link ' + href)
    if (url.hash) assert(destination.ids.has(decodeURIComponent(url.hash.slice(1))), path + ' broken anchor ' + href)
    if (url.searchParams.has('product')) assert(byId.has(url.searchParams.get('product')), path + ' unknown quote product ' + href)
    internal++
  }
}
for (const category of categories) {
  const path = '/category/' + category.slug
  assert(site.get('/categories').links.includes(path), path + ' missing from directory')
  const {main} = site.get(path)
  const count = text(main.match(/<div class="cat-result">\s*<h2\b[^>]*>([\s\S]*?)<\/h2>/)?.[1] || '')
  assert.equal(parseInt(count, 10), category.productIds.length, path + ' product count')
  const displayed = new Set(links(main).filter(l => l.startsWith('/product/')).map(l => l.slice(9)))
  assert(displayed.size, path + ' empty category')
  for (const id of displayed) assert(category.productIds.includes(id), path + ' stray product ' + id)
}

let specs = 0
let offers = 0
for (const p of products) {
  const path = '/product/' + p.id
  const {main, graph} = site.get(path)
  const product = graph.find(x => x['@type'] === 'Product')
  assert.equal(product?.sku, p.id, path + ' SKU')
  assert.equal(product.name, p.name, path + ' name')
  assert.equal(product.url, origin + path, path + ' product URL')
  assert.equal(text(main.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]), clean(p.name), path + ' heading')
  const mode = pricing.overrides[p.id] || pricing.mode
  const priced = mode !== 'request' && p.price != null
  const price = priced ? (mode === 'starting' ? 'Starting from ' : '') + rupees.format(p.price) + (p.priceUnit ? ' / ' + p.priceUnit : '') : 'Request Price'
  const visible = main.match(/<span class="pc-price">([\s\S]*?)<\/span>/)?.[1]
  assert.equal(text(visible || ''), clean(price), path + ' displayed price and unit')
  if (priced && mode === 'exact') {
    assert.equal(product.offers?.price, p.price, path + ' offer price')
    assert.equal(product.offers.priceCurrency, 'INR', path + ' currency')
    assert.equal(product.offers.priceSpecification.unitText, p.priceUnit, path + ' unit')
    offers++
  } else assert(!product.offers, path + ' unsupported offer')
  const rows = [...main.matchAll(/<th\b[^>]*>(.*?)<\/th>\s*<td\b[^>]*>(.*?)<\/td>/gs)].map(m => [text(m[1]),text(m[2])])
  assert.deepEqual(rows, Object.entries(p.specs).map(([k,v]) => [clean(k), clean(v)]), path + ' specifications')
  specs += rows.length
  assert.deepEqual(product.additionalProperty, Object.entries(p.specs).map(([name,value]) => ({
    '@type':'PropertyValue', name, value
  })), path + ' structured specifications')
  if (p.images.includes(placeholder)) assert(!product.image, path + ' example appears as an actual photo')
  else assert.deepEqual(product.image, p.images.map(id => origin + images[id].full.url), path + ' structured images')
  const anchors = links(main)
  assert(anchors.includes('/contact?product=' + encodeURIComponent(p.id)), path + ' quote link')
  assert(anchors.includes('tel:' + company.structuredPhone.replace(/[^+\d]/g,'')), path + ' call link')
  for (const id of p.images) {
    assert(images[id], path + ' unknown image ' + id)
    if (id === placeholder) assert(main.includes('Range example'), path + ' unlabelled substitute')
    else assert(main.includes(images[id].card.url) || main.includes(images[id].full.url), path + ' missing gallery image ' + id)
  }
  const {minimum, brochure} = orders[p.id] || {}
  if (minimum) assert(text(main).includes('Minimum order ' + clean(minimum)), path + ' minimum quantity')
  if (brochure) {
    const url = new URL(brochure)
    assert.equal(url.origin, 'https://pdf.indiamart.com', path + ' PDF origin')
    assert(url.pathname.endsWith('.pdf') && p.sourceProductIds.includes(url.pathname.split('/')[2]), path + ' PDF source ID')
  }
  assert.deepEqual(anchors.filter(a => a.startsWith('https://pdf.indiamart.com/')), brochure ? [brochure] : [], path + ' brochure mapping')
}
for (const video of videos) {
  assert(byId.get(video.productId)?.videoIds.includes(video.id), video.id + ' product mapping')
  for (const path of ['/videos', '/product/' + video.productId]) {
    assert(site.get(path).links.includes(video.originalUrl), path + ' missing video ' + video.id)
  }
}
console.log('PASS', site.size, 'routes,', internal, 'internal links,', assets.size, 'local assets')
console.log(products.length, 'products,', categories.length, 'categories,', specs, 'specifications,', offers, 'exact INR offers')
console.log('88 brochure mappings, 113 minimum quantities, 6 videos. Source comparison:', captured ? 'passed' : 'skipped (analysis capture unavailable)')
