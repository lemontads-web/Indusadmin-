import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, X, ClipboardList, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import SectionHeading from '../components/SectionHeading';
import WhatsAppIcon from '../components/WhatsAppIcon';
import { useCatalogue } from '../data/catalogueContext';
import { useCartStore } from '../store/useCartStore';
import { searchProducts } from '../utils/productSearch';
import { whatsappLink } from '../utils/whatsapp';
import usePageTitle from '../hooks/usePageTitle';
import { specLine, specText } from '../utils/specSummary';
import SaveButton from '../components/SaveButton';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { products: productsData, categories } = useCatalogue();
  const addItem = useCartStore((s) => s.addItem);
  const listItems = useCartStore((s) => s.items);
  const [announcement, setAnnouncement] = useState('');
  const [justAdded, setJustAdded] = useState(null); // product id showing the "Added" tick

  const ALL_CATEGORIES = useMemo(
    () => categories.filter((c) => productsData.some((p) => p.category === c.slug)),
    [categories, productsData]
  );
  const activeCategory = useMemo(() => {
    const categorySlug = searchParams.get('category');
    return ALL_CATEGORIES.some((c) => c.slug === categorySlug) ? categorySlug : '';
  }, [searchParams, ALL_CATEGORIES]);
  const activeCat = ALL_CATEGORIES.find((c) => c.slug === activeCategory);
  const searchQuery = searchParams.get('q') || '';

  usePageTitle(
    activeCat ? activeCat.label : 'Products',
    activeCat
      ? `${activeCat.label} from Indus Heaters, Chennai. ${activeCat.desc || ''}`.trim()
      : 'Browse Indus Heaters products: tubular, cartridge, band, coil, hot runner, manifold and glass heaters, thermocouples and temperature controllers.'
  );

  // Category and search both live in the address, so filtered views can be shared and survive "Back"
  const updateParams = (changes, { replace = false } = {}) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    setSearchParams(next, { replace });
  };
  // Categories are links (Ctrl/Cmd-click opens one in a new tab); the search text is kept
  const categoryLink = (slug) => {
    const next = new URLSearchParams(searchParams);
    if (slug) next.set('category', slug); else next.delete('category');
    const search = next.toString();
    return { pathname: '/products', search: search ? `?${search}` : '' };
  };
  const setSearchQuery = (q) => updateParams({ q }, { replace: true });

  const filtered = searchProducts(
    productsData.filter((p) => activeCategory === '' || p.category === activeCategory),
    searchQuery
  );
  const countFor = (slug) => productsData.filter((p) => p.category === slug).length;
  const inList = (id) => listItems.some((item) => item.id === id);

  const handleAdd = (product) => {
    addItem(product, { quantity: 1 });
    setAnnouncement(`${product.name} added to your enquiry list.`);
    setJustAdded(product.id);
  };
  // The "Added" tick shows briefly, then the button becomes "In your list · View"
  useEffect(() => {
    if (!justAdded) return undefined;
    const t = setTimeout(() => setJustAdded(null), 1400);
    return () => clearTimeout(t);
  }, [justAdded]);

  const chip = (selected) =>
    `shrink-0 inline-flex items-center gap-2 min-h-11 px-4 border text-base transition-colors ${
      selected ? 'bg-accent border-accent text-white' : 'bg-white border-muted text-primary hover:border-accent hover:text-accent'
    }`;

  return (
    <div className="bg-white text-primary">

      {/* ── Header + search ── */}
      <div className="border-b border-muted/40 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-12 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="structural-line-left pl-4">
            <SectionHeading
              as="h1"
              title="Products"
              subtitle="Browse our heater range. Choose a category, or search by product name."
              theme="on-white"
              className="mb-0"
            />
          </div>

          <div className="w-full md:w-96" role="search">
            <label htmlFor="product-search" className="block text-sm font-medium mb-1.5">Search products</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-grey pointer-events-none" aria-hidden="true" />
              <input
                id="product-search"
                type="search"
                autoComplete="off"
                placeholder="e.g. immersion, thermocouple…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-muted pl-10 pr-10 py-3 text-base placeholder:text-grey focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 [&::-webkit-search-cancel-button]:hidden"
              />
              {searchQuery && (
                <button type="button" onClick={() => setSearchQuery('')} aria-label="Clear search"
                  className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-grey hover:text-accent">
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-10 flex flex-col lg:flex-row gap-0">

        {/* ── Categories ── */}
        <aside aria-label="Product categories" className="lg:w-72 shrink-0 lg:border-r border-muted/40 lg:pr-8 lg:mr-10">
          {/* Desktop: list */}
          <div className="hidden lg:block sticky top-[calc(96px+var(--strip))]">
            <h2 className="text-sm font-medium normal-case text-primary mb-3">Categories</h2>
            <ul className="space-y-0.5">
              {[{ slug: '', label: 'All products', count: productsData.length }, ...ALL_CATEGORIES.map((c) => ({ ...c, count: countFor(c.slug) }))].map((c) => {
                const selected = activeCategory === c.slug;
                return (
                  <li key={c.slug || 'all'}>
                    <Link
                      to={categoryLink(c.slug)}
                      aria-current={selected ? 'page' : undefined}
                      className={`w-full text-left px-4 py-2.5 text-base border-l-4 flex justify-between items-start gap-3 transition-colors ${
                        selected ? 'border-accent text-accent bg-accent/5 font-medium' : 'border-transparent text-primary hover:text-accent hover:bg-muted/5'
                      }`}
                    >
                      <span>{c.label}</span>
                      <span className={`text-sm [font-variant-numeric:tabular-nums] ${selected ? 'text-accent' : 'text-grey'}`}>{c.count}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mt-8 p-5 border border-muted/40 border-l-4 border-l-accent">
              <h2 className="text-sm font-medium normal-case text-primary mb-1.5">Need something custom?</h2>
              <p className="text-sm leading-normal">
                All products can be made with J/K type thermocouples and SS316 sheaths, in your sizes.
              </p>
            </div>
          </div>

          {/* Phone/tablet: one scrollable row of chips with full names */}
          <div className="lg:hidden -mx-5 sm:-mx-8 px-5 sm:px-8 mb-6 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Filter by category">
            <Link to={categoryLink('')} aria-current={activeCategory === '' ? 'page' : undefined} className={chip(activeCategory === '')}>
              All <span className={activeCategory === '' ? 'text-white/90 text-sm' : 'text-grey text-sm'}>{productsData.length}</span>
            </Link>
            {ALL_CATEGORIES.map((c) => (
              <Link key={c.slug} to={categoryLink(c.slug)} aria-current={activeCategory === c.slug ? 'page' : undefined} className={chip(activeCategory === c.slug)}>
                {c.label} <span className={activeCategory === c.slug ? 'text-white/90 text-sm' : 'text-grey text-sm'}>{countFor(c.slug)}</span>
              </Link>
            ))}
          </div>
        </aside>

        {/* ── Results ── */}
        <section aria-labelledby="results-heading" className="flex-1 min-w-0">
          <div className="mb-6 pb-4 border-b border-muted/40">
            <h2 id="results-heading" className="text-2xl font-heading font-light normal-case text-primary">
              {activeCat ? activeCat.label : 'All products'}
            </h2>
            {activeCat?.desc && <p className="mt-1 text-base leading-normal max-w-prose">{activeCat.desc}</p>}
            <p className="mt-2 text-sm text-grey" aria-live="polite">
              {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
              {searchQuery && <> matching “{searchQuery}”</>}
            </p>
          </div>

          {/* Screen-reader confirmation when something is added */}
          <p className="sr-only" aria-live="polite">{announcement}</p>

          {filtered.length === 0 ? (
            <div className="py-16 px-6 border border-dashed border-muted text-center">
              <h3 className="text-xl font-heading font-light normal-case text-primary mb-2">No products match{searchQuery ? ` “${searchQuery}”` : ''}</h3>
              <p className="text-base mb-6">Try a shorter word, or look in all categories. We also build heaters to your drawing.</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button type="button" onClick={() => updateParams({ q: '', category: '' })}
                  className="min-h-11 px-5 bg-accent text-white text-base font-medium hover:bg-accent-dark transition-colors">
                  Show all products
                </button>
                <a href={whatsappLink(`Hi Indus Heaters, I'm looking for${searchQuery ? ` "${searchQuery}"` : ' a heater'}. Can you help?`)} target="_blank" rel="noopener noreferrer"
                  className="min-h-11 px-5 inline-flex items-center justify-center gap-2 border border-muted text-base hover:border-accent hover:text-accent transition-colors">
                  <WhatsAppIcon className="w-5 h-5 text-accent" /> Ask us on WhatsApp
                </a>
              </div>
            </div>
          ) : (
            <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 border-l border-t border-muted/40">
              {filtered.map((product) => {
                const href = `/products/${product.category}/${product.slug}`;
                const added = inList(product.id);
                return (
                  <li key={product.id} className="group bg-white flex flex-col relative border-r border-b border-muted/40 hover:z-10 hover:-translate-y-1 hover:shadow-xl hover:shadow-accent/10 transition-[translate,box-shadow] duration-300">
                    {/* Fixed 4:3 box: the image is absolutely positioned so a tall photo can't stretch it */}
                    <div className="relative aspect-[4/3] shrink-0 overflow-hidden bg-white border-b border-muted/40">
                      <img
                        src={product.images[0]}
                        alt=""
                        width="400"
                        height="300"
                        loading="lazy"
                        className="absolute inset-0 w-full h-full p-5 object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-5 flex flex-col flex-1">
                      {!activeCat && <div className="text-sm text-accent mb-1">{product.categoryLabel}</div>}
                      <h3 className="text-lg font-medium normal-case text-primary leading-snug text-balance">
                        {/* The link covers the whole card (after:inset-0), so anywhere on the card opens the product */}
                        <Link to={href} className="group-hover:text-accent transition-colors focus-visible:outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:outline-2 focus-visible:after:outline-accent focus-visible:after:outline-offset-[-2px] focus-visible:after:outline">
                          {product.name}
                        </Link>
                      </h3>

                      {/* One muted line of key specs; full list on hover and on the product page */}
                      {product.specs?.length > 0 && specLine(product.specs) ? (
                        <p className="mt-1.5 text-[13px] tracking-[0.02em] text-grey truncate" title={specText(product.specs)}>
                          {specLine(product.specs)}
                        </p>
                      ) : product.shortDescription && (
                        <p className="mt-2 text-sm leading-normal line-clamp-2">{product.shortDescription}</p>
                      )}

                      <div className="mt-auto pt-4 relative z-10 flex items-center gap-2">
                        <AnimatePresence mode="wait" initial={false}>
                          {justAdded === product.id ? (
                            <motion.span
                              key="added"
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="inline-flex items-center gap-2 min-h-11 px-4 bg-accent text-white text-sm font-medium"
                            >
                              <motion.span
                                initial={{ scale: 0, rotate: -45 }}
                                animate={{ scale: 1, rotate: 0 }}
                                transition={{ type: 'spring', stiffness: 500, damping: 18, delay: 0.05 }}
                                className="inline-flex"
                              >
                                <Check className="w-4 h-4" aria-hidden="true" />
                              </motion.span>
                              Added
                            </motion.span>
                          ) : added ? (
                            <motion.span key="inlist" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="inline-flex">
                              <Link to="/enquiry" className="inline-flex items-center gap-2 min-h-11 px-4 border border-accent text-accent text-sm font-medium hover:bg-accent hover:text-white transition-colors">
                                <Check className="w-4 h-4" aria-hidden="true" /> In your list · View
                              </Link>
                            </motion.span>
                          ) : (
                            <motion.button
                              key="add"
                              type="button"
                              onClick={() => handleAdd(product)}
                              whileTap={{ scale: 0.95 }}
                              exit={{ opacity: 0, scale: 0.95 }}
                              transition={{ duration: 0.15 }}
                              className="inline-flex items-center gap-2 min-h-11 px-4 bg-accent text-white text-sm font-medium hover:bg-accent-dark transition-colors"
                              aria-label={`Add ${product.name} to enquiry`}
                            >
                              <ClipboardList className="w-4 h-4" aria-hidden="true" /> Add to enquiry
                            </motion.button>
                          )}
                        </AnimatePresence>
                        <SaveButton product={product} />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
