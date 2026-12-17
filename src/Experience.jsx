import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronRight, Mail, MapPin, Pause, Phone, Play, Star, Video } from 'lucide-react';
import company from './data/company.json';
import community from './data/community.json';
import { images } from './catalogData';
import { phoneUrl, salesEmail, salesPhone } from './contactConfig';
import BoardPreview from './BoardPreview';
import Enquiry from './Enquiry';
import './experience.css';

const colors = { Amber: '#ffad21', Red: '#ff3830', Green: '#4de990', Blue: '#48aaff', White: '#eef6ff' };
const steps = [
  ['Enquiry', 'Share the width and height of the available space, the location and how far away viewers will stand.'],
  ['Design', 'For signs, discuss lettering, finish and lighting. For LED displays, ask about pixel pitch and the type of content you will show.'],
  ['Approval', 'Check the proposed artwork, dimensions, specifications and price per unit on the written quotation.'],
  ['Fabrication', 'Confirm the materials, quantity and production schedule for your order.'],
  ['Installation', 'Agree on site access, mounting, power and who will handle the installation.']
];

function Intro({ title, label = title, children }) {
  return (
    <header className="ex-intro">
      <nav aria-label="Breadcrumb">
        <Link to="/">Home</Link><ChevronRight size={14} aria-hidden="true" />{label}
      </nav>
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </header>
  );
}

function ProductPhoto({ product, image, alt, caption, lazy = false }) {
  const { card, full } = images[image];
  return (
    <Link className="ex-photo" to={'/product/' + product}>
      <img src={card.url} srcSet={card.url + ' ' + card.width + 'w, ' + full.url + ' ' + full.width + 'w'}
        sizes="(max-width: 800px) 95vw, (max-width: 1400px) 45vw, 700px"
        alt={alt} width={full.width} height={full.height} loading={lazy ? 'lazy' : 'eager'} />
      {caption && <span>{caption}<ChevronRight size={17} aria-hidden="true" /></span>}
    </Link>
  );
}

function ContactCard({ photo = false }) {
  return (
    <aside className="ex-address">
      {photo && <ProductPhoto product="marketing-led-wall" image="420d4877263ac3b0"
        alt="LED display panels showing flowers and mountain landscapes" />}
      <div className="ex-address-body">
        <h2>Sales enquiries</h2>
        <a className="ex-phone" href={phoneUrl}><Phone size={21} />{salesPhone}</a>
        <p>{company.contactPerson.name}</p>
        <a className="ex-link" href={'mailto:' + salesEmail}><Mail size={17} aria-hidden="true" />{salesEmail}</a>
        <hr />
        <h2>New Delhi office</h2>
        <address>{company.address.contactText}</address>
        <a className="ex-link" href={company.mapLinks[0].url} target="_blank" rel="noreferrer">
          <MapPin size={17} aria-hidden="true" />Get directions
        </a>
        <hr />
        <p className="ex-gst">GST number <strong>{company.gstNumber}</strong></p>
      </div>
    </aside>
  );
}

