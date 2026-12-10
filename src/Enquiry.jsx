import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Copy, Download, Mail, MessageCircle, Phone, Trash2 } from 'lucide-react';
import { byId, categories, exampleFor, imageFor, priceFor, products } from './catalogData';
import { directWhatsApp, formKey, phoneUrl, salesEmail, whatsappUrl } from './contactConfig';

const names = new Set();
const repeatedNames = new Set();
for (const product of products) {
  if (names.has(product.name)) repeatedNames.add(product.name);
  names.add(product.name);
}

function productLabel(product) {
  const suffix = repeatedNames.has(product.name) ? ' · ' + product.sourceProductIds[0] : '';
  return product.name + suffix;
}

function ProductSelect({ onSelect, excluded, quote }) {
  const options = categories.map(category => {
    const group = category.productIds.map(id => byId.get(id)).filter(product => !excluded.includes(product));
    return group.length > 0 && (
      <optgroup key={category.slug} label={category.name}>
        {group.map(p => <option key={p.id} value={p.id}>{productLabel(p)}</option>)}
      </optgroup>
    );
  });
  return (
    <label>
      {quote ? 'Add a product to your basket' : 'Product of interest (optional)'}
      <select value="" onChange={event => onSelect(byId.get(event.target.value))}>
        <option value="">{quote ? 'Choose a product' : 'General enquiry or custom order'}</option>
        {options}
      </select>
    </label>
  );
}

function Dimensions({ id = '' }) {
  return (
    <div className="ex-measures">
      <label>Size or dimensions
        <input name={'size' + id} maxLength="100" placeholder="e.g. 8 ft × 3 ft" />
      </label>
      <label>Quantity
        <input name={'quantity' + id} type="number" inputMode="numeric" min="1" step="1" placeholder="e.g. 2" />
      </label>
    </div>
  );
}

function ProductRow({ product, onRemove }) {
  return (
    <fieldset className="ex-basket-item" aria-label={productLabel(product)}>
      <div className="ex-item-line">
        <img width="80" height="64" loading="lazy" src={imageFor(product)} alt="" />
        <div>
          <Link to={'/product/' + product.id}>{productLabel(product)}</Link>
          <p>{priceFor(product)}{exampleFor(product) && ' · Example photo from this range'}</p>
        </div>
        <button type="button" aria-label={'Remove ' + productLabel(product)} onClick={onRemove}>
          <Trash2 aria-hidden="true" size={18} />
        </button>
      </div>
      <Dimensions id={product.id} />
    </fieldset>
  );
}

function PreparedMessage({ text, whatsapp }) {
  const [copied, setCopied] = useState('');
  const output = useRef(null);
  const mail = 'mailto:' + salesEmail + '?subject=Product%20quotation%20request&body=' + encodeURIComponent(text);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied('Copied');
    } catch {
      output.current.select();
      setCopied('Text selected. Use the copy command on your device.');
    }
  }

  return (
    <div className="ex-delivery">
      <p>Review and send this draft in your email app. You can also copy the text and email it to <strong>{salesEmail}</strong>.</p>
      <textarea ref={output} aria-label="Prepared enquiry" rows="6" readOnly value={text} />
      <div className="ex-buttons">
        <a href={mail} className="primary"><Mail size={17} />Open email draft</a>
        {whatsapp && <a className="secondary" href={whatsappUrl(text)} target="_blank" rel="noreferrer">
          <MessageCircle size={17} />Send via WhatsApp
        </a>}
        <button type="button" className="secondary" onClick={copy}><Copy size={17} />Copy</button>
        <a className="secondary" href={'data:text/plain;charset=utf-8,' + encodeURIComponent(text)}
          download="techno-world-enquiry.txt"><Download size={17} />Save</a>
      </div>
      <p role="status">{copied}</p>
    </div>
  );
}

function buildMessage(data, selection) {
  const value = key => String(data.get(key) || '').trim();
  const lines = ['Quotation request for Techno World'];
  function details(id = '') {
    if (value('size' + id)) lines.push('Size: ' + value('size' + id));
    if (value('quantity' + id)) lines.push('Quantity: ' + value('quantity' + id));
  }
  for (const p of selection) {
    lines.push('', p.name + ' (' + (p.sourceProductIds[0] || p.id) + ')');
    details(p.id);
  }
  if (!selection.length) details();
  if (value('requirement')) lines.push('', value('requirement'));
  lines.push('', value('name'));
  if (value('phone')) lines.push(value('phone'));
  if (value('email')) lines.push(value('email'));
  return lines.join('\n');
}

async function sendEnquiry(data, message) {
  const response = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      access_key: formKey,
      name: data.get('name').trim(),
      contact: data.get('phone').trim() || data.get('email').trim(),
      ...(data.get('email') && { email: data.get('email').trim() }),
      subject: 'Techno World product enquiry',
      message
    }),
    signal: AbortSignal.timeout(20000)
  });
  if (!response.ok || (await response.json()).success !== true) throw new Error('Delivery not confirmed');
}

