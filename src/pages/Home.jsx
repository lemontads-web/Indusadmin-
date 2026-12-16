import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { TextInput } from '@astryxdesign/core/TextInput';
import RouterLink from '../site/RouterLink';
import HomeBanners from '../site/HomeBanners';
import HotHero from '../site/HotHero';
import Glow from '../site/Glow';
import Drawing from '../site/Drawing';
import Reveal from '../site/Reveal';
import { CALLOUTS } from '../site/drawingCallouts';
import { useCatalogue } from '../data/catalogueContext';
import { COMPANY } from '../data/company';
import { whatsappLink } from '../utils/whatsapp';
import usePageTitle from '../hooks/usePageTitle';

// Option C "Interlock" home: black and paper panels cut into each other, and
// heaters that go from cold steel to red-hot (shapes and layout in site/site.css).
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
      {/* 1. Hero: heaters go from cold steel to red-hot */}
      <HotHero>
        <p className="il-label">Industrial heating elements</p>
        <h1 className="il-h1">
          <span>We make </span><span className="il-flame">heat </span><span>to your </span><span className="il-grey">drawing</span>
        </h1>
        <p className="il-lead">
          Tubular, cartridge, band, coil and hot runner heaters, built in our own two factories. A price within one working day.
        </p>
        <div className="il-actions">
          <Button label="Request a quote" variant="primary" size="lg" href="/enquiry" endContent={<Icon icon={ArrowRight} color="inherit" size="sm" />} />
          <Button label="Browse the range" variant="secondary" size="lg" href="/products" />
        </div>
      </HotHero>

      {/* 2. Factories: a paper panel stepped into the hero, which points down into the photo */}
      <section className="il-works" aria-label="Our factories">
        <div className="il-works-text">
          <Label n={2}>Our factories</Label>
          <h2 className="il-h2"><span>Made in </span><span>our own </span><span className="il-flame">factories</span></h2>
          <p className="il-lead">We have made heating elements ourselves, in Chennai and Mutlur, since {COMPANY.foundedYear}. Our name goes on the steel.</p>
          <Button label="About us" variant="secondary" size="lg" href="/about" endContent={<Icon icon={ArrowRight} color="inherit" size="sm" />} />
        </div>
        <figure className="il-works-photo">
          <img src="/images/home/stamped-band.webp" alt="Ceramic band heater stamped Indus Heaters, with its size, wattage and voltage" width="650" height="900" loading="lazy" decoding="async" />
        </figure>
        <dl className="il-stats">
          {stats.map(([n, label]) => <div key={label}><dt>{label}</dt><dd>{n}</dd></div>)}
        </dl>
      </section>

      {homeBanners.length > 0 && <div className="il-banners"><HomeBanners banners={homeBanners} /></div>}

      {/* 3. The range: black tiles that heat up */}
      <section className="il-range il-dark il-cut-right" aria-label="The range">
        <Reveal className="il-range-head">
          <div>
            <Label n={3}>The range</Label>
            <h2 className="il-h2"><span>{families.length} families. </span><span className="il-grey">Any shape.</span></h2>
          </div>
          <form role="search" onSubmit={search} className="il-search">
            <TextInput type="search" label="Search products" placeholder="Immersion, nozzle, thermocouple…" startIcon="search" value={query} onChange={setQuery} size="lg" width="100%" autoComplete="off" />
          </form>
        </Reveal>
        <ul className="il-tiles">
          {families.map((c, i) => (
            <Reveal as="li" key={c.slug} index={i % 4}>
              <RouterLink href={`/products?category=${c.slug}`} className="il-tile">
                <Glow src={c.image} category={c.slug} />
                <span className="il-label" aria-hidden="true">{pad(i + 1)}</span>
                <h3>{c.label}</h3>
                <span className="il-label is-plain">{plural(countIn(c.slug))}</span>
                {i === 0 && <p>{c.desc}</p>}
                <ArrowRight className="il-tile-arrow" size={20} aria-hidden="true" />
              </RouterLink>
            </Reveal>
          ))}
        </ul>
        <Button label={`See all ${plural(products.length)}`} variant="secondary" size="lg" href="/products" endContent={<Icon icon={ArrowRight} color="inherit" size="sm" />} />
      </section>

      {/* 4. What to send: blue spec sheet cut against a marked-up heater */}
      <section className="il-spec" aria-label="What to send us">
        <div className="il-spec-sheet il-on-blue">
          <Reveal className="il-spec-text">
            <p className="il-label">/ 04&ensp; What to send us</p>
            <h2 className="il-h2"><span>Four details. </span><span className="il-grey">One heater.</span></h2>
            <p className="il-lead">No part number needed. Send a drawing, a photo of the old heater, or just these.</p>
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
        </div>
        <div className="il-spec-drawing">
          <span className="il-ghost" aria-hidden="true">{'Built\nto fit'}</span>
          <Drawing />
        </div>
      </section>

      {/* 5. Steps, on a line that warms from blue to flame */}
      <section className="il-steps-wrap" aria-label="How it works">
        <Reveal gap={6}>
          <Label n={5}>How it works</Label>
          <h2 className="il-h2"><span>From drawing </span><span className="il-flame">to dispatch</span></h2>
        </Reveal>
        <ol className="il-steps">
          {STEPS.map((s, i) => (
            <Reveal as="li" key={s.title} index={i}>
              <span className="il-step-n" aria-hidden="true">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </Reveal>
          ))}
        </ol>
      </section>
    </>
  );
}
