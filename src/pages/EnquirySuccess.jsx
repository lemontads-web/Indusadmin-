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
      eyebrow="Thank you"
      title="Quote request sent"
      accent="sent"
      lead={`Our engineers have your list and will check your requirements. We reply within one working day, on the phone number or WhatsApp you gave.${state.ref ? ` Your reference is ${state.ref}.` : ''}`}
      art="stamped"
    >
      <div className="il-actions">
        <Button label="Browse products" variant="primary" size="lg" href="/products" />
        <Button label={`Urgent? Call ${COMPANY.phone}`} variant="secondary" size="lg" href={telHref(COMPANY.phone)} />
      </div>
    </PageHeader>
  );
}
