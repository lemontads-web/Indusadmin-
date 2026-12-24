import { VStack } from '@astryxdesign/core/Layout';
import { Link } from '@astryxdesign/core/Link';
import Band from '../../site/Band';
import { COMPANY, directionsUrl, telHref } from '../../data/company';
import { whatsappLink } from '../../utils/whatsapp';
import logo from '../../assets/logo-blue.png';

const PAGES = [
  ['/products', 'Products'],
  ['/about', 'About us'],
  ['/contact', 'Contact'],
];

// The heading already says "Factories" or "Sales offices", so each place name is kept short.
const PLACES = [
  { title: 'Factories', type: 'Factory', name: (loc) => loc.shortTitle.replace(' — ', ' ') },
  { title: 'Sales offices', type: 'Sales office', name: (loc) => loc.shortTitle.replace('Sales — ', '') },
];

export default function Footer() {
  return (
    <VStack as="footer" className="il-footer">
      <Band padding={10} gap={8} label="Site footer">
        <div className="il-footer-top">
          <img src={logo} alt="Indus Heaters" width="1460" height="202" loading="lazy" className="il-footer-logo" />

          <div className="il-footer-call">
            <p className="il-footer-label">Call us</p>
            <a className="il-footer-phone" href={telHref(COMPANY.phone)}>{COMPANY.phone}</a>
            <div className="il-footer-other">
              <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
              <a href={whatsappLink('Hi Indus Heaters, I have an enquiry.')} target="_blank" rel="noopener noreferrer">
                WhatsApp {COMPANY.whatsappDisplay}
              </a>
            </div>
          </div>

          <nav className="il-footer-pages" aria-label="Pages">
            {PAGES.map(([href, label]) => (
              <Link key={href} href={href} color="primary">{label}</Link>
            ))}
          </nav>
        </div>

        <div className="il-footer-places">
          {PLACES.map((group) => (
            <section key={group.type}>
              <h2>{group.title}</h2>
              <ul>
                {COMPANY.locations.filter((loc) => loc.type === group.type).map((loc) => (
                  <li key={loc.key}>
                    <strong>{group.name(loc)}</strong>
                    <a href={directionsUrl(loc)} target="_blank" rel="noopener noreferrer" aria-label={`${loc.area}: directions to ${loc.title}`}>{loc.area}</a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="il-footer-end">
          <span>© {new Date().getFullYear()} {COMPANY.legalName}</span>
          <Link href="/privacy" type="supporting" color="secondary">Privacy policy</Link>
        </div>
      </Band>
    </VStack>
  );
}
