import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { TextInput } from '@astryxdesign/core/TextInput';
import RouterLink from '../site/RouterLink';
import HomeBanners from '../site/HomeBanners';
import Drawing from '../site/Drawing';
import Reveal from '../site/Reveal';
import { CALLOUTS } from '../site/drawingCallouts';
import { useCatalogue } from '../data/catalogueContext';
import { COMPANY, directionsUrl } from '../data/company';
import { whatsappLink } from '../utils/whatsapp';
import usePageTitle from '../hooks/usePageTitle';

// Option C "Interlock" home: white, with blue and black panels cut into each
// other at 45 degrees. Product photos are shown as they are.
const STEPS = [
  { title: 'Send the drawing', text: 'Or a photo of the old heater, or just the size, voltage and wattage.' },
  { title: 'We check the spec', text: 'An engineer confirms the details and the right watt density with you.' },
  { title: 'You get a price', text: 'Within one working day, on the phone or WhatsApp.' },
  { title: 'Made and shipped', text: 'Built in Chennai or Mutlur and dispatched anywhere in India.' },
];

export default function Home() {
  usePageTitle(
    null,
    'Indus Heaters, Chennai: tubular, cartridge, band, coil and hot runner heaters made to your drawing since 2002. Get a price within one working day.'
  );
  const { categories, products, banners } = useCatalogue();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const homeBanners = banners.filter((b) => b.placement === 'home_hero');
  const families = categories.filter((c) => products.some((p) => p.category === c.slug));

  const search = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(`/products${q ? `?q=${encodeURIComponent(q)}` : ''}`);
  };

  return (
    <>
      <section className="il-hero" aria-label="Introduction">
        <figure className="il-hero-photo">
          <img
            src="/images/home/rings-1500.webp"
            srcSet="/images/home/rings-900.webp 900w, /images/home/rings-1500.webp 1500w, /images/home/rings-2200.webp 2200w"
            sizes="(max-width: 767px) 140vw, 74vw"
            alt="Four ring-shaped tubular heaters made by Indus Heaters"
            width="2200"
            height="1238"
            fetchPriority="high"
          />
        </figure>
        <div className="il-hero-text">
          <h1 className="il-h1">
            <span>Heaters </span><span>made to </span><span>your </span><span className="il-blue-text">drawing</span>
          </h1>
          <p className="il-lead">
            Tubular, cartridge, band, coil and hot runner heaters, built in our own two factories. A price within one working day.
          </p>
          <div className="il-actions">
            <Button label="Request a quote" variant="primary" size="lg" href="/enquiry" endContent={<Icon icon={ArrowRight} color="inherit" size="sm" />} />
            <Button label="Browse the range" variant="secondary" size="lg" href="/products" />
          </div>
        </div>
      </section>

      {/* Factories: blue panel stepped up into the hero, the photo on white, black locations panel */}
      <section className="il-works" aria-label="Our factories">
        <div className="il-works-text il-on-blue">
          <h2 className="il-h2">Made in our own factories</h2>
          <p className="il-lead">We have made heating elements ourselves, in Chennai and Mutlur, since {COMPANY.foundedYear}. Our name goes on the steel.</p>
          <Button label="About us" variant="secondary" size="lg" href="/about" endContent={<Icon icon={ArrowRight} color="inherit" size="sm" />} />
        </div>
        <figure className="il-works-photo">
          <img src="/images/home/stamped-bands.webp" alt="Two ceramic band heaters stamped Indus Heaters, with their size, wattage and voltage" width="1500" height="900" loading="lazy" decoding="async" />
        </figure>
        <ul className="il-places il-dark" aria-label="Our locations">
          {COMPANY.locations.map((l) => (
            <li key={l.key}>
              <MapPin size={20} aria-hidden="true" />
              <a href={directionsUrl(l)} target="_blank" rel="noopener noreferrer" aria-label={`${l.type}, ${l.area}: open in Google Maps`}>
                <strong>{l.type}</strong>
                <span>{l.area}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {homeBanners.length > 0 && <div className="il-banners"><HomeBanners banners={homeBanners} /></div>}

      <section className="il-range" aria-label="The range">
        <Reveal className="il-range-head">
          <h2 className="il-h2"><span>A heater for </span><span className="il-blue-text">every machine</span></h2>
          <form role="search" onSubmit={search} className="il-search">
            <TextInput type="search" label="Search products" placeholder="Immersion, nozzle, thermocouple…" startIcon="search" value={query} onChange={setQuery} size="lg" width="100%" autoComplete="off" />
          </form>
        </Reveal>
        <ul className="il-tiles">
          {families.map((c, i) => (
            <Reveal as="li" key={c.slug} index={i % 4}>
              <RouterLink href={`/products?category=${c.slug}`} className="il-tile">
                <img src={c.image} alt="" width="898" height="500" loading="lazy" decoding="async" />
                <h3>{c.label}</h3>
                {i === 0 && <p>{c.desc}</p>}
                <ArrowRight className="il-tile-arrow" size={20} aria-hidden="true" />
              </RouterLink>
            </Reveal>
          ))}
        </ul>
        <Button label="See all products" variant="primary" size="lg" href="/products" endContent={<Icon icon={ArrowRight} color="inherit" size="sm" />} />
      </section>

      {/* What to send: the list's markers match the ones on the drawing */}
      <section className="il-spec" aria-label="What to send us">
        <Reveal className="il-spec-text">
          <h2 className="il-h2"><span>Tell us four things. </span><span className="il-blue-text">We make the heater.</span></h2>
          <p className="il-lead">No part number needed. Send a drawing, a photo of the old heater, or just these details.</p>
          <ol className="il-sheet">
            {CALLOUTS.map((c) => (
              <li key={c.n}>
                <span className="il-marker" aria-hidden="true">{c.n}</span>
                <strong>{c.title}</strong>
                <p>{c.text}</p>
              </li>
            ))}
          </ol>
          <Button label="WhatsApp a photo" variant="secondary" size="lg" href={whatsappLink('Hi Indus Heaters, I have a drawing or photo of a heater.')} target="_blank" rel="noopener noreferrer" />
        </Reveal>
        <div className="il-spec-drawing"><Drawing /></div>
      </section>

      <section className="il-steps-wrap" aria-label="How it works">
        <h2 className="il-h2">From drawing <span className="il-blue-text">to dispatch</span></h2>
        <ol className="il-steps">
          {STEPS.map((s, i) => (
            <Reveal as="li" key={s.title} index={i}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </Reveal>
          ))}
        </ol>
      </section>
    </>
  );
}
