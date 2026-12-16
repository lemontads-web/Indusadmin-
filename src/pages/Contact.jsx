import { useRef, useState } from 'react';
import { Grid } from '@astryxdesign/core/Grid';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Text } from '@astryxdesign/core/Text';
import { Button } from '@astryxdesign/core/Button';
import { TextInput } from '@astryxdesign/core/TextInput';
import { TextArea } from '@astryxdesign/core/TextArea';
import { Banner } from '@astryxdesign/core/Banner';
import PageHeader from '../site/PageHeader';
import LocationsMap from '../components/LocationsMap';
import Honeypot from '../site/Honeypot';
import { isBot } from '../site/spamTrap';
import { COMPANY, telHref } from '../data/company';
import { whatsappLink } from '../utils/whatsapp';
import { saveEnquiryToInbox } from '../utils/enquirySubmit';
import usePageTitle from '../hooks/usePageTitle';

// Same email service as the Enquiry page, so the team also gets a copy by email.
const BASIN_ENDPOINT = 'https://usebasin.com/f/7ada9d583ec3';
const EMPTY = { name: '', company: '', email: '', phone: '', message: '' };

export default function Contact() {
  usePageTitle('Contact Us', 'Contact Indus Heaters: factories in Chennai and Mutlur, sales offices in Chennai and Coimbatore. Call, email, WhatsApp or get directions.');
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sendError, setSendError] = useState('');
  const formRef = useRef(null);

  const field = (key) => ({
    htmlName: key,
    value: form[key],
    onChange: (v) => {
      setForm((f) => ({ ...f, [key]: v }));
      if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
    },
    status: errors[key] ? { type: 'error', message: errors[key] } : undefined,
  });

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Enter an email address we can reply to.';
    if (form.phone.replace(/\D/g, '').length < 10) next.phone = 'Enter the full phone number, at least 10 digits.';
    if (!form.message.trim()) next.message = 'Tell us what you need.';
    setErrors(next);
    return next;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSendError('');
    if (isBot(formRef.current)) {
      // Spam trap filled: behave as if sent, send nothing
      setSent(true);
      return;
    }
    const first = Object.keys(validate())[0];
    if (first) {
      formRef.current?.querySelector(`[name="${first}"]`)?.focus();
      return;
    }
    const get = (k) => form[k].trim();
    const data = new FormData();
    Object.keys(EMPTY).forEach((k) => data.set(k, get(k)));
    data.set('form_name', 'Indus Heaters Contact Form');
    data.set('subject', `Website message - ${get('company') || get('name')}`);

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
    const toEmail = fetch(BASIN_ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then((response) => { if (!response.ok) throw new Error('Email copy failed'); });

    Promise.allSettled([toInbox, toEmail])
      .then(([inbox, email]) => {
        if (inbox.status === 'fulfilled' || email.status === 'fulfilled') {
          setForm(EMPTY);
          setSent(true);
        } else {
          const reason = inbox.reason?.message || '';
          setSendError(/Too many enquiries|valid phone|enter your name/i.test(reason)
            ? reason
            : 'Your message could not be sent. Check your internet connection and try again, or message us on WhatsApp.');
        }
      })
      .finally(() => setLoading(false));
  };

  return (
    <>
      <PageHeader
        eyebrow="Contact us"
        title="Talk to the people who make your heaters"
        heat="your heaters"
        art="sleeves"
        lead="Ask about a product, a custom heater or anything else. Our team replies within one working day."
      />

      <section className="il-formpage" aria-label="Message and contacts">
          <div className="il-panel il-up">
            {sent ? (
              <VStack gap={3} role="status" aria-live="polite">
                <h2 className="il-h3">Message sent</h2>
                <Text>Thank you. We'll reply within one working day.</Text>
                <HStack><Button label="Send another message" variant="secondary" onClick={() => setSent(false)} /></HStack>
              </VStack>
            ) : (
              <VStack as="form" ref={formRef} gap={4} onSubmit={handleSubmit} noValidate aria-labelledby="send-message">
                <h2 id="send-message" className="il-h3">Send a message</h2>
                <Honeypot />
                <Grid columns={{ minWidth: 220, repeat: 'fit' }} gap={4}>
                  <TextInput label="Full name" autoComplete="name" {...field('name')} />
                  <TextInput label="Company" autoComplete="organization" isOptional {...field('company')} />
                  <TextInput label="Email" type="email" autoComplete="email" hasSpellCheck={false} {...field('email')} />
                  <TextInput label="Phone" type="tel" autoComplete="tel" {...field('phone')} />
                </Grid>
                <TextArea label="Message" rows={5} placeholder="Describe your requirement or question…" {...field('message')} />
                {sendError && <Banner status="error" title="Not sent" description={sendError} collapsible={false} />}
                <Button label={loading ? 'Sending…' : 'Send message'} type="submit" variant="primary" size="lg" width="100%" isLoading={loading} />
              </VStack>
            )}
          </div>

          <div className="il-callpanel il-on-blue">
            <h2 className="il-h3">Quicker by phone</h2>
            <div>
              <p className="il-label">Sales</p>
              <a className="il-big-link" href={telHref(COMPANY.phone)}>{COMPANY.phone}</a>
            </div>
            <div>
              <p className="il-label">WhatsApp</p>
              <a className="il-big-link" href={whatsappLink('Hi Indus Heaters, I have an enquiry.')} target="_blank" rel="noopener noreferrer">{COMPANY.whatsappDisplay}</a>
            </div>
            <div>
              <p className="il-label">Email</p>
              <a className="il-big-link" style={{ fontSize: '1.25rem' }} href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
            </div>
            <dl className="il-rows" aria-label="Business hours">
              {COMPANY.hours.map((h) => (
                <div key={h.label}><dt>{h.label}</dt><dd>{h.opens ? `${h.opens} – ${h.closes}` : 'Closed'}</dd></div>
              ))}
            </dl>
          </div>
      </section>

      <section className="il-find" id="find-us" aria-label="Find us">
        <h2 className="il-h2"><span>Two factories. </span><span className="il-blue-text">Two sales offices.</span></h2>
        <LocationsMap />
      </section>
    </>
  );
}
