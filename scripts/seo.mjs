import fs from 'node:fs';
import path from 'node:path';
import {routes,getSeo} from '../src/seo.js';
const out='dist';
const base=fs.readFileSync(path.join(out,'index.html'),'utf8').replace(/<title>.*?<\/title>|<meta\s+(?:name="(?:description|robots)"|property="og:[^"]+")[^>]*>|<link\s+rel="canonical"[^>]*>/gis,'');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const sitemap=[];
for(const route of routes){
  const seo=getSeo(route);
  const tags=[
    '<title>'+esc(seo.title)+'</title>',
    '<meta name="description" content="'+esc(seo.description)+'">',
    '<meta name="robots" content="'+seo.robots+'">',
    '<link rel="canonical" href="'+esc(seo.url)+'">',
    ...Object.entries({'og:title':seo.title,'og:description':seo.description,'og:url':seo.url,'og:type':'website','og:image':seo.image}).filter(([,v])=>v).map(([key,val])=>'<meta property="'+key+'" content="'+esc(val)+'">'),
    '<script id="page-schema" type="application/ld+json">'+JSON.stringify(seo.graph).replaceAll('<','\\u003c')+'</script>'
  ].join('\n');
  const directory=path.join(out,route);
  fs.mkdirSync(directory,{recursive:true});
  const html=base.replace('</head>',tags+'\n</head>');
  fs.writeFileSync(path.join(directory,'index.html'),html);
  if(route==='/404')fs.writeFileSync(path.join(out,'404.html'),html);
  if(seo.robots.startsWith('index,'))sitemap.push('<url><loc>'+esc(seo.url)+'</loc></url>');
}
fs.writeFileSync(path.join(out,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+sitemap.join('\n')+'</urlset>');
fs.writeFileSync(path.join(out,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: https://www.technoworldpro.com/sitemap.xml\n');
console.log('Emitted '+routes.length+' static route documents.');
