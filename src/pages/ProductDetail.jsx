import { useParams, Link, Navigate } from 'react-router-dom';
import SaveButton from '../components/SaveButton';
import { useCatalogue } from '../data/catalogueContext';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCartStore } from '../store/useCartStore';
import { ClipboardList, Check, ChevronRight, ChevronLeft, Plus, Minus } from 'lucide-react';
import WhatsAppIcon from '../components/WhatsAppIcon';
import { whatsappLink, productEnquiryMessage } from '../utils/whatsapp';
import { SIZE_FIELDS } from '../data/sizeFields';


const inputClass = 'w-full border border-muted bg-white px-3 py-2.5 text-base text-primary placeholder:text-grey focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/30';

export default function ProductDetail() {
  const { productSlug, categorySlug } = useParams();
  const { products: productsData, categories, loaded } = useCatalogue();
  const product = productsData.find(p => p.slug === productSlug);
  const addItem = useCartStore(state => state.addItem);
  const listCount = useCartStore(state => state.items.length);
  const [quantity, setQuantity] = useState(1);
  const [requirements, setRequirements] = useState({});
  const [justAdded, setJustAdded] = useState(false);
  const [flash, setFlash] = useState(false); // button shows "Added" tick briefly
  const [activeImage, setActiveImage] = useState(0);
  const [shownSlug, setShownSlug] = useState(productSlug);
  if (shownSlug !== productSlug) {
    // Opening another product: start fresh
    setShownSlug(productSlug);
    setActiveImage(0);
    setQuantity(1);
    setRequirements({});
    setJustAdded(false);
  }

  // Page title + meta tags so search engines and browser tabs show the product name and common keywords
  useEffect(() => {
    if (!product) return undefined;
    const previousTitle = document.title;
    document.title = product.seoTitle || `${product.name} | ${product.categoryLabel} | Indus Heaters`;
    const setMeta = (name, content) => {
      let tag = document.querySelector(`meta[name="${name}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute('name', name);
        document.head.appendChild(tag);
      }
      const previous = tag.getAttribute('content');
      tag.setAttribute('content', content);
      return () => (previous === null ? tag.remove() : tag.setAttribute('content', previous));
    };
    const restoreDescription = setMeta('description', product.seoDescription || `${product.name} by Indus Heaters, Chennai. ${product.shortDescription}`);
    const restoreKeywords = setMeta('keywords', [product.name, product.categoryLabel, ...(product.keywords || [])].join(', '));
    return () => {
      document.title = previousTitle;
      restoreDescription();
      restoreKeywords();
    };
  }, [product]);

  useEffect(() => {
    if (!flash) return undefined;
    const t = setTimeout(() => setFlash(false), 1400);
    return () => clearTimeout(t);
  }, [flash]);

  if (!product && !loaded) {
    // A product added in the admin panel may not be in the built-in data yet — wait for live data
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-white" role="status" aria-label="Loading product">
        <div className="flex gap-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="w-2 h-2 bg-accent motion-safe:animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </div>
      </div>
    );
  }

  if (!product && categories.some((c) => c.slug === categorySlug)) {
    // Old product address (e.g. before products were split) → show its category instead
    return <Navigate to={`/products?category=${categorySlug}`} replace />;
  }

  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-white text-primary px-5 text-center">
        <h1 className="font-heading text-4xl font-light mb-3 text-primary">Product not found</h1>
        <p className="mb-8 text-base">This product may have been renamed or removed.</p>
        <Link to="/products" className="bg-accent text-white px-8 py-3 text-base font-medium hover:bg-accent-dark transition-colors">
          Browse all products
        </Link>
      </div>
    );
  }

  // The box may be empty while typing; anything below 1 counts as 1
  const qty = Math.max(1, Number(quantity) || 1);

  const handleAdd = () => {
    const filled = Object.fromEntries(Object.entries(requirements).filter(([, v]) => String(v).trim()));
    addItem(product, { quantity: qty, measurements: filled });
    setJustAdded(true);
    setFlash(true);
    // Clear the boxes so a second version (different size) can be added separately
    setQuantity(1);
    setRequirements({});
  };

  const related = (product.relatedProducts || [])
    .map((slug) => productsData.find((p) => p.slug === slug))
    .filter(Boolean)
    .slice(0, 3);

  const mainImage = product.images[activeImage] || product.images[0];

  return (
    <div className="bg-white text-primary">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">

        {/* Breadcrumb: full trail on desktop, one "back to category" link on phones */}
        <nav aria-label="Breadcrumb" className="py-4 text-sm">
          <Link to={`/products?category=${product.category}`} className="sm:hidden inline-flex items-center gap-1 text-accent hover:text-accent-dark">
            <ChevronLeft className="w-4 h-4" aria-hidden="true" /> {product.categoryLabel}
          </Link>
          <ol className="hidden sm:flex items-center gap-2 flex-wrap">
            <li><Link to="/" className="hover:text-accent">Home</Link></li>
            <li aria-hidden="true"><ChevronRight className="w-3.5 h-3.5 text-grey" /></li>
            <li><Link to="/products" className="hover:text-accent">Products</Link></li>
            <li aria-hidden="true"><ChevronRight className="w-3.5 h-3.5 text-grey" /></li>
            <li><Link to={`/products?category=${product.category}`} className="hover:text-accent">{product.categoryLabel}</Link></li>
            <li aria-hidden="true"><ChevronRight className="w-3.5 h-3.5 text-grey" /></li>
            <li aria-current="page" className="text-grey">{product.name}</li>
          </ol>
        </nav>

        {/* Name + photo + enquiry box. Phone order: name, photo, box. Desktop: photo left, name and box right. */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-x-12 lg:gap-y-6 pb-12 border-b border-muted/40">

          <header className="lg:col-start-8 lg:col-span-5 lg:row-start-1">
            <Link to={`/products?category=${product.category}`} className="hidden sm:inline text-sm text-accent hover:text-accent-dark">{product.categoryLabel}</Link>
            <h1 className="mt-1 font-heading text-3xl sm:text-4xl font-light text-primary normal-case text-balance">{product.name}</h1>
            {product.shortDescription && <p className="mt-3 text-base leading-[1.45] max-w-prose">{product.shortDescription}</p>}
          </header>

          {/* Photos */}
          <div className="lg:col-start-1 lg:col-span-7 lg:row-start-1 lg:row-span-2">
            <div className="lg:sticky lg:top-[calc(96px+var(--strip))]">
              <div className="border border-muted/40 bg-white flex items-center justify-center p-4 sm:p-8 h-[42vh] min-h-[240px] lg:h-[60vh]">
                <img
                  key={mainImage}
                  src={mainImage}
                  alt={product.images.length > 1 ? `${product.name}, photo ${activeImage + 1} of ${product.images.length}` : product.name}
                  fetchPriority="high"
                  width="800"
                  height="600"
                  className="max-w-full max-h-full object-contain"
                />
              </div>
              {product.images.length > 1 && (
                <ul className="flex gap-2 overflow-x-auto pt-3" aria-label={`${product.name} photos`}>
                  {product.images.map((src, i) => (
                    <li key={src}>
                      <button
                        type="button"
                        onClick={() => setActiveImage(i)}
                        aria-label={`Show photo ${i + 1} of ${product.images.length}`}
                        aria-pressed={i === activeImage}
                        className={`shrink-0 w-20 h-16 sm:w-24 sm:h-20 bg-white border-2 p-1.5 transition-colors ${
                          i === activeImage ? 'border-accent' : 'border-muted/40 hover:border-accent'
                        }`}
                      >
                        <img src={src} alt="" width="96" height="80" className="w-full h-full object-contain" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Enquiry box: options first, then the button */}
          <section aria-labelledby="your-requirements" className="lg:col-start-8 lg:col-span-5 lg:row-start-2 border border-muted/40 bg-white">
            <h2 id="your-requirements" className="px-5 py-4 border-b border-muted/40 bg-muted/5 text-lg font-medium normal-case text-primary">
              Your requirements
            </h2>
            <div className="p-5 space-y-5">
              <div>
                <label htmlFor="pd-qty" className="block text-sm font-medium mb-1.5">Quantity</label>
                <div className="flex items-center w-fit border border-muted">
                  <button type="button" onClick={() => setQuantity(Math.max(1, qty - 1))}
                    className="w-11 h-11 flex items-center justify-center hover:bg-accent hover:text-white transition-colors" aria-label="Decrease quantity">
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <input id="pd-qty" type="number" inputMode="numeric" min="1" value={quantity}
                    onChange={(e) => setQuantity(e.target.value.replace(/\D/g, ''))}
                    onBlur={() => setQuantity(qty)}
                    className="w-16 h-11 text-center text-base border-x border-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 [font-variant-numeric:tabular-nums]" />
                  <button type="button" onClick={() => setQuantity(qty + 1)}
                    className="w-11 h-11 flex items-center justify-center hover:bg-accent hover:text-white transition-colors" aria-label="Increase quantity">
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <fieldset>
                <legend className="text-sm font-medium mb-1">Custom size <span className="font-normal text-grey">(optional)</span></legend>
                <p className="text-sm text-grey mb-3">Leave blank if you're not sure — we'll ask.</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {SIZE_FIELDS.map((field, i) => (
                    <div key={field.key}>
                      <label htmlFor={`pd-size-${i}`} className="block text-sm mb-1">{field.label}</label>
                      <div className="relative">
                        <input id={`pd-size-${i}`} type="text" inputMode="decimal" autoComplete="off" value={requirements[field.key] || ''}
                          onChange={(e) => setRequirements((r) => ({ ...r, [field.key]: e.target.value }))}
                          placeholder={field.placeholder} aria-describedby={`pd-size-unit-${i}`} className={`${inputClass} pr-11`} />
                        <span id={`pd-size-unit-${i}`} className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-grey pointer-events-none">{field.unit}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-sm text-grey">You can attach drawings or photos when you send the enquiry.</p>
              </fieldset>

              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                {/* Add to enquiry + Save (heart) side by side, also on phones */}
                <div className="flex gap-2 flex-[2] min-w-0">
                <motion.button type="button" onClick={handleAdd} whileTap={{ scale: 0.97 }}
                  className="flex-1 inline-flex items-center justify-center gap-2 min-h-12 px-5 bg-accent text-white text-base font-medium hover:bg-accent-dark transition-colors overflow-hidden">
                  <AnimatePresence mode="wait" initial={false}>
                    {flash ? (
                      <motion.span key="added" className="inline-flex items-center gap-2"
                        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
                        <motion.span className="inline-flex" initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }}
                          transition={{ type: 'spring', stiffness: 500, damping: 18, delay: 0.05 }}>
                          <Check className="w-5 h-5" aria-hidden="true" />
                        </motion.span>
                        Added
                      </motion.span>
                    ) : (
                      <motion.span key="add" className="inline-flex items-center gap-2"
                        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
                        <ClipboardList className="w-5 h-5" aria-hidden="true" /> Add to enquiry
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
                <SaveButton product={product} size="lg" />
                </div>
                <a href={whatsappLink(productEnquiryMessage({ product, quantity: qty, measurements: requirements, url: window.location.href }))}
                  target="_blank" rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 min-h-12 px-5 border border-muted text-primary text-base whitespace-nowrap hover:border-accent hover:text-accent transition-colors">
                  <WhatsAppIcon className="w-5 h-5 text-accent" /> Ask on WhatsApp
                </a>
              </div>

              <div aria-live="polite">
                {justAdded && (
                  <motion.div className="border-l-4 border-accent bg-accent/5 px-4 py-3"
                    initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: 'easeOut' }}>
                    <p className="flex items-center gap-2 text-base font-medium text-primary">
                      <Check className="w-5 h-5 text-accent" aria-hidden="true" /> Added to your enquiry list
                    </p>
                    <p className="mt-1 text-sm">
                      {listCount} {listCount === 1 ? 'product' : 'products'} in your list. Add another size above, or:
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Link to="/enquiry" className="inline-flex items-center min-h-11 px-4 bg-accent text-white text-sm font-medium hover:bg-accent-dark transition-colors">
                        View enquiry list
                      </Link>
                      <Link to={`/products?category=${product.category}`} className="inline-flex items-center min-h-11 px-4 border border-muted text-sm hover:border-accent hover:text-accent transition-colors">
                        Keep browsing {product.categoryLabel.toLowerCase()}
                      </Link>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 py-12 border-b border-muted/40">
          <div className="lg:col-span-7 space-y-10">
            {product.fullDescription && (
              <section aria-labelledby="pd-about">
                <h2 id="pd-about" className="text-2xl font-heading font-light normal-case text-primary mb-3">About this product</h2>
                <p className="text-base leading-[1.6] max-w-prose">{product.fullDescription}</p>
              </section>
            )}

            {product.specs?.length > 0 && (
              <section aria-labelledby="pd-specs">
                <h2 id="pd-specs" className="text-2xl font-heading font-light normal-case text-primary mb-3">Specifications</h2>
                <table className="w-full text-base border-collapse border border-muted/40">
                  <tbody>
                    {product.specs.map((spec, i) => (
                      <tr key={i} className="border-b border-muted/40 last:border-0">
                        <th scope="row" className="py-3 px-4 text-left align-top font-normal text-grey w-2/5 bg-muted/5">{spec.label}</th>
                        <td className="py-3 px-4 font-medium text-primary">{spec.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}
          </div>

          <div className="lg:col-span-5 space-y-10">
            {product.features.length > 0 && (
              <section aria-labelledby="pd-features">
                <h2 id="pd-features" className="text-2xl font-heading font-light normal-case text-primary mb-3">Features</h2>
                <ul className="space-y-2.5">
                  {product.features.map((feature, i) => (
                    <li key={i} className="flex gap-3 text-base leading-[1.45]">
                      <span className="mt-2 w-1.5 h-1.5 bg-accent shrink-0" aria-hidden="true" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {product.applications.length > 0 && (
              <section aria-labelledby="pd-uses">
                <h2 id="pd-uses" className="text-2xl font-heading font-light normal-case text-primary mb-3">Used in</h2>
                <ul className="flex flex-wrap gap-2">
                  {product.applications.map((app, i) => (
                    <li key={i} className="px-3 py-1.5 border border-muted/40 bg-muted/5 text-sm">{app}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section aria-labelledby="pd-related" className="py-12">
            <h2 id="pd-related" className="text-2xl font-heading font-light normal-case text-primary mb-6">Related products</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-0 border border-muted/40">
              {related.map((rel) => (
                <Link
                  key={rel.slug}
                  to={`/products/${rel.category}/${rel.slug}`}
                  className="group border-b sm:border-b-0 sm:border-r border-muted/40 last:border-0 p-6 hover:bg-muted/5 transition-colors flex flex-col items-center text-center"
                >
                  <img src={rel.images[0]} alt="" width="96" height="96" loading="lazy" className="w-24 h-24 object-contain mb-4" />
                  <div className="text-sm text-accent mb-1">{rel.categoryLabel}</div>
                  <div className="text-lg text-primary group-hover:text-accent transition-colors">{rel.name}</div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
