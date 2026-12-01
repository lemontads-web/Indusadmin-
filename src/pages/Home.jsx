import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

import ourApproachImg from '../assets/products/our-approach.jpg';


import SectionHeading from '../components/SectionHeading';
import { useCatalogue } from '../data/catalogueContext';
import categoryPlaceholder from '../assets/logo-blue.png';
import StatsBar from '../components/StatsBar';
import WhyChooseUs from '../components/WhyChooseUs';
import HeroButton from '../components/HeroButton';
import HeroBannerSlide from '../components/HeroBannerSlide';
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

const industries = [
  'Plastic industry',
  'Packaging industry',
  'Corrugated industry',
  'Medical industry',
  'Food processing industry',
  'Engineering sectors',
  'Kitchen equipment manufacturing industry',
  'Powder coating industry',
  'Air conditioning systems',
  'Cold room industry',
  'Moulds and dies heating industry',
  'Liquid heating industry (water, oil, chemical)',
  'Power plants',
  'Foundry',
  'Domestic applications',
  'PET preform blow moulding industry',
  'Rubber industry',
  'Automotive industry',
];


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
    }, activeIsBanner ? 6000 : 3500);

    return () => clearTimeout(timer);
  }, [currentHeroIndex, slideCount, activeIsBanner]);

  return (
    <div className="bg-white text-primary font-heading font-light">

      {/* ── HERO ─────────────────────────────────────── */}
      <section className="relative min-h-[calc(100vh-75px)] md:min-h-[520px] lg:min-h-[600px] flex items-stretch border-b border-muted/15 overflow-hidden bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 w-full flex flex-col md:flex-row items-stretch justify-between relative z-10 md:py-0">
          
          {/* Mobile: Top (order-1), Desktop: Right Panel — flush to top, no gap */}
          <div
            className="order-1 md:order-2 w-full md:w-1/2 md:absolute md:top-0 md:bottom-0 md:right-0 h-64 sm:h-80 md:h-full relative overflow-hidden bg-white"
            aria-roledescription="slideshow"
            aria-label="Indus Heaters products"
          >
            {slides.map((slide, idx) => (
              slide.banner ? (
                <HeroBannerSlide key={slide.key} banner={slide.banner} active={idx === activeIndex} />
              ) : (
                <img
                  key={slide.key}
                  src={slide.src}
                  alt={heroAlt(slide.src)}
                  aria-hidden={idx !== activeIndex}
                  width="1600"
                  height="1600"
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  fetchPriority={idx === 0 ? 'high' : undefined}
                  className={`absolute inset-0 w-full h-full object-contain object-center transition-opacity duration-1000 ease-in-out ${
                    idx === activeIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
                  }`}
                />
              )
            ))}
          </div>

          {/* Mobile: Bottom (order-2), Desktop: Left Panel */}
          <motion.div
            className="order-2 md:order-1 w-full md:w-1/2 py-8 sm:py-12 md:py-20 lg:py-24 md:pr-12"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Headline: line-height 1.25 only — no block wrappers, no extra gaps */}
            <h1 className="font-heading font-light mb-6 sm:mb-8 tracking-tight" style={{ lineHeight: 1.25 }}>
              {/* Mobile: 2 lines, fluid clamp font */}
              <span className="md:hidden" style={{ fontSize: 'clamp(1.5rem, 6.7vw, 2.1rem)' }}>
                <span className="text-brand">ENGINEERED TO </span><span className="text-grey">HEAT.</span>
                <br />
                <span className="text-brand">BUILT TO </span><span className="text-grey">PERFORM.</span>
              </span>
              {/* Desktop: 4 lines — small blue lead-in, big grey keyword (as on the brand slides) */}
              <span className="hidden md:flex flex-col text-5xl sm:text-7xl lg:text-8xl">
                <span className="block text-brand text-[0.4em] tracking-wide leading-none">ENGINEERED TO</span>
                <span className="block text-grey leading-[1.05]">HEAT.</span>
                <span className="block text-brand text-[0.4em] tracking-wide leading-none mt-[0.35em]">BUILT TO</span>
                <span className="block text-grey leading-[1.05]">PERFORM.</span>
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


      {/* ── PRODUCT CATEGORIES ────────────────────────── */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20">
        <SectionHeading
          title="Our heater range"
          theme="on-white"
          action={
            <Link to="/products" className="flex items-center gap-3 text-sm font-heading font-light text-primary hover:text-accent transition-colors group">
              View all products <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" aria-hidden="true" />
            </Link>
          }
        />

        {/* Each card draws its own right + bottom line, so the grid stays tidy at any column count */}
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-l border-t border-muted/40">
          {categories.map((cat) => (
            <li key={cat.slug} className="group relative bg-white border-r border-b border-muted/40 hover:z-10 hover:-translate-y-1 hover:shadow-xl hover:shadow-accent/10 transition-[translate,box-shadow] duration-300">
              <Link to={`/products?category=${cat.slug}`} className="h-full flex flex-col">
                <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-white border-b border-muted/40">
                  {cat.image ? (
                    <img
                      src={cat.image}
                      alt=""
                      width="898"
                      height="500"
                      loading="lazy"
                      className="absolute inset-0 w-full h-full p-5 object-contain group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    // No photo chosen yet in the admin panel: show the logo instead of an empty frame
                    <img src={categoryPlaceholder} alt="" width="1460" height="202" loading="lazy" className="absolute inset-0 m-auto w-1/2 h-auto object-contain opacity-60" />
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-heading text-xl font-light text-primary tracking-tight group-hover:text-accent transition-colors mb-2">
                    {cat.label}
                  </h3>
                  <p className="text-sm text-grey font-normal leading-normal">{cat.desc}</p>
                  <div className="mt-auto pt-4 flex items-center gap-2 text-sm font-heading font-light text-accent">
                    <span>View category</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" aria-hidden="true" />
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>


      {/* ── IN NUMBERS ─────────────────────────────── */}
      <StatsBar />


      {/* ── ABOUT ──────────────────────────────────── */}
      <section className="border-b border-muted/15 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 items-center">

          {/* Mobile: photo first. Desktop: photo on the right */}
          <div className="group order-1 lg:order-2 lg:col-span-7 w-full bg-white relative overflow-hidden h-64 sm:h-80 lg:h-[480px]">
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
      <WhyChooseUs />


      {/* ── INDUSTRIES ─────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20 border-b border-muted/15">
        <SectionHeading title="Industries we serve" theme="on-white" />
        {/* Each tile draws its own right + bottom line, so a short last row stays tidy.
            Hover: blue fills the tile from the bottom and the text turns white. */}
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-l border-t border-muted/40">
          {industries.map((ind, i) => (
            <li
              key={ind}
              className="group relative isolate overflow-hidden min-h-20 flex items-center justify-between gap-4 px-6 py-5 bg-white border-r border-b border-muted/40 cursor-default hover:z-10 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-accent/25 transition-[translate,box-shadow] duration-300"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-accent origin-bottom scale-y-0 group-hover:scale-y-100 transition-transform duration-300 ease-out"
              />
              <span className="text-base uppercase tracking-[0.08em] leading-snug text-primary group-hover:text-white transition-colors duration-300">
                {ind}
              </span>
              <span className="shrink-0 text-xs text-grey [font-variant-numeric:tabular-nums] group-hover:text-white/80 transition-colors duration-300" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
            </li>
          ))}
        </ul>
      </section>


      {/* ── CTA ────────────────────────────────────── */}
      <section className="bg-accent text-white py-16 sm:py-20 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
          <div>
            <h2 className="font-heading text-4xl sm:text-5xl font-light text-white leading-[1.15] tracking-tight mb-6 text-balance">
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