function Simulator() {
  const [message, setMessage] = useState('TECHNO WORLD');
  const [color, setColor] = useState('Amber');
  const [pitch, setPitch] = useState(4);
  const [direction, setDirection] = useState('left');
  const [speed, setSpeed] = useState(12);
  const [paused, setPaused] = useState(true);
  const [interactive, setInteractive] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setInteractive(true);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPaused(motion.matches);
    update();
    motion.addEventListener('change', update);
    return () => motion.removeEventListener('change', update);
  }, []);

  function requestBoard(event) {
    event.preventDefault();
    const board = [
      'Scrolling LED board',
      'Message: ' + message,
      'Colour: ' + color,
      'Pixel pitch: P' + pitch,
      'Scroll direction: ' + direction,
      'Scroll speed: ' + speed + ' pixels/second'
    ].join('\n');
    navigate('/contact?' + new URLSearchParams({ board }));
  }

  return (
    <>
      <Intro title="LED board simulator">Preview your message before you request a quote.</Intro>
      <div className="ex-sim">
        <div>
          <section className="ex-screen" aria-label="Display preview">
            <div className="ex-bezel">
              <BoardPreview message={message} color={colors[color]} pitch={pitch}
                direction={direction} speed={speed} paused={paused} />
            </div>
            <div className="ex-screen-controls">
              <span>P{pitch} · {color} LEDs</span>
              <button type="button" disabled={!interactive} onClick={() => setPaused(!paused)}>
                {paused ? <Play size={16} /> : <Pause size={16} />}
                {paused ? 'Play' : 'Pause'} preview
              </button>
            </div>
          </section>
          <div className="ex-pitch">
            <h2>Choosing a pixel pitch</h2>
            <p>A smaller pitch places the LEDs closer together for finer lettering at short viewing distances.
              Check the actual board size and viewing distance with sales before ordering.</p>
            <Link className="ex-link" to="/category/electronic-display-board">Browse electronic display boards</Link>
          </div>
        </div>
        <form className="ex-fields ex-controls" onSubmit={requestBoard} inert={!interactive}>
          <label>Display message
            <input disabled={!interactive} value={message} onChange={event => setMessage(event.target.value)}
              maxLength="100" required pattern=".*\S.*" />
          </label>
          <fieldset>
            <legend>LED colour</legend>
            <div className="ex-swatches">
              {Object.entries(colors).map(([name, hex]) => (
                <button type="button" key={name} aria-label={name} title={name}
                  aria-pressed={color === name} style={{ '--swatch': hex }} onClick={() => setColor(name)}>
                  <span />
                </button>
              ))}
            </div>
          </fieldset>
          <div className="ex-pair">
            <label>Pixel pitch
              <select value={pitch} onChange={event => setPitch(Number(event.target.value))}>
                {Array.from({ length: 9 }, (_, i) => i + 2).map(value => (
                  <option key={value} value={value}>P{value}</option>
                ))}
              </select>
            </label>
            <label>Direction
              <select name="direction" value={direction} onChange={event => setDirection(event.target.value)}>
                <option value="left">Left</option>
                <option value="right">Right</option>
              </select>
            </label>
          </div>
          <label>Scroll speed · {speed} px/s
            <input type="range" min="2" max="40" value={speed} onChange={event => setSpeed(Number(event.target.value))} />
          </label>
          <button type="submit" className="primary">Request this board</button>
        </form>
      </div>
    </>
  );
}

function About() {
  const facts = [
    ['Nature of business', company.businessType],
    ['Legal status', company.legalStatus],
    ['Employees', company.employeeRange],
    ['GST registration', company.gstRegistrationDate],
    ['GST number', company.gstNumber],
    ['Annual turnover', company.turnover]
  ];
  const rating = company.structuredData.aggregateRating;
  return (
    <>
      <Intro title="About Techno World" label="About Us" />
      <section className="ex-story">
        <ProductPhoto product="indoor-led-p1-8-video-wall-screen" image="8779070c1cf0e00f"
          alt="Technician aligning modules on a recessed video wall" caption="Indoor P1.8 LED video wall" />
        <div>
          <h2>LED displays and signage from New Delhi</h2>
          <p>Techno World is a wholesale distributor in Paharganj. Our range covers scrolling LED boards,
            indoor and outdoor video walls, shop signs, reception logos and engraved name plates.</p>
          <p>Tell us how far away people will stand from your display, or where you’ll mount your sign.
            We can help you choose the pixel pitch, materials and lighting.</p>
          <div className="ex-buttons">
            <Link className="primary" to="/contact">Get a Quote</Link>
            <Link className="secondary" to="/videos"><Video size={18} />Product Videos</Link>
          </div>
        </div>
      </section>
      <div className="ex-columns">
        <section className="ex-facts">
          <h2>Company details</h2>
          <dl>
            {facts.map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}
          </dl>
          <Link className="ex-link" to="/testimonials">
            <Star size={17} aria-hidden="true" />
            {rating.ratingValue} out of 5 from {rating.ratingCount} {community.source} ratings
          </Link>
          <p className="ex-note">Recorded {community.snapshot}</p>
        </section>
        <ContactCard />
      </div>
      {community.projects.length > 0 && <section><h2>Projects</h2>
        {community.projects.map(item => <p key={item.title}>{item.title} · {item.description}</p>)}
      </section>}
      {community.team.length > 0 && <section><h2>Team</h2>
        {community.team.map(item => <p key={item.name}>{item.name} · {item.role}</p>)}
      </section>}
    </>
  );
}

