import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { TextInput } from '@astryxdesign/core/TextInput';
import RouterLink from '../site/RouterLink';
import HomeBanners from '../site/HomeBanners';
import Drawing from '../site/Drawing';
import Reveal from '../site/Reveal';
import { CALLOUTS } from '../site/drawingCallouts';
import { useCatalogue } from '../data/catalogueContext';
import { COMPANY } from '../data/company';
import { whatsappLink } from '../utils/whatsapp';
import usePageTitle from '../hooks/usePageTitle';

// Option C "Interlock" home: paper and black panels that slot together
// (shapes and layout in site/site.css, classes starting il-).
const STEPS = [
  { title: 'Send the drawing', text: 'Or a photo of the old heater, or just the size, voltage and wattage.' },
  { title: 'We check the spec', text: 'An engineer confirms the details and the right watt density with you.' },
  { title: 'You get a price', text: 'Within one working day, on the phone or WhatsApp.' },
  { title: 'Made and shipped', text: 'Built in Chennai or Mutlur and dispatched anywhere in India.' },
];

const pad = (n) => String(n).padStart(2, '0');
const plural = (n) => `${n} ${n === 1 ? 'product' : 'products'}`;
// Section label: "/ 02  Our factories"
const Label = ({ n, children }) => <p className="il-label"><b>/ {pad(n)}</b>{children}</p>;

