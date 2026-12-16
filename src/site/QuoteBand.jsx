import { useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@astryxdesign/core/Button';
import RouterLink from './RouterLink';
import { COMPANY, telHref } from '../data/company';

// Closing section on every page except the enquiry pages: help by phone on
// white, cut against one big blue wedge that links to the quote form.
export default function QuoteBand() {
  const { pathname } = useLocation();
  if (pathname.startsWith('/enquiry')) return null;
  return (
    <section className="il-close" aria-label="Get a quote">
      <div className="il-close-help">
        <h2 className="il-h2">Not sure what you need?</h2>
        <p className="il-lead">Tell us the machine and what it has to heat. Our engineers will suggest the right heater.</p>
        <Button label={`Call ${COMPANY.phone}`} variant="secondary" size="lg" href={telHref(COMPANY.phone)} />
      </div>
      <RouterLink href="/enquiry" className="il-wedge">
        <span className="il-h2">Send us your drawing</span>
        <span className="il-wedge-foot">
          <span>Request a quote. You get a price within one working day.</span>
          <span className="il-round" aria-hidden="true"><ArrowRight size={24} /></span>
        </span>
      </RouterLink>
    </section>
  );
}
