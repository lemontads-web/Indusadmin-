import { Link } from 'react-router-dom';
import { MapPin, Mail, Phone, Navigation } from 'lucide-react';
import WhatsAppIcon from '../WhatsAppIcon';
import { COMPANY, directionsUrl, telHref } from '../../data/company';
import { whatsappLink } from '../../utils/whatsapp';
import { useCatalogue } from '../../data/catalogueContext';
import finalLogo from '../../assets/logo-blue.png';


const Footer = () => {
  const { products, categories } = useCatalogue();
  const footerCategories = categories.filter((c) => products.some((p) => p.category === c.slug));
  return (
    <footer className="footer-dark surface-ink text-white border-t-4 border-brand font-heading font-light">

      {/* Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-16 pb-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 border-b border-muted/15">

        {/* Brand */}
        <div>
          <div className="mb-5">
            <img src={finalLogo} alt="Indus Heaters" width="1460" height="202" loading="lazy" className="h-12 w-auto object-contain bg-white px-3 py-2 shadow-lg shadow-black/30" />
          </div>
          <p className="text-primary text-sm leading-normal mb-5 font-normal">
            Industrial heater manufacturer in Chennai since 2002. Custom heating elements for plastic, packaging, rubber and engineering industries.
          </p>
          <div className="text-sm text-accent">
            Engineered to heat. Built to perform.
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h2 className="text-base font-medium normal-case text-primary mb-4 pb-3 border-b border-muted/40">Quick links</h2>
          <div className="flex flex-col gap-3">
            {[['/', 'Home'], ['/products', 'All products'], ['/about', 'About us'], ['/contact', 'Contact'], ['/enquiry', 'Request a quote']].map(([path, label]) => (
              <Link key={path} to={path} className="text-sm text-primary hover:text-accent transition-colors inline-block font-normal">
                {label}
              </Link>
            ))}
          </div>
        </div>

        {/* Products */}
        <div>
          <h2 className="text-base font-medium normal-case text-primary mb-4 pb-3 border-b border-muted/40">Products</h2>
          <div className="flex flex-col gap-3">
            {footerCategories.map(cat => (
              <Link key={cat.slug} to={`/products?category=${cat.slug}`} className="text-sm text-primary hover:text-accent transition-colors inline-block font-normal">
                {cat.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Locations */}
        <div>
          <h2 className="text-base font-medium normal-case text-primary mb-4 pb-3 border-b border-muted/40">Locations</h2>
          <div className="flex flex-col gap-4">
            {COMPANY.locations.map((loc) => (
              <div key={loc.key} className="flex gap-3 text-sm text-primary font-normal">
                <MapPin className="w-4 h-4 text-accent mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-primary font-medium text-sm mb-0.5">{loc.shortTitle}</div>
                  <div className="text-sm text-primary">{loc.area}</div>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    {loc.phone && (
                      <a href={telHref(loc.phone)} className="inline-flex items-center gap-1.5 hover:text-accent">
                        <Phone className="w-3.5 h-3.5" aria-hidden="true" /> {loc.phone}
                      </a>
                    )}
                    <a href={directionsUrl(loc)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-accent hover:underline" aria-label={`Directions to ${loc.title} (opens Google Maps)`}>
                      <Navigation className="w-3.5 h-3.5" aria-hidden="true" /> Directions
                    </a>
                  </div>
                </div>
              </div>
            ))}
            <a href={whatsappLink('Hi Indus Heaters, I have an enquiry.')} target="_blank" rel="noopener noreferrer" className="flex gap-3 text-sm text-primary font-normal hover:text-accent">
              <WhatsAppIcon className="w-4 h-4 text-accent mt-0.5 shrink-0" />
              <span>WhatsApp {COMPANY.whatsappDisplay}</span>
            </a>
            <a href={`mailto:${COMPANY.email}`} className="flex gap-3 text-sm text-primary font-normal hover:text-accent">
              <Mail className="w-4 h-4 text-accent mt-0.5 shrink-0" aria-hidden="true" />
              <span>{COMPANY.email}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      {/* Extra bottom space on phones so the floating WhatsApp button doesn't cover this line */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-5 pb-20 sm:pb-5 flex flex-col sm:flex-row justify-between items-center gap-3">
        <p className="text-xs text-primary">© {new Date().getFullYear()} Indus Heaters Private Limited. All rights reserved.</p>
        <div className="flex gap-6 text-xs text-primary">
          <Link to="/privacy" className="hover:text-accent transition-colors">Privacy Policy</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
