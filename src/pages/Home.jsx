import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@astryxdesign/core/Button';
import { TextInput } from '@astryxdesign/core/TextInput';
import RouterLink from '../site/RouterLink';
import HeroShowcase from '../site/HeroShowcase';
import HeroTitle from '../site/HeroTitle';
import HomeBanners from '../site/HomeBanners';
import Reveal from '../site/Reveal';
import Title from '../site/Title';
import { useCatalogue } from '../data/catalogueContext';
import { COMPANY, directionsUrl } from '../data/company';
import { whatsappLink } from '../utils/whatsapp';
import usePageTitle from '../hooks/usePageTitle';

// Option C "Interlock" home: white, with blue and black panels cut into each
// other at 45 degrees. Product photos are shown as they are.
// The four details that decide a heater
const DETAILS = [
  { title: 'Size and shape', text: 'Length, height and bends, straight, formed or coiled.' },
  { title: 'Sheath material', text: 'SS304, SS316, SS321, Inconel, copper or titanium.' },
  { title: 'Voltage and wattage', text: 'Rated for your supply and the watt density your machine needs.' },
  { title: 'Terminals', text: 'Threaded, flanged or lead wires, to your fitting.' },
];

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
        <div className="il-hero-text">
          <HeroTitle />
          <Reveal as="p" index={4} className="il-lead">
            Tubular, cartridge, band, coil and hot runner heaters, built in our own two factories. A price within one working day.
          </Reveal>
          <div className="il-actions">
            <Button label="Request a quote" variant="primary" size="lg" href="/enquiry" />
            <Button label="Browse the range" variant="secondary" size="lg" href="/products" />
          </div>
        </div>
        <HeroShowcase />
      </section>

      {/* Factories: black panel stepped up into the hero, the photo on white, blue locations panel */}
      <section className="il-works" aria-label="Our factories">
        <div className="il-works-text il-dark">
          <Title>Made in our own factories</Title>
          <Reveal as="p" index={4} className="il-lead">{`We have made heating elements ourselves, in Chennai and Mutlur, since ${COMPANY.foundedYear}. Our name goes on the steel.`}</Reveal>
          <Button label="About us" variant="secondary" size="lg" href="/about" />
        </div>
        <figure className="il-works-photo">
          <img src="/images/home/stamped-bands.webp" alt="Two ceramic band heaters stamped Indus Heaters, with their size, wattage and voltage" width="1500" height="900" loading="lazy" decoding="async" />
        </figure>
        <ul className="il-places il-on-blue" aria-label="Our locations">
          {COMPANY.locations.map((l) => (
            <li key={l.key}>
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
        <div className="il-range-head">
          <Title><span>A heater for </span><span className="il-blue-text">every machine</span></Title>
          <form role="search" onSubmit={search} className="il-search">
            <TextInput type="search" label="Search products" placeholder="Immersion, nozzle, thermocouple…" value={query} onChange={setQuery} size="lg" width="100%" autoComplete="off" />
          </form>
        </div>
        <ul className="il-tiles">
          {families.map((c, i) => (
            <Reveal as="li" key={c.slug} index={i % 4}>
              <RouterLink href={`/products?category=${c.slug}`} className="il-tile">
                <img src={c.image} alt="" width="898" height="500" loading="lazy" decoding="async" />
                <h3>{c.label}</h3>
                {i === 0 && <p>{c.desc}</p>}
              </RouterLink>
            </Reveal>
          ))}
        </ul>
        <Button label="See all products" variant="primary" size="lg" href="/products" />
      </section>

      {/* What to send, beside a real heater */}
      <section className="il-spec" aria-label="What to send us">
        <div className="il-spec-text">
          <Title><span>Tell us four things. </span><span className="il-blue-text">We make the heater.</span></Title>
          <Reveal as="p" index={4} className="il-lead">No part number needed. Send a drawing, a photo of the old heater, or just these details.</Reveal>
          <ol className="il-sheet">
            {DETAILS.map((c, i) => (
              <Reveal as="li" key={c.title} index={i}>
                <strong>{c.title}</strong>
                <p>{c.text}</p>
              </Reveal>
            ))}
          </ol>
          <Button label="WhatsApp a photo" variant="secondary" size="lg" href={whatsappLink('Hi Indus Heaters, I have a drawing or photo of a heater.')} target="_blank" rel="noopener noreferrer" />
        </div>
        <Reveal as="figure" className="il-spec-photo">
          <img src="/images/originals/17.jpg" alt="U-shaped tubular heater with two threaded terminals" width="1400" height="933" loading="lazy" decoding="async" />
        </Reveal>
      </section>

      <section className="il-steps-wrap" aria-label="How it works">
        <Title>From drawing <span className="il-blue-text">to dispatch</span></Title>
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
