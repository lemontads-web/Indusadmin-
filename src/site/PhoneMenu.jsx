import { useEffect, useRef } from 'react';
import RouterLink from './RouterLink';
import { COMPANY, telHref } from '../data/company';
import { whatsappLink } from '../utils/whatsapp';

// The phone menu (.il-menu in site.css): the whole screen on a phone, a panel
// on the right on a tablet. Its bar sits exactly over the page's own bar, so
// only the word "Menu" seems to change to "Close". A native dialog: the
// browser keeps focus inside, closes it with Esc and returns focus after.
// Loaded only when someone first opens it.
export default function PhoneMenu({ isOpen, onOpenChange, logo, pathname, pages, categories, savedCount, enquiryCount }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (isOpen && !el.open) el.showModal();
    if (!isOpen && el.open) el.close();
  }, [isOpen]);

  const close = () => onOpenChange(false);
  // A link to the page you are on (another heater type, say) must close it too
  const onClick = (e) => { if (e.target === ref.current || e.target.closest('a')) close(); };
  const current = (path) => ((path === '/' ? pathname === '/' : pathname.startsWith(path)) ? 'page' : undefined);

  return (
    <dialog ref={ref} className="il-menu" aria-label="Menu" onClose={close} onClick={onClick}>
      <div className="il-menu-body">
        <div className="il-menu-bar">
          {logo}
          <button type="button" className="il-menu-close" onClick={close}>Close</button>
        </div>
        <nav aria-label="Menu" className="il-menu-scroll">
          <ul className="il-menu-pages">
            {pages.map(([path, label]) => (
              <li key={path}><RouterLink href={path} aria-current={current(path)}>{label}</RouterLink></li>
            ))}
            {savedCount > 0 && <li><RouterLink href="/saved" aria-current={current('/saved')}>Saved ({savedCount})</RouterLink></li>}
          </ul>
          <h2>Our heaters</h2>
          <ul className="il-menu-types">
            {categories.map((c) => (
              <li key={c.slug}><RouterLink href={`/products?category=${c.slug}`}>{c.label}</RouterLink></li>
            ))}
          </ul>
        </nav>
        <div className="il-menu-end">
          <RouterLink href="/enquiry" className="is-main">Get a quote{enquiryCount > 0 && ` (${enquiryCount})`}</RouterLink>
          <a href={telHref(COMPANY.phone)} aria-label={`Call ${COMPANY.phone}`}>Call us</a>
          <a href={whatsappLink('Hi Indus Heaters, I have an enquiry.')} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        </div>
      </div>
    </dialog>
  );
}
