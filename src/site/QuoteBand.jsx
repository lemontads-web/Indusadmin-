import { useLocation } from 'react-router-dom';
import { Button } from '@astryxdesign/core/Button';
import Title from './Title';
import { COMPANY, telHref } from '../data/company';

// Closing banner on every page except the quote pages
export default function QuoteBand() {
  const { pathname } = useLocation();
  if (pathname.startsWith('/enquiry')) return null;
  return (
    <section className="il-close il-on-blue" aria-label="Get a quote">
      <div>
        <Title><span>Can’t find what you need? </span><span>We build to your drawing.</span></Title>
        <p className="il-lead">Tell us the machine and what it has to heat, or send a drawing or photo. You get a price within one working day.</p>
      </div>
      <div className="il-actions">
        <Button label="Request a quote" variant="secondary" size="lg" href="/enquiry" />
        <Button label={`Call ${COMPANY.phone}`} variant="secondary" size="lg" href={telHref(COMPANY.phone)} />
      </div>
    </section>
  );
}
