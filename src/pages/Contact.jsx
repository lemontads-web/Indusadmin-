import { useRef, useState } from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { Grid } from '@astryxdesign/core/Grid';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Heading, Text } from '@astryxdesign/core/Text';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Icon } from '@astryxdesign/core/Icon';
import { Link } from '@astryxdesign/core/Link';
import { TextInput } from '@astryxdesign/core/TextInput';
import { TextArea } from '@astryxdesign/core/TextArea';
import { Banner } from '@astryxdesign/core/Banner';
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList';
import Band from '../site/Band';
import PageHeader from '../site/PageHeader';
import WhatsAppIcon from '../components/WhatsAppIcon';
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
        heat="make"
        lead="Ask about a product, a custom heater or anything else. Our team replies within one working day."
      />

      <Band padding={4} label="Message and contacts">
        <Grid columns={{ minWidth: 320, repeat: 'fit' }} gap={10} align="start">
          <Card variant="muted" padding={6}>
            {sent ? (
              <VStack gap={3} role="status" aria-live="polite">
                <Heading level={2}>Message sent</Heading>
                <Text>Thank you. We'll reply within one working day.</Text>
                <HStack><Button label="Send another message" variant="secondary" onClick={() => setSent(false)} /></HStack>
              </VStack>
            ) : (
              <VStack as="form" ref={formRef} gap={4} onSubmit={handleSubmit} noValidate aria-labelledby="send-message">
                <Heading level={2} id="send-message">Send a message</Heading>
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
          </Card>

          <VStack gap={8}>
            <VStack gap={4}>
              <Heading level={2}>Talk to us</Heading>
              <VStack gap={3}>
                <HStack gap={3} vAlign="center">
                  <Icon icon={Phone} color="secondary" />
                  <VStack gap={0}><Text type="supporting" color="secondary">Sales</Text><Link href={telHref(COMPANY.phone)}>{COMPANY.phone}</Link></VStack>
                </HStack>
                <HStack gap={3} vAlign="center">
                  <Icon icon={WhatsAppIcon} color="secondary" />
                  <VStack gap={0}><Text type="supporting" color="secondary">WhatsApp</Text><Link href={whatsappLink('Hi Indus Heaters, I have an enquiry.')} isExternalLink>{COMPANY.whatsappDisplay}</Link></VStack>
                </HStack>
                <HStack gap={3} vAlign="center">
                  <Icon icon={Mail} color="secondary" />
                  <VStack gap={0}><Text type="supporting" color="secondary">Email</Text><Link href={`mailto:${COMPANY.email}`}>{COMPANY.email}</Link></VStack>
                </HStack>
                <HStack gap={3} vAlign="center">
                  <Icon icon={MapPin} color="secondary" />
                  <VStack gap={0}><Text type="supporting" color="secondary">Visit</Text><Link href="#find-us">{COMPANY.locations.length} locations in Tamil Nadu, see the map</Link></VStack>
                </HStack>
              </VStack>
            </VStack>
            <VStack gap={3}>
              <Heading level={2}>Business hours</Heading>
              <MetadataList label={{ position: 'start', width: '50%' }}>
                {COMPANY.hours.map((h) => (
                  <MetadataListItem key={h.label} label={h.label}>
                    <Text hasTabularNumbers>{h.opens ? `${h.opens} – ${h.closes}` : 'Closed'}</Text>
                  </MetadataListItem>
                ))}
              </MetadataList>
            </VStack>
          </VStack>
        </Grid>
      </Band>

      <Band tone="mist" padding={10} id="find-us" label="Find us">
        <VStack gap={2}>
          <Heading level={2}>Find us</Heading>
          <Text color="secondary">Two factories and two sales offices. Choose a location to see it on the map, or use Directions to open Google Maps.</Text>
        </VStack>
        <LocationsMap />
      </Band>
    </>
  );
}
