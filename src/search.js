import {categoryBySlug, categoryName} from './range'

// Make common variants such as “signboard”, “sign boards” and “P 6” searchable
// without changing names in the catalogue or joining separate listings.
function normalize(text) {
  return text.toLowerCase()
    .replace(/[-_/&]+/g, ' ')
    .replace(/\bsignboards?\b/g, 'sign board')
    .replace(/\bnameplates?\b/g, 'name plate')
    .replace(/\bp\s+(?=\d)/g, 'p')
    .replace(/\b(boards|screens|signs|plates|letters|walls|displays|kiosks|standees)\b/g, word => word.slice(0,-1))
    .replace(/\s+/g, ' ').trim()
}

const groupTerms = new Map()
const productRanges = new Map()
const records = new Map()
for (const category of categoryBySlug.values()) {
  const range = normalize(category.name+' '+categoryName(category.slug))
  groupTerms.set(category, range)
  for (const id of category.productIds) productRanges.set(id, range)
}

// Build the searchable text only for products in a non-empty query's scope.
function termsFor(product) {
  if (!records.has(product.id)) {
    const range = productRanges.get(product.id) || ''
    const name = normalize(product.name)
    const specs = normalize(Object.values(product.specs).join(' '))
    records.set(product.id, {name, range, text:[name, range, specs].join(' ')})
  }
  return records.get(product.id)
}

export function searchCategories(query) {
  const words = normalize(query).split(' ')
  return [...categoryBySlug.values()].filter(group => words.every(w => groupTerms.get(group).includes(w)))
}

export function searchProducts(scope, query) {
  const phrase = normalize(query)
  if (!phrase) return [...scope]
  const words = phrase.split(' ')
  const matches = []
  for (const product of scope) {
    const {name, range, text} = termsFor(product)
    if (!words.every(w => text.includes(w))) continue
    const rank = name === phrase ? 4 : name.includes(phrase) ? 3 :
      words.every(w => name.includes(w)) ? 2 : range.includes(phrase) ? 1 : 0
    matches.push({product, rank})
  }
  return matches.sort((a,b) => b.rank - a.rank).map(hit => hit.product)
}
