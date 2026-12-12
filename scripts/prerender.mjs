import {build} from 'esbuild'
import fs from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
const file=path.resolve('node_modules/.cache/techno-world-render.mjs')
await fs.mkdir(path.dirname(file),{recursive:true})
await build({entryPoints:['scripts/static-page.jsx'],bundle:true,outfile:file,platform:'node',format:'esm',jsx:'automatic',packages:'external',define:{'import.meta.env':'{}'},plugins:[{name:'static-inputs',setup(b){
 b.onResolve({filter:/\.css$/},()=>({path:'empty.css',namespace:'styles'}))
 b.onLoad({filter:/.*/,namespace:'styles'},()=>({contents:'',loader:'js'}))
}}]})
export const {renderPage}=await import(pathToFileURL(file))