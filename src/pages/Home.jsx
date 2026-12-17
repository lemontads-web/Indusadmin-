import { Button } from '@astryxdesign/core/Button';
import RouterLink from '../site/RouterLink';
import HeroShowcase from '../site/HeroShowcase';
import HeroTitle from '../site/HeroTitle';
import HomeBanners from '../site/HomeBanners';
import FactBand from '../site/FactBand';
import Reveal from '../site/Reveal';
import Title from '../site/Title';
import { useCatalogue } from '../data/catalogueContext';
import { COMPANY } from '../data/company';
import { whatsappLink } from '../utils/whatsapp';
import usePageTitle from '../hooks/usePageTitle';

// From the company's own list of customers' industries
const INDUSTRIES = [
  'Plastic', 'Packaging', 'Corrugated boxes', 'Rubber',
  'Food processing', 'Medical', 'Automotive', 'Kitchen equipment',
  'PET blow moulding', 'Moulds and dies', 'Foundries', 'Powder coating',
  'Water, oil and chemicals', 'Power plants', 'Air conditioning', 'Cold rooms',
];

// The four details that decide a heater
const DETAILS = [
  { title: 'Size and shape', text: 'Length, height and bends, straight, formed or coiled.' },
  { title: 'Sheath material', text: 'SS304, SS316, SS321, Inconel, copper or titanium.' },
  { title: 'Voltage and wattage', text: 'Rated for your supply and the watt density your machine needs.' },
  { title: 'Terminals', text: 'Threaded, flanged or lead wires, to your fitting.' },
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
            Tubular, cartridge, band, coil and hot runner heaters, built in our own two factories. A price within one working day.
          </Reveal>
          <div className="il-actions">
            <Button label="Request a quote" variant="primary" size="lg" href="/enquiry" />
            <Button label="View products" variant="secondary" size="lg" href="/products" />
          </div>
        </div>
        <HeroShowcase />
      </section>

      {homeBanners.length > 0 && <div className="il-banners"><HomeBanners banners={homeBanners} /></div>}

      <section className="il-section" aria-label="Product range">
        <div className="il-head">
          <div>
            <p className="il-label">Product range</p>
            <Title><span className="il-blue-text">Precision </span><span>heating range</span></Title>
          </div>
          <RouterLink href="/products" className="il-more"><span>View all products</span></RouterLink>
        </div>
        <ul className="il-cells is-3">
          {families.map((c, i) => (
            <Reveal as="li" key={c.slug} index={i % 3}>
              <RouterLink href={`/products?category=${c.slug}`} className="il-cat">
                <span className="il-cat-photo"><img src={c.image} alt="" width="898" height="500" loading="lazy" decoding="async" /></span>
                <span className="il-cat-text">
                  <h3>{c.label}</h3>
                  <p>{c.desc}</p>
                  <span className="il-more"><span>View range</span></span>
                </span>
              </RouterLink>
            </Reveal>
          ))}
        </ul>
      </section>

      <FactBand />

      <section className="il-approach" aria-label="Our approach">
        <div>
          <p className="il-label">Our approach</p>
          <Title><span className="il-blue-text">Precision. </span><span>Experience. </span><span>Lasting trust.</span></Title>
          <Reveal as="p" index={3} className="il-lead">
            {`We have made heating elements ourselves, in Chennai and Mutlur, since ${COMPANY.foundedYear}. Our engineers design to your application, not to a catalogue, and our name goes on the steel.`}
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

      <section className="il-section" aria-label="Industries we serve">
        <p className="il-label">Industries</p>
        <div className="il-head"><Title>Industries we <span className="il-inline il-blue-text">serve</span></Title></div>
        <ul className="il-cells is-4 il-industries">
          {INDUSTRIES.map((name) => <li key={name}>{name}</li>)}
        </ul>
      </section>

      <section className="il-section" aria-label="What to send us">
        <p className="il-label">Asking for a price</p>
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
    </>
  );
}
