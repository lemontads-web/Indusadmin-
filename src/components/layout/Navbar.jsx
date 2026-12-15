import { Link, NavLink, useLocation } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCartStore } from '../../store/useCartStore';
import { ClipboardList, Menu, X, ChevronDown, Heart } from 'lucide-react';
import { useSavedStore } from '../../store/useSavedStore';
import { useCatalogue } from '../../data/catalogueContext';
import finalLogo from '../../assets/logo-blue.png';
import EnquiryBadge from '../EnquiryBadge';


const Navbar = ({ strip = null }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const location = useLocation();
  const totalCount = useCartStore((state) => state.getTotalCount());
  const savedCount = useSavedStore((state) => state.items.length);
  const { products, categories: allCategories } = useCatalogue();
  const categories = allCategories.filter((c) => products.some((p) => p.category === c.slug));
  const productsMenuRef = useRef(null);

  // Products menu: close on Escape or when focus / clicks leave it
  // Phone menu: freeze the page behind it and close on Escape (links close it on tap)
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') setMobileOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = previous; document.removeEventListener('keydown', onKey); };
  }, [mobileOpen]);

  useEffect(() => {
    if (!productsOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') { setProductsOpen(false); productsMenuRef.current?.querySelector('button')?.focus(); } };
    const onPointer = (e) => { if (!productsMenuRef.current?.contains(e.target)) setProductsOpen(false); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onPointer); };
  }, [productsOpen]);

  return (
    <>
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#04070f]/75 backdrop-blur-xl backdrop-saturate-150 border-b border-[#1F7BFF]/30 shadow-[0_8px_30px_-12px_rgba(31,123,255,0.45)]">
      {strip}
      {/* Top accent line */}
      <div className="h-[3px] bg-brand w-full" />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 h-[72px] md:h-20 flex items-center justify-between gap-4">

        {/* Logo */}
        <Link to="/" className="flex items-center min-w-0 group py-1" onClick={() => setMobileOpen(false)}>
          <img
            src={finalLogo}
            alt="Indus Heaters – home"
            width="1460"
            height="202"
            className="h-9 sm:h-11 md:h-14 brightness-0 invert w-auto object-contain max-w-[180px] sm:max-w-[240px]"
          />
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-0">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `px-5 h-16 flex items-center font-heading text-base font-normal border-b-[3px] transition-colors ${
                isActive
                  ? 'border-accent text-accent'
                  : 'border-transparent text-primary hover:text-accent'
              }`
            }
          >
            Home
          </NavLink>

          {/* Products Dropdown */}
          <div
            ref={productsMenuRef}
            className="relative"
            onMouseEnter={() => setProductsOpen(true)}
            onMouseLeave={() => setProductsOpen(false)}
            onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setProductsOpen(false); }}
          >
            <button
              type="button"
              aria-expanded={productsOpen}
              aria-controls="products-menu"
              onClick={() => setProductsOpen((open) => !open)}
              className={`px-5 h-16 flex items-center gap-1 font-heading text-base font-normal border-b-[3px] transition-colors ${
              productsOpen || location.pathname.startsWith('/products') ? 'border-accent text-accent' : 'border-transparent text-primary hover:text-accent'
            }`}>
              Products <ChevronDown aria-hidden="true" className={`w-3 h-3 transition-transform ${productsOpen ? 'rotate-180' : ''}`} />
            </button>

            {productsOpen && (
              <div id="products-menu" className="absolute top-full left-0 w-64 bg-white border border-muted/40 border-t-2 border-t-accent shadow-md z-50">
                {categories.map((cat) => (
                  <Link
                    key={cat.slug}
                    to={`/products?category=${cat.slug}`}
                    onClick={() => setProductsOpen(false)}
                    className="block px-5 py-3 text-sm text-primary hover:bg-muted/5 hover:text-accent border-b border-muted/15 last:border-0 font-body transition-colors"
                  >
                    {cat.label}
                  </Link>
                ))}
                <Link to="/products" onClick={() => setProductsOpen(false)} className="block px-5 py-3 text-sm font-light text-accent bg-accent/5 hover:bg-accent hover:text-white transition-colors font-heading">
                  View All Products
                </Link>
              </div>
            )}
          </div>

          {[['/about', 'About'], ['/contact', 'Contact']].map(([path, label]) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `px-5 h-16 flex items-center font-heading text-base font-normal border-b-[3px] transition-colors ${
                  isActive
                    ? 'border-accent text-accent'
                    : 'border-transparent text-primary hover:text-accent'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-2">
          {/* Saved products (wishlist) */}
          <Link
            to="/saved"
            aria-label={savedCount > 0 ? `Saved products, ${savedCount}` : 'Saved products'}
            title="Saved products"
            className="relative flex items-center justify-center w-9 h-9 border border-muted/40 text-primary hover:border-accent hover:text-accent transition-colors"
          >
            <Heart className={`w-4 h-4 ${savedCount > 0 ? 'fill-accent text-accent' : ''}`} aria-hidden="true" />
            {savedCount > 0 && (
              <span className="absolute -top-2 -right-2 min-w-5 h-5 px-1 bg-accent text-white text-[11px] leading-5 text-center [font-variant-numeric:tabular-nums]" aria-hidden="true">
                {savedCount}
              </span>
            )}
          </Link>
          <Link
            to="/enquiry"
            aria-label={totalCount > 0 ? `Enquiry list, ${totalCount} ${totalCount === 1 ? 'product' : 'products'}` : 'Enquiry list'}
            className="relative flex items-center gap-2 bg-accent text-white px-4 h-9 font-heading text-sm font-light hover:bg-accent-dark transition-colors"
          >
            <ClipboardList className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Enquiry</span>
            <EnquiryBadge count={totalCount} />
          </Link>

          <button
            className="md:hidden p-2 text-primary"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
      {mobileOpen && (
        <motion.div
          className="md:hidden border-t border-muted/15 bg-white/90 backdrop-blur-xl shadow-lg shadow-black/5"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          {[['/', 'Home'], ['/products', 'Products'], ['/about', 'About'], ['/contact', 'Contact'], ['/saved', `Saved products${savedCount ? ` (${savedCount})` : ''}`], ['/enquiry', 'Send Enquiry']].map(([path, label]) => (
            <Link
              key={path}
              to={path}
              onClick={() => setMobileOpen(false)}
              className="block px-6 py-4 text-base text-primary border-b border-muted/15 hover:text-accent hover:bg-muted/5 transition-colors"
            >
              {label}
            </Link>
          ))}
        </motion.div>
      )}
      </AnimatePresence>
    </nav>

    {/* Frosted glass over the page while the phone menu is open; tap it to close */}
    <AnimatePresence>
      {mobileOpen && (
        <motion.div
          className="md:hidden fixed inset-0 z-40 bg-white/30 backdrop-blur-md"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        />
      )}
    </AnimatePresence>
    </>
  );
};

export default Navbar;
