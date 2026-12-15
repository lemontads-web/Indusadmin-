import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Layers, UtensilsCrossed, Thermometer, Factory } from 'lucide-react';

import ourApproachImg from '../assets/products/our-approach.jpg';


import SectionHeading from '../components/SectionHeading';
import { useCatalogue } from '../data/catalogueContext';
import categoryPlaceholder from '../assets/logo-blue.png';
import StatsBar from '../components/StatsBar';
import WhyChooseUs from '../components/WhyChooseUs';
import HeroButton from '../components/HeroButton';
import HeroBannerSlide from '../components/HeroBannerSlide';
import ParticleHero from '../components/ParticleHero';
import BigProducts from '../components/BigProducts';
import { ScrollWords, ScrollMarquee } from '../components/ScrollFx';
import usePageTitle from '../hooks/usePageTitle';

// Hero photos: every image in src/image-animation, in file-name order. When the same
// photo exists in several formats (e.g. 01-x.jpeg and 01-x.webp), the smallest format wins.
const heroImageModules = import.meta.glob('/src/image-animation/*.{jpg,jpeg,png,webp,avif}', { eager: true, import: 'default', query: '?url' });
const FORMAT_RANK = { avif: 0, webp: 1, jpg: 2, jpeg: 2, png: 3 };
const heroByName = {};
Object.entries(heroImageModules).forEach(([path, url]) => {
  const [, name, ext] = path.match(/([^/]+)\.(\w+)$/);
  const rank = FORMAT_RANK[ext.toLowerCase()] ?? 9;
  if (!heroByName[name] || rank < heroByName[name].rank) heroByName[name] = { rank, url };
});
const heroImages = Object.keys(heroByName).sort().map((name) => heroByName[name].url);

// Alt text for each hero photo, matched by file name (src/image-animation)
const HERO_ALT = {
  'tubular-grid-heater': 'Bent tubular heating element with brass terminals',
  'ceramic-band-heaters': 'Ceramic band heaters in stainless steel cases',
  'immersion-heaters': 'Immersion heaters with red terminal covers',
  'finned-tubular-heaters': 'Finned tubular air heaters',
  'thermocouples': 'Thermocouples with connection heads',
  'nozzle-heaters': 'Cylindrical nozzle heaters in three sizes',
  'hot-runner-coil-heater': 'Hot runner coil heater with braided lead',
  'spiral-tubular-heaters': 'Spiral tubular heating elements',
};
const heroAlt = (src) => {
  const key = Object.keys(HERO_ALT).find((k) => String(src).includes(k));
  return key ? HERO_ALT[key] : 'Indus Heaters product';
};

// colours taken from the products themselves: red terminals, copper and brass, steel sheaths, electric-blue leads

const industryGroups = [
  { name: 'Plastics, rubber & packaging', icon: Layers, items: ['Plastic industry', 'Packaging industry', 'Corrugated industry', 'PET preform blow moulding', 'Moulds and dies heating', 'Rubber industry'] },
  { name: 'Food, kitchen & medical', icon: UtensilsCrossed, items: ['Food processing industry', 'Kitchen equipment manufacturing', 'Medical industry'] },
  { name: 'Heating & cooling', icon: Thermometer, items: ['Liquid heating (water, oil, chemical)', 'Powder coating industry', 'Air conditioning systems', 'Cold room industry', 'Domestic applications'] },
  { name: 'Heavy industry', icon: Factory, items: ['Foundry', 'Power plants', 'Automotive industry', 'Engineering sectors'] },
];


