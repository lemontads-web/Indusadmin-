import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import RouterLink from '../../site/RouterLink';
import { useCartStore } from '../../store/useCartStore';
import { useSavedStore } from '../../store/useSavedStore';
import { useCatalogue } from '../../data/catalogueContext';
import { COMPANY, telHref } from '../../data/company';
import logo from '../../assets/logo-blue.png';

const PhoneMenu = lazy(() => import('../../site/PhoneMenu'));

const PAGES = [
  ['/', 'Home'],
  ['/products', 'Products'],
  ['/about', 'About'],
  ['/contact', 'Contact'],
];

// Logo: 1460 x 202 source, sized in site.css (.il-logo). The original colours, on white.
const Logo = () => (
  <RouterLink href="/" aria-label="Indus Heaters, home">
    <img src={logo} alt="" width="1460" height="202" className="il-logo" />
  </RouterLink>
);

// Top bar, words only: logo on the left page margin, the pages, then the sales
// number, saved products and the quote block, which ends at the right margin.
export default function Navbar({ strip = null }) {
  const { pathname } = useLocation();
  // The phone menu remembers the page it was opened on, so it closes by
  // itself as soon as a link changes the page.
  const [openOn, setOpenOn] = useState(null);
  const [menuUsed, setMenuUsed] = useState(false);
  const menuOpen = openOn === pathname;
  const setMenuOpen = (open) => {
    if (open) setMenuUsed(true);
    setOpenOn(open ? pathname : null);
  };
  const enquiryCount = useCartStore((s) => s.getTotalCount());
  const savedCount = useSavedStore((s) => s.items.length);

  // A small bump on the quote block when something is added (not on page load
  // or removal). CSS .ih-bump, off under reduced motion.
  const bumpRef = useRef(null);
  const lastCount = useRef(enquiryCount);
  useEffect(() => {
    const el = bumpRef.current;
    if (el && enquiryCount > lastCount.current) {
      el.classList.remove('ih-bump');
      void el.offsetWidth; // restart the animation
      el.classList.add('ih-bump');
    }
    lastCount.current = enquiryCount;
  }, [enquiryCount]);
  const { products, categories: allCategories } = useCatalogue();
  const categories = allCategories.filter((c) => products.some((p) => p.category === c.slug));

  const current = (path) => ((path === '/' ? pathname === '/' : pathname.startsWith(path)) ? 'page' : undefined);
  const inList = enquiryCount > 0 ? `, ${enquiryCount} ${enquiryCount === 1 ? 'product' : 'products'} in your list` : '';

  return (
    <header className="il-top">
      {strip}
      <div className="il-bar">
        <Logo />
        <nav aria-label="Main" className="il-nav">
          {PAGES.map(([path, label]) => (
            <RouterLink key={path} href={path} aria-current={current(path)}><span>{label}</span></RouterLink>
          ))}
        </nav>
        <div className="il-bar-end">
          <a className="il-bar-phone" href={telHref(COMPANY.phone)}><span>{COMPANY.phone}</span></a>
          <RouterLink className="il-bar-saved" href="/saved" aria-current={current('/saved')}>
            <span>Saved{savedCount > 0 && ` (${savedCount})`}</span>
          </RouterLink>
          <RouterLink className="il-quote" href="/enquiry" aria-label={`Get a quote${inList}`}>
            <span ref={bumpRef}><span className="il-quote-long">Get a </span>quote{enquiryCount > 0 && ` (${enquiryCount})`}</span>
          </RouterLink>
          <button type="button" className="il-menu-button" aria-haspopup="dialog" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>Menu</button>
        </div>
      </div>
      {menuUsed && (
        <Suspense fallback={null}>
          <PhoneMenu
            isOpen={menuOpen}
            onOpenChange={setMenuOpen}
            header={<Logo />}
            pathname={pathname}
            pages={PAGES}
            categories={categories}
            savedCount={savedCount}
            enquiryCount={enquiryCount}
          />
        </Suspense>
      )}
    </header>
  );
}
