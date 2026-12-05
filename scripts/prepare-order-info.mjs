/**
 * Rebuild order details from the original captured product sections.
 * Run from the project root after scripts/prepare-catalog.py.
 * Repeated source anchors are resolved by listing order, never by slug alone.
 */
import assert from 'node:assert/strict'
import {readFileSync, writeFileSync} from 'node:fs'
import products from '../src/data/products.json' with {type:'json'}

const details = {}
for (const source of new Set(products.map(product => product.sourcePage))) {
  const html = readFileSync('analysis/raw/' + new URL(source).pathname.slice(1), 'utf8')
  const entries = products.filter(product => product.sourcePage === source)
  const sections = [...html.matchAll(/<a id\s*=\s*"([^"]+)"><\/a><section class="pdp_img_txt[^>]*>([\s\S]*?)<\/section>/g)]
  assert.deepEqual(sections.map(s => '#' + s[1]), entries.map(p => p.anchor), source)
  const pageBrochures = new Set(html.match(/https:\/\/pdf\.indiamart\.com\/impdf\/[^'"\s]+?\.pdf/g) || [])
  const pageMins = html.match(/Minimum order quantity:/gi)?.length || 0
  let matched = 0
  for (const [index, entry] of entries.entries()) {
    const section = sections[index][2]
    const minimum = section.match(/Minimum order quantity: <\/span><span>([^<]+)</i)?.[1]
    const brochure = [...pageBrochures].find(url =>
      entry.sourceProductIds.includes(new URL(url).pathname.split('/')[2])
    )
    if (brochure) pageBrochures.delete(brochure)
    if (minimum) matched++
    if (minimum || brochure) details[entry.id] = {minimum, brochure}
  }
  assert.equal(matched, pageMins, 'Unmatched order quantity on ' + source)
  assert.equal(pageBrochures.size, 0, 'Unmatched brochure on ' + source)
}
const rows = Object.values(details)
writeFileSync('src/data/order-info.json',JSON.stringify(details, null, 2) + '\n')
console.log(rows.filter(r=>r.minimum).length, 'minimum quantities,', rows.filter(r=>r.brochure).length, 'brochures')
