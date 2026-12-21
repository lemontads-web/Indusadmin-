import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { whatsappLink } from '../utils/whatsapp';

// "WhatsApp us", bottom right. Not on the form pages; on phones only where it covers nothing people
// read or fill in: the product and form pages have their own WhatsApp button,
// and the phone menu always has one.
export default function WhatsAppFloat() {
  const { pathname } = useLocation();
  // Phones: not on the opening screen, where it would cover the buttons and names there
  const [atTop, setAtTop] = useState(true);
  useEffect(() => {
    const check = () => setAtTop(window.scrollY < 300);
    check();
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, []);
  const message = pathname.startsWith('/products/')
    ? `Hi Indus Heaters, I have a question about this product: ${window.location.href}`
    : 'Hi Indus Heaters, I have an enquiry.';
  if (/^\/(contact|enquiry)/.test(pathname)) return null;
  const busy = /^\/(products|saved)/.test(pathname);
  return (
    <a className={`il-wa${busy ? ' is-busy' : ''}${atTop ? ' is-top' : ''}`} href={whatsappLink(message)} target="_blank" rel="noopener noreferrer">WhatsApp us</a>
  );
}
