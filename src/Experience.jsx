import React, {useState} from 'react';
import {Link, useLocation, useNavigate, useSearchParams} from 'react-router-dom';
import company from './data/company.json';
import community from './data/community.json';
import {phoneUrl, formKey, whatsappUrl, directWhatsApp} from './contactConfig';
import BoardPreview from './BoardPreview';
import './experience.css';

const colors = {Amber:'#ffae42',Red:'#ff6557',Green:'#61efd1',Blue:'#7fc5ff',White:'#eef6ff'};
const steps = [
  ['Enquiry','Share the display size, location, viewing distance and what you want people to see.'],
  ['Design','Discuss the lettering, finish, pixel pitch or artwork that suits the space.'],
  ['Approval','Review dimensions, specifications, the written quotation and any proposed artwork.'],
  ['Fabrication','Confirm the production scope, materials and timing for your particular order.'],
  ['Installation','Agree on site access, mounting, power and who will handle installation.']
];
function Intro({title,children}) {
  return <header className="ex-intro"><nav aria-label="Breadcrumb"><Link to="/">Home</Link><span aria-hidden="true"> / </span>{title}</nav><h1>{title}</h1>{children&&<p>{children}</p>}</header>;
}
function ContactCard(){
  return <aside className="ex-panel ex-address"><h2>New Delhi office</h2><address>{company.address.contactText}</address><a className="ex-link" href={company.mapLinks[0].url} target="_blank" rel="noreferrer">Get directions</a><hr/><small>Sales enquiries</small><p>{company.contactPerson.name}</p><a className="ex-phone" href={phoneUrl}>{company.phone}</a><hr/><small>GST number</small><p className="ex-mono">{company.gstNumber}</p></aside>;
}
function Simulator(){
  const [message,setMessage]=useState('TECHNO WORLD'),[color,setColor]=useState('Amber'),[pitch,setPitch]=useState(4),[direction,setDirection]=useState('left'),[speed,setSpeed]=useState(12),[paused,setPaused]=useState(false);
  const navigate=useNavigate();
  const draft='LED board request\nMessage: '+message+'\nColour: '+color+'\nPixel pitch: P'+pitch+'\nScroll direction: '+direction+'\nScroll speed: '+speed+' pixels/second';
  return <><Intro title="LED board simulator">Try your message at different pixel pitches before requesting a board.</Intro><div className="ex-sim"><section className="ex-screen"><div className="ex-screenhead"><span>DISPLAY PREVIEW</span><span>P{pitch} · {color}</span></div><BoardPreview message={message} color={colors[color]} pitch={pitch} direction={direction} speed={speed} paused={paused}/><div className="ex-screenfoot"><span>Dot-matrix LED</span><button onClick={()=>setPaused(!paused)}>{paused?'Play':'Pause'} preview</button></div></section><form className="ex-panel ex-fields" onSubmit={e=>{e.preventDefault();navigate('/contact?'+new URLSearchParams({board:draft}))}}><h2>Board controls</h2><label>Display message<input value={message} onChange={e=>setMessage(e.target.value)} maxLength="100" required pattern=".*\S.*"/></label><fieldset><legend>LED colour</legend><div className="ex-swatches">{Object.entries(colors).map(([name,hex])=><button type="button" key={name} aria-label={name} title={name} aria-pressed={color===name} style={{'--swatch':hex}} onClick={()=>setColor(name)}><span/></button>)}</div></fieldset><div className="ex-pair"><label>Pixel pitch<select value={pitch} onChange={e=>setPitch(Number(e.target.value))}>{Array.from({length:9},(_,i)=>i+2).map(v=><option key={v} value={v}>P{v}</option>)}</select></label><label>Direction<select value={direction} onChange={e=>setDirection(e.target.value)}><option value="left">Left</option><option value="right">Right</option></select></label></div><label>Scroll speed · {speed} px/s<input type="range" min="2" max="40" value={speed} onChange={e=>setSpeed(e.target.value)}/></label><button className="ex-button">Request this board</button></form></div></>;
}
function Enquiry({basket=[],remove,quote}){
  const [params]=useSearchParams();
  const [status,setStatus]=useState(''),[sending,setSending]=useState(false),[prepared,setPrepared]=useState('');
  const initial=params.get('board')||'';
  const subject=quote?'Your quote basket':'Contact & enquiry';
  async function submit(e){
    e.preventDefault();const form=e.currentTarget;const data=new FormData(form);
    if(data.get('website'))return;
    const name=String(data.get('name')).trim(),contact=String(data.get('contact')).trim(),requirement=String(data.get('requirement')).trim();
    if(!name || !requirement || !(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)||/^\+?[\d() -]{7,22}$/.test(contact)&&contact.replace(/\D/g,'').length>=7)){setStatus('Enter your name, a valid phone number or email address, and your requirement.');return}
    const selection=basket.map(p=>p.name+' ('+(p.sourceProductIds?.[0]||p.id)+')').join('\n');
    const message='Enquiry for Techno World\n\n'+requirement+(selection?'\n\nSelected products\n'+selection:'')+'\n\n'+name+'\n'+contact;
    setPrepared(message);
    if(!formKey){setStatus('Your enquiry is ready to share.');return}
    setSending(true);setStatus('Sending enquiry…');
    try{
      const res=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({access_key:formKey,name,contact,message,subject:'Techno World product enquiry',...(contact.includes('@')?{email:contact}:{})}),signal:AbortSignal.timeout(20000)});
      const result=await res.json();if(!res.ok||!result.success)throw Error();
      setStatus('Your enquiry has been sent.');setPrepared('');
    }catch{setStatus('The enquiry could not be sent. You can share the prepared message below.')}
    finally{setSending(false)}
  }
  return <><Intro title={subject}>{quote?'Review your selection and request one quotation.':'Tell us about the display or signage you have in mind.'}</Intro><div className="ex-columns"><div>{(quote||basket.length>0)&&<section className="ex-panel ex-basket"><h2>Selected products <small>({basket.length})</small></h2>{basket.length?basket.map(p=><div className="ex-row" key={p.id}><div><small>{p.category}</small><p>{p.name}</p></div><button aria-label={'Remove '+p.name} onClick={()=>remove(p.id)}>Remove</button></div>):<p>Your basket is empty.</p>}<Link className="ex-link" to="/products">Browse products</Link></section>}<form className="ex-panel ex-fields" id="enquiry" onSubmit={submit} onChange={()=>{setPrepared('');setStatus('')}}><h2>Project enquiry</h2><div className="ex-pair"><label>Your name<input name="name" autoComplete="name" required maxLength="100"/></label><label>Phone or email<input name="contact" required maxLength="160" autoComplete="off"/></label></div><label>Your requirement<textarea name="requirement" rows={initial?7:4} defaultValue={initial} required maxLength="2500" placeholder="Include the size, location and quantity if known."/></label><input type="text" name="website" hidden tabIndex="-1" autoComplete="off"/><p className="ex-small">Your contact details will be included in the enquiry. <Link className="ex-link" to="/privacy">Privacy information</Link></p><button className="ex-button" disabled={sending}>{sending?'Sending…':formKey?'Send enquiry':'Prepare enquiry'}</button><div role="status" aria-live="polite">{status}</div>{prepared&&<div className="ex-delivery"><textarea aria-label="Prepared enquiry" rows="6" readOnly value={prepared}/><a className="ex-button" href={whatsappUrl(prepared)} target="_blank" rel="noreferrer">{directWhatsApp?'Send via WhatsApp':'Share via WhatsApp'}</a>{!directWhatsApp&&<p className="ex-small">Choose your recipient in WhatsApp. Call the office for its current WhatsApp contact.</p>}</div>}</form></div><ContactCard/></div></>;
}
function About(){
  const facts=[['Nature of business',company.businessType],['Legal status',company.legalStatus],['Employees',company.employeeRange],['GST registration',company.gstRegistrationDate],['GST number',company.gstNumber],['Annual turnover',company.turnover]];
  return <><Intro title="About Techno World">LED displays, video walls and signage from New Delhi.</Intro><div className="ex-columns"><section className="ex-panel"><h2>Company details</h2><dl className="ex-facts">{facts.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><Link className="ex-link" to="/products">Explore the catalogue</Link></section><ContactCard/></div>{community.projects.length>0&&<section className="ex-panel"><h2>Projects</h2>{community.projects.map(p=><p key={p.title}>{p.title} · {p.description}</p>)}</section>}{community.team.length>0&&<section className="ex-panel"><h2>Team</h2>{community.team.map(p=><p key={p.name}>{p.name} · {p.role}</p>)}</section>}</>;
}
function Reviews(){
  const rating=company.structuredData.aggregateRating;
  return <><Intro title="Customer reviews">Ratings from the Techno World IndiaMART listing.</Intro><section className="ex-rating ex-panel"><div><span className="ex-score">{rating.ratingValue}</span><span> / 5</span><p>{rating.ratingCount} ratings · {community.source}</p><small>Recorded {community.snapshot}</small></div><div>{[5,4,3,2,1].map(stars=><div className="ex-ratingline" key={stars}><span>{stars} star</span><meter min="0" max={Number(rating.ratingCount)} value={community.ratingsByStar[stars-1]} aria-label={stars+' star reviews'}/><b>{community.ratingsByStar[stars-1]}</b></div>)}</div></section>{community.testimonials.map(r=><blockquote key={r.name} className="ex-panel"><p>{r.quote}</p><cite>{r.name}</cite></blockquote>)}</>;
}
function Process(){return <><Intro title="How we work">Use these steps to plan a display or signage enquiry.</Intro><ol className="ex-process">{steps.map(([title,body],i)=><li key={title}><span>{String(i+1).padStart(2,'0')}</span><h2>{title}</h2><p>{body}</p></li>)}</ol><Link to="/contact" className="ex-button">Start an enquiry</Link></>}
function Legal({privacy}){return <><Intro title={privacy?'Privacy':'Terms'}>Draft for client review</Intro><article className="ex-panel ex-copy">{privacy?<><h2>Enquiry details</h2><p>The enquiry contains the name, contact details, product selection and requirement you provide. Choosing email delivery sends these details through Web3Forms when the service is enabled. Choosing WhatsApp opens the message in WhatsApp for you to review and send.</p><h2>On this device</h2><p>The site uses browser storage for your theme and quote basket. You can remove products from the basket or clear site data in your browser. Opening a map, a video or WhatsApp takes you to a third-party service with its own privacy practices.</p><h2>Contact</h2><p>For privacy questions, call <a href={phoneUrl}>{company.phone}</a>.</p></>:<><h2>Catalogue and quotations</h2><p>Confirm the product specification, price unit, quantity, finish, taxes and delivery details in a written quotation before ordering. An enquiry records your interest in a product.</p><h2>Display previews</h2><p>The simulator illustrates text, colour, pitch and motion on your screen. Confirm the final appearance, dimensions and suitability for the installation site with the sales contact.</p><h2>Order arrangements</h2><p>Agree on approval, payment, fabrication, installation and any warranty terms for your individual order.</p></>}</article></>}
export default function Experience({basket,remove}){
  const {pathname,search}=useLocation();const path=pathname.replace(/\/$/,'');
  let page;
  if(path==='/simulator')page=<Simulator/>;
  else if(path==='/quote'||path==='/contact')page=<Enquiry key={path+search} basket={basket} remove={remove} quote={path==='/quote'}/>;
  else if(path==='/about')page=<About/>;
  else if(path==='/testimonials')page=<Reviews/>;
  else if(path==='/how-we-work')page=<Process/>;
  else page=<Legal privacy={path==='/privacy'}/>;
  return <div className="ex-page">{page}</div>;
}
