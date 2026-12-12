import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({plugins:[react()],build:{rollupOptions:{output:{manualChunks(id){
  if(id.endsWith('/data/products.json'))return 'product-data'
  if(id.endsWith('/data/image-map.json'))return 'image-data'
}}}}})