export default function Home() {
  usePageTitle(
    null,
    'Indus Heaters, Chennai: tubular, cartridge, band, coil and hot runner heaters made to your drawing since 2002. Get a price within one working day.'
  );
  const { categories, products, banners } = useCatalogue();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const homeBanners = banners.filter((b) => b.placement === 'home_hero');
  const countIn = (slug) => products.filter((p) => p.category === slug).length;
  const families = categories.filter((c) => countIn(c.slug) > 0);
  const stats = [
    [COMPANY.foundedYear, 'Making heaters since'],
    [families.length, 'Product families'],
    [products.length, 'Products in the range'],
    [COMPANY.locations.length, 'Locations in Tamil Nadu'],
  ];

  const search = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(`/products${q ? `?q=${encodeURIComponent(q)}` : ''}`);
  };

  return (
    <>
      {/* 1. Hero: the coil's lead runs off the page edge; the black panel below cuts into it */}
      <section className="il-hero" aria-label="Introduction">
        <p className="il-label il-hero-top">Industrial heating elements</p>
        <h1 className="il-h1">
          <span>Heaters </span><span>made to </span><span>your </span><span className="il-grey">drawing</span>
        </h1>
        <p className="il-lead">
          Tubular, cartridge, band, coil and hot runner heaters, built in our own two factories. A price within one working day.
        </p>
        <div className="il-actions">
          <Button label="Request a quote" variant="primary" size="lg" href="/enquiry" endContent={<Icon icon={ArrowRight} color="inherit" size="sm" />} />
          <Button label="Browse the range" variant="secondary" size="lg" href="/products" />
        </div>
        <div className="il-side il-label" aria-hidden="true">
          <span>Chennai<br />Mutlur<br />Coimbatore</span>
        </div>
        <figure className="il-hero-photo">
          <img
            src="/images/home/hero-coil-1400.webp"
            srcSet="/images/home/hero-coil-800.webp 800w, /images/home/hero-coil-1400.webp 1400w, /images/home/hero-coil-2200.webp 2200w"
            sizes="(max-width: 767px) 150vw, 80vw"
            alt="Two steel coil heaters, one with a long straight lead"
            width="2200"
            height="1238"
            fetchPriority="high"
          />
        </figure>
      </section>

      {/* 2. Factories */}
      <section className="il-notch il-works il-dark" aria-label="Our factories">
        <div className="il-works-text">
          <Label n={2}>Our factories</Label>
          <h2 className="il-h2"><span>Made in </span><span>our own </span><span>two </span><span className="il-flame">factories</span></h2>
          <p className="il-lead">We have made heating elements in our own factories, in Chennai and Mutlur, since {COMPANY.foundedYear}.</p>
          <RouterLink href="/about" className="il-link">About Indus Heaters <ArrowRight size={18} aria-hidden="true" /></RouterLink>
        </div>
        <figure className="il-works-photo">
          <img src="/images/home/stamped-band.webp" alt="Ceramic band heater stamped Indus Heaters, with its size, wattage and voltage" width="720" height="560" loading="lazy" decoding="async" />
          <figcaption className="il-label">Our name, the size and the rating, stamped in the steel</figcaption>
        </figure>
        <dl className="il-stats">
          {stats.map(([n, label]) => <div key={label}><dt>{label}</dt><dd>{n}</dd></div>)}
        </dl>
      </section>

      {homeBanners.length > 0 && <div className="il-banners"><HomeBanners banners={homeBanners} /></div>}

      {/* 3. The range: three families as tall cards, the rest in one row */}
      <section className="il-range" aria-label="The range">
        <Reveal className="il-range-text">
          <Label n={3}>The range</Label>
          <h2 className="il-h2"><span>One for </span><span>every </span><span className="il-grey">machine</span></h2>
          <p className="il-lead">Barrels, nozzles, moulds, tanks and air. Pick a family, or search by name or use.</p>
          <form role="search" onSubmit={search} className="il-search">
            <TextInput type="search" label="Search products" placeholder="Immersion, nozzle, thermocouple…" startIcon="search" value={query} onChange={setQuery} size="lg" width="100%" autoComplete="off" />
          </form>
          <Button label={`See all ${plural(products.length)}`} variant="secondary" size="lg" href="/products" endContent={<Icon icon={ArrowRight} color="inherit" size="sm" />} />
        </Reveal>
        <ul className="il-cards">
          {families.slice(0, 3).map((c, i) => (
            <Reveal as="li" key={c.slug} index={i}>
              <RouterLink href={`/products?category=${c.slug}`} className="il-card">
                <span className="il-card-top il-label" aria-hidden="true"><span>{pad(i + 1)}</span><span className="il-plus" /></span>
                <h3>{c.label}</h3>
                <p>{c.desc}</p>
                <span className="il-round" aria-hidden="true"><ArrowRight size={18} /></span>
                <img className="il-card-photo" src={c.image} alt="" width="898" height="500" loading="lazy" decoding="async" />
              </RouterLink>
            </Reveal>
          ))}
        </ul>
        {families.length > 3 && (
          <ul className="il-more">
            {families.slice(3).map((c) => (
              <li key={c.slug}>
                <RouterLink href={`/products?category=${c.slug}`}>
                  <img src={c.image} alt="" width="898" height="500" loading="lazy" decoding="async" />
                  <h3>{c.label}</h3>
                  <span className="il-label is-plain">{plural(countIn(c.slug))}</span>
                </RouterLink>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 4. What to send: spec sheet beside a marked-up heater */}
      <section className="il-spec" aria-label="What to send us">
        <span className="il-ghost" aria-hidden="true">{'Built\nto fit'}</span>
        <Reveal className="il-spec-text">
          <Label n={4}>What to send us</Label>
          <h2 className="il-h2"><span>Four details. </span><span className="il-blue">One heater.</span></h2>
          <p className="il-lead">No part number needed. Send a drawing, a photo of the old heater, or just these four details.</p>
          <ol className="il-sheet">
            {CALLOUTS.map((c) => (
              <li key={c.n}>
                <span className="il-label" aria-hidden="true">{pad(c.n)}</span>
                <strong>{c.title}</strong>
                <p>{c.text}</p>
              </li>
            ))}
          </ol>
          <Button label="WhatsApp a photo" variant="secondary" size="lg" href={whatsappLink('Hi Indus Heaters, I have a drawing or photo of a heater.')} target="_blank" rel="noopener noreferrer" />
        </Reveal>
        <Drawing />
      </section>

      {/* 5. Steps */}
      <section className="il-steps-wrap" aria-label="How it works">
        <Reveal gap={6}>
          <Label n={5}>How it works</Label>
          <h2 className="il-h2"><span>From drawing </span><span className="il-grey">to dispatch</span></h2>
        </Reveal>
        <ol className="il-steps">
          {STEPS.map((s, i) => (
            <Reveal as="li" key={s.title} index={i}>
              <span className="il-label" aria-hidden="true">{pad(i + 1)}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </Reveal>
          ))}
        </ol>
      </section>
    </>
  );
}
