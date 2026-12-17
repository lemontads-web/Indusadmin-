import { Navigate, useLocation } from 'react-router-dom';
import { Button } from '@astryxdesign/core/Button';
import PageHeader from '../site/PageHeader';
import { COMPANY, telHref } from '../data/company';
import usePageTitle from '../hooks/usePageTitle';

// Shown only straight after a quote request is sent; opened directly it
// goes back to the enquiry page rather than claiming something was sent.
export default function EnquirySuccess() {
  usePageTitle('Enquiry Sent', 'Your enquiry has been sent to Indus Heaters.', { noindex: true });
  const { state } = useLocation();
  if (!state?.sent) return <Navigate to="/enquiry" replace />;

  return (
    <PageHeader
      title="Quote request sent"
      accent="sent"
      lead={`We have your request. We will call or WhatsApp you within one working day.${state.ref ? ` Your reference is ${state.ref}.` : ''}`}
      art="stamped"
    >
      <div className="il-actions">
        <Button label="Browse products" variant="primary" size="lg" href="/products" />
        <Button label={`Urgent? Call ${COMPANY.phone}`} variant="secondary" size="lg" href={telHref(COMPANY.phone)} />
      </div>
    </PageHeader>
  );
}