export default function Enquiry({ quote, basket, add, remove }) {
  const [params] = useSearchParams();
  const board = params.get('board')?.slice(0, 2500) || '';
  const [current, setCurrent] = useState(() => byId.get(params.get('product')));
  const [includeBasket, setIncludeBasket] = useState(!current && !board);
  const [status, setStatus] = useState('');
  const [prepared, setPrepared] = useState('');
  const [sending, setSending] = useState(false);
  const [mounted, setMounted] = useState(false);
  const result = useRef(null);
  // Match the prerendered page before enabling any configured integrations.
  useEffect(() => setMounted(true), []);
  const delivery = mounted && Boolean(formKey);
  const whatsapp = mounted && directWhatsApp;
  const saved = basket.map(item => byId.get(item.id)).filter(p => p && p !== current);
  const selection = [...(current ? [current] : []), ...(quote || includeBasket ? saved : [])];

  useEffect(() => {
    if (status && !sending) result.current.focus();
  }, [status, sending]);

  function clear() {
    setPrepared('');
    setStatus('');
  }

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get('website')) return;
    const phone = data.get('phone').trim();
    const digits = phone.replace(/\D/g, '').length;
    function invalid(name, message) {
      form.elements.namedItem(name).setCustomValidity(message);
      form.reportValidity();
    }

    if (!data.get('name').trim()) return invalid('name', 'Enter your name.');
    if (!phone && !data.get('email')) return invalid('phone', 'Enter a mobile number or an email address.');
    if (data.get('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.get('email'))) {
      return invalid('email', 'Enter your full email address.');
    }
    if (phone && (!/^\+?[\d() -]+$/.test(phone) || digits < 7 || digits > 15)) {
      return invalid('phone', 'Enter a valid phone number, including the area code for a landline.');
    }
    if (!selection.length && !data.get('requirement').trim()) {
      return invalid('requirement', 'Describe what you need or choose a product above.');
    }

    const message = buildMessage(data, selection);
    if (!delivery) {
      setPrepared(message);
      setStatus('Your email draft is ready. Nothing has been sent.');
      return;
    }

    setSending(true);
    setStatus('Sending enquiry…');
    setPrepared('');
    try {
      await sendEnquiry(data, message);
      setStatus('Your enquiry has been sent to Techno World.');
    } catch {
      setStatus('We could not confirm delivery. Keep a copy of your enquiry and call the office.');
      setPrepared(message);
    } finally {
      setSending(false);
    }
  }

  function resetFeedback(event) {
    clear();
    for (const element of event.currentTarget.elements) element.setCustomValidity?.('');
  }

  return (
    <form id="enquiry" className="ex-enquiry" method="post" onSubmit={submit} onChange={resetFeedback}>
      <fieldset className="ex-fields" disabled={!mounted || sending}>
        {quote && (
          <div className="ex-section-head">
            <h2>Selected products ({selection.length})</h2>
            <Link className="ex-link" to="/products">Browse products</Link>
          </div>
        )}
        {quote && !selection.length && <p>Your basket is empty. Select a product below or describe a custom order.</p>}
        {selection.map(product => (
          <ProductRow key={product.id} product={product} onRemove={() => {
            clear();
            if (product === current) setCurrent(null);
            else remove(product.id);
          }} />
        ))}
        {(quote || (!current && !board)) && (
          <ProductSelect excluded={selection} quote={quote} onSelect={product => {
            if (!product) return;
            if (quote) add(product);
            else setCurrent(product);
          }} />
        )}
        {!quote && saved.length > 0 && (
          <label className="ex-check">
            <input type="checkbox" checked={includeBasket} onChange={e => setIncludeBasket(e.target.checked)} />
            Include saved products from my basket ({saved.length})
          </label>
        )}
        {!selection.length && <Dimensions />}
        <label>Requirements{selection.length ? ' (optional)' : ''}
          <textarea name="requirement" defaultValue={board} rows={board ? 7 : 2} maxLength="2500"
            required={!selection.length} placeholder="Location, preferred materials, colours or finishes" />
        </label>
        <div>
          <h2>Your details</h2>
          <p className="ex-note">Include a mobile number or email address.</p>
        </div>
        <div className="ex-person">
          <label>Your name<input name="name" autoComplete="name" required maxLength="100" /></label>
          <label>Mobile number<input name="phone" type="tel" autoComplete="tel" maxLength="24" /></label>
          <label>Email address<input type="email" name="email" autoComplete="email" maxLength="160" /></label>
        </div>
        <p className="ex-note">
          {delivery ? 'Your contact and project details will be sent with this enquiry.'
            : 'You’ll review and send the draft in your email app.'}
          {' '}<Link className="ex-link" to="/privacy">Privacy notice</Link>
        </p>
        <div className="ex-buttons">
          <button type="submit" className="primary">{sending ? 'Sending…' : delivery ? 'Send enquiry' : 'Prepare enquiry'}</button>
          <a className="secondary" href={phoneUrl}><Phone aria-hidden="true" size={17} />Call now</a>
        </div>
      </fieldset>
      <p ref={result} role="status" tabIndex={-1}>{status}</p>
      {prepared && <PreparedMessage text={prepared} whatsapp={whatsapp} />}
    </form>
  );
}
