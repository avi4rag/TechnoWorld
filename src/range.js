import {categories, byId, images} from './catalogData'
import covers from './data/covers.json'

export const categoryBySlug = new Map(categories.map(c => [c.slug, c]))
export const productById = byId

export const ranges = [
  ['LED Displays', ['led-video-wall', 'electronic-display-board', 'display-screen', 'digital-standee', 'led-moving-picture-displays', 'indoor-led-display-screen-for-showroom-advertising-video-wall', 'led-signs', 'p10-led-module']],
  ['Signage', ['led-sign-board', 'sign-boards-signages', 'glow-sign-board', 'neon-sign', 'acrylic-glow-sign-board', 'glow-acrylic-sign-board', 'sign-boards', 'display-flange']],
  ['Letters & Name Plates', ['stainless-steel-letter', 'led-acrylic-letter', 'sign-letter', 'aluminium-letter', 'name-plates-boards', 'stainless-steel-nameplate', 'engraved-nameplates']],
  ['Kiosks & Security', ['touch-screen-kiosks', 'kiosk-systems', 'interactive-kiosks', 'biometric-access-control-system', 'cctv-surveillance-system', 'advanced-cctv-surveillance-system', 'cctv-smps', 'dome-camera', 'high-definition-dvr', 'video-door-phone-solutions', 'new-items']]
]

const names = {
  'led-sign-board': 'LED Sign Boards', 'led-video-wall': 'LED Video Walls',
  'display-screen': 'Display Screens', 'led-moving-picture-displays': 'LED Moving Picture Displays',
  'stainless-steel-letter': 'Stainless Steel Letters', 'glow-sign-board': 'Glow Sign Boards',
  'digital-standee': 'Digital Standees', 'sign-letter': 'Sign Letters',
  'led-acrylic-letter': 'Acrylic LED Letters', 'neon-sign': 'Neon Signs',
  'electronic-display-board': 'Electronic Display Boards', 'cctv-smps': 'CCTV SMPS',
  'indoor-led-display-screen-for-showroom-advertising-video-wall': 'Showroom LED Video Walls'
}
export const categoryName = slug => names[slug] || categoryBySlug.get(slug).name
export function cover(slug) {
  const id = categoryBySlug.get(slug).productIds[0]
  return images[covers[slug] || productById.get(id).images[0]]
}