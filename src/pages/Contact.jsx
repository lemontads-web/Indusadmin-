import { useState } from 'react';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import SectionHeading from '../components/SectionHeading';
import WhatsAppIcon from '../components/WhatsAppIcon';
import { COMPANY, telHref } from '../data/company';
import LocationsMap from '../components/LocationsMap';
import { whatsappLink } from '../utils/whatsapp';
import { saveEnquiryToInbox } from '../utils/enquirySubmit';
import usePageTitle from '../hooks/usePageTitle';

// Same email service as the Enquiry page, so the team also gets a copy by email.
const BASIN_ENDPOINT = 'https://usebasin.com/f/7ada9d583ec3';

const FIELDS = [
  [
    { name: 'name', label: 'Full name', type: 'text', autoComplete: 'name', required: true },
    { name: 'company', label: 'Company', type: 'text', autoComplete: 'organization', required: false },
  ],
  [
    { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', required: true, spellCheck: false },
    { name: 'phone', label: 'Phone', type: 'tel', autoComplete: 'tel', required: true, inputMode: 'tel' },
  ],
];

const labelClass = 'block text-sm font-medium text-primary mb-1.5';
const optional = <span className="font-normal text-grey"> (optional)</span>;
const inputClass = 'w-full border border-muted bg-white px-3 py-2.5 text-base text-primary placeholder:text-grey focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/30';

export default function Contact() {
  usePageTitle('Contact Us', 'Contact Indus Heaters — factories in Chennai and Mutlur, sales offices in Chennai and Coimbatore. Call, email, WhatsApp or get directions.');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const form = e.currentTarget;
    const data = new FormData(form);
    const get = (key) => String(data.get(key) || '').trim();
    setLoading(true);

    // 1) Save into the admin enquiries inbox  2) send an email copy.
    // The message counts as sent if EITHER works.
    const toInbox = saveEnquiryToInbox({
      customerName: get('name'),
      companyName: get('company'),
      phone: get('phone'),
      email: get('email'),
      message: `Contact form message:\n${get('message')}`,
      items: [],
    });

    data.set('form_name', 'Indus Heaters Contact Form');
    data.set('subject', `Website message - ${get('company') || get('name')}`);
    const toEmail = fetch(BASIN_ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then((response) => { if (!response.ok) throw new Error('Email copy failed'); });

    Promise.allSettled([toInbox, toEmail])
      .then(([inbox, email]) => {
        if (inbox.status === 'fulfilled' || email.status === 'fulfilled') {
          form.reset();
          setSubmitted(true);
        } else {
          const reason = inbox.reason?.message || '';
          setError(/Too many enquiries|valid phone|enter your name/i.test(reason)
            ? reason
            : 'Your message could not be sent. Check your internet connection and try again, or message us on WhatsApp.');
        }
      })
      .finally(() => setLoading(false));
  };

  return (
    <div className="bg-white text-primary font-heading font-light">

      {/* Page Header */}
      <div className="bg-white border-b border-muted/15">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-12">
          <SectionHeading
            as="h1"
            title="Contact us"
            subtitle="Ask about a product, a custom heater or anything else. Our team replies within one working day."
            theme="on-white"
            className="mb-0"
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-0 border border-muted/40">

          {/* ── CONTACT FORM (3/5) ── */}
          <div className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-muted/40">
            <div className="px-8 py-5 border-b border-muted/40 bg-muted/5">
              <h2 className="text-xl font-medium normal-case text-primary">Send a message</h2>
            </div>

            {submitted ? (
              <div className="px-8 py-16 text-center" role="status" aria-live="polite">
                <div className="w-12 h-12 bg-accent text-white flex items-center justify-center mx-auto mb-5 font-light">
                  <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="square" strokeLinejoin="miter" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                </div>
                <h3 className="font-heading text-2xl font-light mb-2 text-primary normal-case">Message sent</h3>
                <p className="text-primary text-sm font-normal leading-normal">Thank you. We'll reply within one working day.</p>
                <button type="button" onClick={() => setSubmitted(false)} className="mt-6 text-sm text-accent underline underline-offset-2 hover:no-underline">
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="px-8 py-8 space-y-5" noValidate={false}>
                {FIELDS.map((row, r) => (
                  <div key={r} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {row.map((f) => (
                      <div key={f.name}>
                        <label htmlFor={`contact-${f.name}`} className={labelClass}>
                          {f.label}{!f.required && optional}
                        </label>
                        <input
                          id={`contact-${f.name}`}
                          name={f.name}
                          type={f.type}
                          autoComplete={f.autoComplete}
                          inputMode={f.inputMode}
                          spellCheck={f.spellCheck}
                          required={f.required}
                          className={inputClass}
                        />
                      </div>
                    ))}
                  </div>
                ))}

                <div>
                  <label htmlFor="contact-message" className={labelClass}>Message</label>
                  <textarea id="contact-message" name="message" required rows={5} className={`${inputClass} resize-y`} placeholder="Describe your requirement or question…" />
                </div>

                {error && (
                  <p role="alert" className="text-sm font-normal text-primary border-l-4 border-accent bg-accent/5 px-4 py-3">{error}</p>
                )}

                <button type="submit" disabled={loading} className="w-full min-h-12 bg-accent text-white text-base font-medium hover:bg-accent-dark transition-colors disabled:opacity-60">
                  {loading ? 'Sending…' : 'Send message'}
                </button>
              </form>
            )}
          </div>

          {/* ── QUICK CONTACTS (2/5) ── */}
          <div className="lg:col-span-2 flex flex-col">
            <div className="px-8 py-5 border-b border-muted/40 bg-muted/5">
              <h2 className="text-xl font-medium normal-case text-primary">Talk to us</h2>
            </div>

            <div className="p-8 flex-1 space-y-5 text-base text-primary">
              <a href={telHref(COMPANY.phone)} className="flex items-center gap-3 hover:text-accent transition-colors">
                <Phone className="w-5 h-5 text-accent shrink-0" aria-hidden="true" />
                <span><span className="block text-sm text-grey">Sales</span>{COMPANY.phone}</span>
              </a>
              <a href={whatsappLink('Hi Indus Heaters, I have an enquiry.')} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:text-accent transition-colors">
                <WhatsAppIcon className="w-5 h-5 text-accent shrink-0" />
                <span><span className="block text-sm text-grey">WhatsApp</span>{COMPANY.whatsappDisplay}</span>
              </a>
              <a href={`mailto:${COMPANY.email}`} className="flex items-center gap-3 hover:text-accent transition-colors">
                <Mail className="w-5 h-5 text-accent shrink-0" aria-hidden="true" />
                <span><span className="block text-sm text-grey">Email</span>{COMPANY.email}</span>
              </a>
              <a href="#find-us" className="flex items-center gap-3 hover:text-accent transition-colors">
                <MapPin className="w-5 h-5 text-accent shrink-0" aria-hidden="true" />
                <span><span className="block text-sm text-grey">Visit</span>{COMPANY.locations.length} locations in Tamil Nadu — see the map</span>
              </a>
            </div>

            {/* Hours */}
            <div className="p-8 bg-muted/10 border-t border-muted/40">
              <div className="flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-accent" aria-hidden="true" />
                <span className="text-base font-medium text-primary">Business hours</span>
              </div>
              <div className="text-sm text-primary space-y-1 font-normal leading-[1.25]">
                {COMPANY.hours.map((h) => (
                  <div key={h.label} className="flex justify-between">
                    <span>{h.label}</span>
                    <span className="[font-variant-numeric:tabular-nums]">{h.opens ? `${h.opens} – ${h.closes}` : 'Closed'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── FIND US ── */}
        <section id="find-us" aria-labelledby="find-us-heading" className="mt-12 scroll-mt-28">
          <h2 id="find-us-heading" className="font-heading text-3xl sm:text-4xl font-light normal-case text-primary tracking-tight mb-2">Find us</h2>
          <p className="text-base text-primary mb-6 max-w-2xl">Two factories and two sales offices. Choose a location to see it on the map, or tap Directions to open Google Maps.</p>
          <LocationsMap />
        </section>
      </div>
    </div>
  );
}
