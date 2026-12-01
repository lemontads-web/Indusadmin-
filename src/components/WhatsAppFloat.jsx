import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import WhatsAppIcon from './WhatsAppIcon';
import { whatsappLink } from '../utils/whatsapp';

// Small floating "chat on WhatsApp" button, bottom-right on every page.
// On phones it appears once the visitor scrolls a little, so it never covers
// the first screen's buttons (e.g. "Request a quote" in the home hero).
export default function WhatsAppFloat() {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 320);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  const message = pathname.startsWith('/products/')
    ? `Hi Indus Heaters, I have a question about this product: ${window.location.href}`
    : 'Hi Indus Heaters, I have an enquiry.';

  return (
    <a
      href={whatsappLink(message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Indus Heaters on WhatsApp"
      className={`group fixed bottom-5 right-5 z-40 items-center gap-2 bg-white text-primary border border-muted/40 shadow-md shadow-black/5 h-12 px-3.5 hover:bg-accent hover:text-white hover:border-accent transition-colors duration-200 ${
        scrolled ? 'flex' : 'hidden sm:flex'
      }`}
    >
      <WhatsAppIcon className="w-5 h-5 text-accent group-hover:text-white transition-colors" />
      <span className="hidden sm:inline font-heading font-light text-sm">WhatsApp</span>
    </a>
  );
}