function Reviews() {
  const rating = company.structuredData.aggregateRating;
  return (
    <>
      <Intro title="Customer reviews">Ratings from the Techno World IndiaMART listing.</Intro>
      <section className="ex-rating">
        <div>
          <span className="ex-score">{rating.ratingValue}</span><span> / 5</span>
          <p>{rating.ratingCount} ratings · {community.source}</p>
          <p className="ex-note">Recorded {community.snapshot}</p>
        </div>
        <div>
          {[5, 4, 3, 2, 1].map(stars => (
            <div className="ex-rating-line" key={stars}>
              <span>{stars} star</span>
              <meter min="0" max={Number(rating.ratingCount)} value={community.ratingsByStar[stars - 1]}
                aria-label={stars + ' star reviews'} />
              <b>{community.ratingsByStar[stars - 1]}</b>
            </div>
          ))}
        </div>
      </section>
      {community.testimonials.map(item => <blockquote key={item.name}>
        <p>{item.quote}</p><cite>{item.name}</cite>
      </blockquote>)}
      <Link className="ex-link" to="/about">About Techno World</Link>
    </>
  );
}

function Process() {
  return (
    <>
      <Intro title="How we work">What to discuss when planning a display or signage order.</Intro>
      <ol className="ex-process">
        {steps.map(([title, body]) => <li key={title}><h2>{title}</h2><p>{body}</p></li>)}
      </ol>
      <Link to="/contact" className="primary">Start an enquiry</Link>
    </>
  );
}

function Legal({ privacy }) {
  return (
    <article className="ex-copy">
      <Intro title={privacy ? 'Privacy notice' : 'Terms of use'}>Draft for review</Intro>
      {privacy ? (
        <>
          <h2>Enquiry details</h2>
          <p>When you prepare an enquiry, the page builds a message on your device from your contact details,
            product choices and requirements. Copying or downloading the message leaves a copy on your device.</p>
          <p>Opening an email draft shares the enquiry with your email app so you can review and send it.
            When online delivery is available, choosing Send enquiry sends your details through Web3Forms.
            Where WhatsApp is available, choosing it opens your message in WhatsApp to review and send.</p>
          <h2>On this device</h2>
          <p>The site uses browser storage for your theme and quote basket. Remove products from the basket or
            clear site data in your browser to delete them. Opening a map, video or WhatsApp message connects to
            a third-party service with its own privacy practices.</p>
          <h2>Contact</h2>
          <p>For privacy questions, call <a className="ex-link" href={phoneUrl}>{company.phone}</a>.</p>
        </>
      ) : (
        <>
          <h2>Catalogue and quotations</h2>
          <p>Catalogue prices are indicative. Confirm the specifications, price unit, quantity, finish, taxes
            and delivery details in a written quotation before ordering. An enquiry records your interest in a product.</p>
          <h2>Display previews</h2>
          <p>The simulator illustrates text, colour, pitch and motion on your screen. Confirm the final appearance,
            dimensions and suitability for the installation site with the sales contact.</p>
          <h2>Order arrangements</h2>
          <p>Agree on approval, payment, fabrication, installation and any warranty terms for your individual order.</p>
        </>
      )}
    </article>
  );
}

export default function Experience({ basket, add, remove }) {
  const { pathname, search } = useLocation();
  const path = pathname.replace(/\/$/, '');
  const quote = path === '/quote';
  let page;
  if (path === '/simulator') page = <Simulator />;
  else if (quote || path === '/contact') page = (
    <>
      <Intro title={quote ? 'Your quote basket' : 'Get a quote'} label={quote ? 'Quote basket' : 'Contact Us'}>
        {quote ? 'Request one quotation for your selection or call ' : 'Call '}
        <a className="ex-link" href={phoneUrl}>{salesPhone}</a>
        {quote ? ' to discuss your order.' : <> or get directions to our{' '}
          <a className="ex-link" href={company.mapLinks[0].url} target="_blank" rel="noreferrer">New Delhi office</a>.</>}
      </Intro>
      <div className="ex-columns">
        <Enquiry key={path + search} basket={basket} add={add} remove={remove} quote={quote} />
        <ContactCard photo />
      </div>
    </>
  );
  else if (path === '/about') page = <About />;
  else if (path === '/testimonials') page = <Reviews />;
  else if (path === '/how-we-work') page = <Process />;
  else page = <Legal privacy={path === '/privacy'} />;
  return <div className="wrap ex-page">{page}</div>;
}