import products from './data/products.json' with {type:'json'};
import categories from './data/categories.json' with {type:'json'};
import company from './data/company.json' with {type:'json'};
import images from './data/image-map.json' with {type:'json'};
import covers from './data/covers.json' with {type:'json'};
import pricing from './data/pricing.json' with {type:'json'};

const origin = 'https://www.technoworldpro.com';
const pages = {
  '/': ['LED Displays & Signage', 'Explore LED display boards, video walls, sign letters and name plates from Techno World in New Delhi. Compare specifications and prepare an enquiry.'],
  '/categories': ['Product Categories', 'Find LED displays, signs, name plates, kiosks and security equipment by category in the Techno World catalogue.'],
  '/products': ['Product Catalogue', 'Browse the Techno World catalogue by product category, compare specifications, and add products to your quote enquiry.'],
  '/simulator': ['LED Board Simulator', 'Preview your message on an LED matrix. Choose text, colour, pitch, direction and speed and include your settings in an enquiry.'],
  '/quote': ['Your Quote Basket', 'Review saved products and prepare one enquiry for Techno World.'],
  '/contact': ['Contact & Enquiry', 'Find the Techno World phone number and New Delhi address, or prepare a product enquiry.'],
  '/about': ['Company Profile', 'View the registered business details and contact information for Techno World, New Delhi.'],
  '/testimonials': ['Customer Feedback', 'View customer feedback information for Techno World.'],
  '/how-we-work': ['How We Work', 'Explore enquiry, design, approval, fabrication and installation considerations for a signage order.'],
  '/privacy': ['Privacy Notice', 'Review the draft privacy notice for the Techno World catalogue and enquiry website.'],
  '/terms': ['Terms of Use', 'Review the draft terms for browsing products, checking prices and making enquiries.'],
  '/videos': ['Product Videos', 'Watch product demonstrations from the Techno World signage and display catalogue.'],
  '/404': ['Page Not Found', 'This address could not be found. Browse the Techno World product catalogue.'],
};
const productRoutes = new Map(products.map(p => ['/product/'+p.id,p]));
const categoryRoutes = new Map(categories.map(c => ['/category/'+c.slug,c]));
const absolute = path => new URL(path,origin).href;
export const routes = [...Object.keys(pages),...categoryRoutes.keys(),...productRoutes.keys()];
export function getSeo(pathname){
  const path=pathname.replace(/\/$/,'') || '/';
  const product = productRoutes.get(path), category = categoryRoutes.get(path);
  const url=absolute(path);
  const [name,description]=product ? [product.name, product.name+' from Techno World in New Delhi. View '+product.category.toLowerCase()+' specifications, gallery and enquiry options.'] :
    category ? [category.name, 'Browse '+category.name+' from Techno World in New Delhi. Compare product specifications, images and enquiry options.'] : pages[path] || pages['/404'];
  const title=name+' | Techno World'+(product?' · '+product.id.split('-').filter(x=>/^\d{8,}$/.test(x)).join(''):'');
  const photo=path==='/' ? '/media/ember.webp' :
    category ? images[covers[category.slug]]?.full.url :
    product && product.images[0] !== 'd32fb6cc9986788d' && images[product.images?.[0]]?.full?.url;
  const ogImage=photo ? absolute(photo) : null;
  const crumbs=[['Home','/']];
  const graph=[];
  if(product || category) crumbs.push(['Products','/products']);
  if(product){
    const parent=categories.find(c=>c.name===product.category);
    if(parent) crumbs.push([parent.name,'/category/'+parent.slug]);
    const schema={'@type':'Product',name,sku:product.id,description,category:product.category,url};
    if (ogImage) schema.image = product.images.map(id => absolute(images[id].full.url));
    schema.additionalProperty = Object.entries(product.specs).map(([name, value]) => ({
      '@type':'PropertyValue', name, value
    }));
    if((pricing.overrides?.[product.id] || pricing.mode)==='exact' && Number.isFinite(product.price)){
      schema.offers={'@type':'Offer',url,price:product.price,priceCurrency:'INR',priceSpecification:{'@type':'UnitPriceSpecification',priceCurrency:'INR',price:product.price,unitText:product.priceUnit}};
    }
    graph.push(schema);
  }
  if(path!=='/') crumbs.push([name,path]);
  graph.push({'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,link],i)=>({'@type':'ListItem',position:i+1,name,item:absolute(link)}))});
  if(['/','/about','/contact'].includes(path)){
    graph.push({
      '@type':'LocalBusiness', '@id':absolute('/#business'), name:company.name,
      url:origin, telephone:company.structuredPhone, email:company.email,
      address:{ ...company.address.structuredData, addressLocality:'New Delhi', addressRegion:'Delhi' },
      geo:company.mapCoordinates, hasMap:company.mapLinks[0].url, taxID:company.gstNumber
    });
  }
  const robots=(!product && !category && (!pages[path] || ['/404','/quote'].includes(path)))?'noindex,follow':'index,follow';
  return {title:title.replace(/ · $/,''),description,url,robots,image:ogImage,graph:{'@context':'https://schema.org','@graph':graph}};
}
export function applySeo(path){
  const seo=getSeo(path);
  document.title=seo.title;
  function set(selector,tag,attributes){
    const el=document.head.querySelector(selector) || document.createElement(tag);
    Object.entries(attributes).forEach(([key,value])=>el.setAttribute(key,value));
    if(!el.isConnected)document.head.append(el);
    return el;
  }
  for(const [name,content] of Object.entries({description:seo.description,robots:seo.robots})) set('meta[name="'+name+'"]','meta',{name,content});
  set('link[rel="canonical"]','link',{rel:'canonical',href:seo.url});
  for(const [property,content] of Object.entries({'og:title':seo.title,'og:description':seo.description,'og:url':seo.url,'og:type':'website'})) set('meta[property="'+property+'"]','meta',{property,content});
  if(seo.image)set('meta[property="og:image"]','meta',{property:'og:image',content:seo.image});
  else document.head.querySelector('meta[property="og:image"]')?.remove();
  set('#page-schema','script',{id:'page-schema',type:'application/ld+json'}).textContent=JSON.stringify(seo.graph);
}