function Rise({ d = 0, children }) {
  return (
    <span className="block overflow-hidden">
      <motion.span
        className="block"
        initial={{ y: '110%' }}
        animate={{ y: 0 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: d }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export default function Home() {
  usePageTitle(null, 'Indus Heaters, Chennai — manufacturer of tubular, immersion, cartridge, band, coil, hot runner and manifold heaters, thermocouples and temperature controllers since 2002.');
  const { categories: allCategories, products, banners } = useCatalogue();
  // Only categories that have products (an empty one would lead to an empty list)
  const categories = allCategories.filter((c) => products.some((p) => p.category === c.slug));
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);
  // Owner's choice: the slideshow always loops, with no pause button and no pause on hover.

  // Live offer/festival banners lead the slideshow, then the product photos
  const heroBanners = banners.filter((b) => b.placement === 'home_hero');
  const slides = [
    ...heroBanners.map((banner) => ({ key: `banner-${banner.id}`, banner })),
    ...heroImages.map((src) => ({ key: src, src })),
  ];
  const slideCount = slides.length;
  const activeIndex = currentHeroIndex % Math.max(slideCount, 1);
  const activeIsBanner = Boolean(slides[activeIndex]?.banner);

  useEffect(() => {
    if (slideCount <= 1) return undefined;

    // Banner slides stay a little longer so the text can be read
    // (browsers pause timers in hidden tabs, so this also rests when nobody is looking)
    const timer = setTimeout(() => {
      setCurrentHeroIndex((prev) => (prev + 1) % slideCount);
    }, activeIsBanner ? 6000 : 4800);

    return () => clearTimeout(timer);
  }, [currentHeroIndex, slideCount, activeIsBanner]);

  return (
    <div className="text-primary font-heading font-light">

      {/* ── HERO ─────────────────────────────────────── */}
      <section className="relative min-h-[calc(100dvh-75px)] md:min-h-[520px] lg:min-h-[600px] flex items-stretch border-b border-muted/15 overflow-hidden hero-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 w-full flex flex-col md:flex-row items-stretch justify-between relative z-10 md:py-0">
          
          {/* Mobile: Top (order-1), Desktop: Right Panel — flush to top, no gap */}
          <div
            className="order-1 md:order-2 w-full md:w-1/2 md:absolute md:top-0 md:bottom-0 md:right-0 h-72 sm:h-96 md:h-full relative overflow-hidden"
            aria-roledescription="slideshow"
            aria-label="Indus Heaters products"
          >
            {/* Product photos as a 3D dot cloud that morphs from one product to the next */}
            <ParticleHero images={heroImages} activeIndex={Math.max(0, activeIndex - heroBanners.length)} alt={heroAlt(slides.find((x) => x.src)?.src)} />
            {slides.filter((x) => x.banner).map((slide) => (
              <HeroBannerSlide key={slide.key} banner={slide.banner} active={slides[activeIndex]?.key === slide.key} />
            ))}
          </div>

          {/* Mobile: Bottom (order-2), Desktop: Left Panel */}
          <motion.div
            className="order-2 md:order-1 w-full md:w-1/2 py-8 sm:py-12 md:py-20 lg:py-24 md:pr-12"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Headline: each line rises out of a mask */}
            <h1 className="font-heading mb-6 sm:mb-8" style={{ lineHeight: 1.05 }}>
              <span className="md:hidden block" style={{ fontSize: 'clamp(1.7rem, 7.4vw, 2.4rem)' }}>
                <Rise d={0.05}><span className="text-brand font-extrabold">ENGINEERED TO </span><span className="heavy text-primary font-black">HEAT.</span></Rise>
                <Rise d={0.2}><span className="text-brand font-extrabold">BUILT TO </span><span className="text-primary font-black">PERFORM.</span></Rise>
              </span>
              <span className="hidden md:flex flex-col whitespace-nowrap text-[2.9rem] lg:text-[5.2rem] xl:text-8xl">
                <Rise d={0.05}><span className="block text-brand text-[0.38em] font-extrabold tracking-[0.12em] leading-none mb-[0.2em]">ENGINEERED TO</span></Rise>
                <Rise d={0.15}><span className="block heavy text-primary font-black leading-[0.95] tracking-[-0.04em]">HEAT.</span></Rise>
                <Rise d={0.3}><span className="block text-brand text-[0.38em] font-extrabold tracking-[0.12em] leading-none mt-[0.35em] mb-[0.2em]">BUILT TO</span></Rise>
                <Rise d={0.4}><span className="block heavy volt-text font-black leading-[0.95] tracking-[-0.04em] pb-[0.06em]">PERFORM.</span></Rise>
              </span>
            </h1>

            {/* Color Mix: Grey Paragraph on White */}
            <p className="text-primary text-base sm:text-lg leading-normal mb-8 sm:mb-10 max-w-md font-normal">
              Industrial heater manufacturer in Chennai since 2002. Custom heating elements for plastic, packaging, rubber and engineering industries, built to your drawing.
            </p>

            {/* Color Mix: Buttons */}
            <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
              <HeroButton to="/products" variant="solid" icon={ArrowRight}>
                View products
              </HeroButton>
              <HeroButton to="/enquiry" variant="outline">
                Request a quote
              </HeroButton>
            </div>
          </motion.div>

        </div>
      </section>


      {/* ── SCROLLING WORD BAND ───────────────────────── */}
      <div className="pt-10 sm:pt-14 -mb-2">
        <ScrollMarquee items={['Tubular', 'Cartridge', 'Band', 'Coil', 'Hot runner', 'Immersion']} />
      </div>

      {/* ── PRODUCT CATEGORIES: one big stage per range ─── */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-24" aria-label="Our heater range">
        <SectionHeading
          title="Our heater range"
          theme="on-white"
          action={
            <Link to="/products" className="volt-btn flex items-center gap-3 text-sm font-heading font-extrabold uppercase tracking-wider text-white bg-[#1F7BFF] hover:bg-[#3D8BFF] rounded-full px-6 py-3 transition-colors group">
              View all products <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" aria-hidden="true" />
            </Link>
          }
        />
        <BigProducts categories={categories} />
      </section>


      {/* ── IN NUMBERS ─────────────────────────────── */}
      <StatsBar />

      {/* ── STATEMENT: words light up as you scroll ───── */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 py-24 sm:py-32">
        <ScrollWords
          className="hl font-black text-[clamp(2rem,6vw,4.75rem)] text-primary"
          text="Heaters built to your drawing, matched to your machine, so your line never stops."
          highlight={['drawing', 'machine', 'stops']}
        />
      </section>


      {/* ── ABOUT ──────────────────────────────────── */}
      <section className="surface-aurora border-b border-muted/15 overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 items-center">

          {/* Mobile: photo first. Desktop: photo on the right */}
          <div className="group order-1 lg:order-2 lg:col-span-7 w-full relative overflow-hidden h-64 sm:h-80 lg:h-[480px] rounded-[2rem] shadow-[0_30px_60px_-30px_rgba(22,130,196,0.5)] my-6 lg:my-10">
            <img
              src={ourApproachImg}
              alt="Formed tubular heating elements with ceramic-insulated terminals"
              width="1600"
              height="900"
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
          </div>

          <div className="order-2 lg:order-1 lg:col-span-5 py-12 lg:py-16 pr-0 lg:pr-10 lg:border-r border-muted/15 structural-line-left pl-4">
            <SectionHeading
              title="Made for production lines that can't stop"
              theme="on-white"
            />
            <p className="text-primary leading-normal mb-4 text-sm sm:text-base font-normal">
              Since 2002, Indus Heaters has made heating elements for production lines that can't afford to stop. We build to your application, not just to our catalogue.
            </p>
            <p className="text-primary leading-normal mb-8 text-sm sm:text-base font-normal">
              We make heaters at our two factories in Chennai and Mutlur, with sales offices in Chennai and Coimbatore.
            </p>
            <Link to="/about" className="btn-industrial inline-flex items-center gap-3 text-sm font-heading font-light text-accent hover:text-accent-dark transition-colors">
              About Indus Heaters <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

        </div>
      </section>


      {/* ── WHY CHOOSE US ───────────────────────────── */}
      <div className="surface-tint"><WhyChooseUs /></div>


      {/* ── INDUSTRIES ─────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20 border-b border-muted/15">
        <SectionHeading title="Industries we serve" theme="on-white" />
        <ul className="border-t border-white/15">
          {industryGroups.map(({ name, icon, items }) => {
            const Icon = icon;
            return (
              <li key={name} className="group grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-10 items-start py-8 sm:py-10 border-b border-white/15 hover:bg-white/[0.03] transition-colors duration-300">
                <div className="lg:col-span-5 flex items-center gap-4">
                  <Icon className="w-7 h-7 text-[#4D9BFF] shrink-0" aria-hidden="true" />
                  <h3 className="font-heading font-black uppercase text-2xl sm:text-3xl tracking-tight text-primary">{name}</h3>
                </div>
                <ul className="lg:col-span-7 flex flex-wrap gap-x-6 gap-y-2 text-base sm:text-lg text-grey">
                  {items.map((it) => (
                    <li key={it} className="before:content-['/'] before:mr-3 before:text-[#4D9BFF]/70">{it}</li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </section>


      {/* ── CTA ────────────────────────────────────── */}
      <section className="surface-ink text-white py-16 sm:py-20 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
          <div>
            <h2 className="font-heading hl font-black text-4xl sm:text-6xl text-white mb-6 text-balance">
              Can't find what you need? We build to your specification.
            </h2>
            <p className="text-white/90 leading-normal max-w-md text-base sm:text-lg font-normal">
              Custom wattage, diameter, voltage and shape. Describe your requirement and our engineers will reply within one working day.
            </p>
          </div>
          <div className="flex lg:justify-end">
            <HeroButton to="/enquiry" variant="outline-white">
              Send an enquiry
            </HeroButton>
          </div>
        </div>
      </section>

    </div>
  );
}
