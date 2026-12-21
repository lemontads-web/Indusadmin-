import { Suspense, lazy } from 'react';
import { Button } from '@astryxdesign/core/Button';
import RouterLink from '../site/RouterLink';
import HeroShowcase from '../site/HeroShowcase';
import HeroTitle from '../site/HeroTitle';
import HomeBanners from '../site/HomeBanners';
import FactBand from '../site/FactBand';
import IndustryDeck from '../site/IndustryDeck';
import NeedPicker from '../site/NeedPicker';
import Reveal from '../site/Reveal';
import Title from '../site/Title';
import SampleTestimonials from '../site/SampleTestimonials';
import { NEEDS, withProducts } from '../data/needs';
import { useCatalogue } from '../data/catalogueContext';
import { whatsappLink } from '../utils/whatsapp';
import usePageTitle from '../hooks/usePageTitle';

// The steps of making a heater: development server only, left out of the published site
const SampleSections = import.meta.env.DEV ? lazy(() => import('../site/SampleSections')) : null;

// The four details that decide a heater
const DETAILS = [
  { title: 'Size and shape', text: 'How long, how wide, and if it should be straight, bent or round.' },
  { title: 'Outer metal', text: 'Steel, copper or another metal. Not sure? We will choose it for you.' },
  { title: 'Power', text: 'Your voltage, like 230 V, and how many watts you need.' },
  { title: 'Wire connection', text: 'Screws, a plate or loose wires: how it joins your machine.' },
];

export default function Home() {
  usePageTitle(
    null,
    'Indus Heaters, Chennai: tubular, cartridge, band, coil and hot runner heaters made to your drawing since 2002. Get a price within one working day.'
  );
  const { categories, products, banners } = useCatalogue();
  const homeBanners = banners.filter((b) => b.placement === 'home_hero');
  const families = categories.filter((c) => products.some((p) => p.category === c.slug));

  return (
    <>
      <section className="il-hero" aria-label="Introduction">
        <div className="il-hero-text">
          <HeroTitle />
          <Reveal as="p" index={4} className="il-lead">
            Electric heaters for factories and machines, made in our own two factories. You get a price within one working day.
          </Reveal>
          <div className="il-actions">
            <Button label="Get a quote" variant="primary" size="lg" href="/enquiry" />
            <Button label="View products" variant="secondary" size="lg" href="/products" />
          </div>
        </div>
        <HeroShowcase />
      </section>

      {homeBanners.length > 0 && <div className="il-banners"><HomeBanners banners={homeBanners} /></div>}

      <section className="il-section" aria-label="Our heaters">
        <div className="il-head">
          <div>
            <Title><span>Choose </span><span className="il-blue-text">your heater</span></Title>
          </div>
          <RouterLink href="/products" className="il-more"><span>View all products</span></RouterLink>
        </div>
        <ul className="il-cells is-3 is-boxes">
          {families.map((c, i) => (
            <Reveal as="li" key={c.slug} index={i % 3}>
              <RouterLink href={`/products?category=${c.slug}`} className="il-cat">
                <span className="il-cat-photo"><img src={c.image} alt="" width="898" height="500" loading="lazy" decoding="async" /></span>
                <span className="il-cat-text">
                  <h3>{c.label}</h3>
                </span>
              </RouterLink>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="il-section" aria-label="What do you want to heat?">
        <div className="il-head"><Title>What do you want <span className="il-inline il-blue-text">to heat?</span></Title></div>
        <NeedPicker needs={withProducts(NEEDS, products)} products={products} />
      </section>

      <FactBand />

      <section className="il-approach" aria-label="Our approach">
        <div>
          <Title><span className="il-blue-text">Precision. </span><span>Experience. </span><span>Lasting trust.</span></Title>
          <Reveal as="p" index={3} className="il-lead">
            
            We design each heater to fit your machine.
          
          </Reveal>
          <RouterLink href="/about" className="il-more"><span>More about us</span></RouterLink>
        </div>
        <img
          src="/images/home/loops-1300.webp"
          srcSet="/images/home/loops-700.webp 700w, /images/home/loops-1300.webp 1300w"
          sizes="(max-width: 1023px) 92vw, 52vw"
          alt="Two formed manifold heaters"
          width="1300"
          height="860"
          loading="lazy"
          decoding="async"
        />
      </section>

      <section className="il-section il-industries" aria-label="Industries we serve">
        <div className="il-head"><Title>Industries we <span className="il-inline il-blue-text">serve</span></Title></div>
        <IndustryDeck products={products} />
      </section>

      <section className="il-section" aria-label="What to send us">
        <div className="il-head">
          <Title>Tell us <span className="il-inline il-blue-text">four things</span></Title>
          <a className="il-more" href={whatsappLink('Hi Indus Heaters, I have a drawing or photo of a heater.')} target="_blank" rel="noopener noreferrer"><span>Or WhatsApp a photo</span></a>
        </div>
        <ul className="il-cells is-4 is-words">
          {DETAILS.map((d, i) => (
            <Reveal as="li" key={d.title} index={i} className="il-cell">
              <h3>{d.title}</h3>
              <p>{d.text}</p>
            </Reveal>
          ))}
        </ul>
      </section>

      {SampleSections && <Suspense fallback={null}><SampleSections /></Suspense>}

      <SampleTestimonials />
    </>
  );
}
