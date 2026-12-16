import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Send, Trash2 } from 'lucide-react';
import { Grid } from '@astryxdesign/core/Grid';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Text } from '@astryxdesign/core/Text';
import { Button } from '@astryxdesign/core/Button';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Icon } from '@astryxdesign/core/Icon';
import { NumberInput } from '@astryxdesign/core/NumberInput';
import { TextInput } from '@astryxdesign/core/TextInput';
import { TextArea } from '@astryxdesign/core/TextArea';
import { FileInput } from '@astryxdesign/core/FileInput';
import { Banner } from '@astryxdesign/core/Banner';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList';
import { Divider } from '@astryxdesign/core/Divider';
import Band from '../site/Band';
import PageHeader from '../site/PageHeader';
import Photo from '../site/Photo';
import Honeypot from '../site/Honeypot';
import { isBot } from '../site/spamTrap';
import WhatsAppIcon from '../components/WhatsAppIcon';
import { useCartStore } from '../store/useCartStore';
import { useHistoryStore } from '../store/useHistoryStore';
import { whatsappLink, listEnquiryMessage } from '../utils/whatsapp';
import { saveEnquiryToInbox, newRef, ENQUIRY_FILE_ACCEPT } from '../utils/enquirySubmit';
import { cleanPhone, isFullPhone, PHONE_HELP } from '../utils/phone';
import { SIZE_FIELDS } from '../data/sizeFields';
import useWhatsAppRequest from '../hooks/useWhatsAppRequest';
import usePageTitle from '../hooks/usePageTitle';

const RECIPIENT_EMAIL = 'shashank1341@gmail.com';
const BASIN_ENDPOINT = 'https://usebasin.com/f/7ada9d583ec3';
const MAX_FILES = 5;
const MAX_BYTES = 10 * 1024 * 1024;

const formatOrderDetails = (items) => items.map((item, index) => {
  const requirements = Object.entries(item.measurements || {})
    .filter(([, value]) => value)
    .map(([label, value]) => `    ${label}: ${value}`)
    .join('\n');
  return [
    `${index + 1}. ${item.name}`,
    `   Category: ${item.category}`,
    `   Quantity: ${item.quantity}`,
    item.note ? `   Note: ${item.note}` : '',
    requirements ? `   Requirements:\n${requirements}` : '',
  ].filter(Boolean).join('\n');
}).join('\n\n');

const EMPTY_FORM = { buyerName: '', companyName: '', contactNumber: '', email: '', deliveryAddress: '', message: '' };

// One product in the list: photo, name, quantity, optional sizes, remove.
function ListLine({ item }) {
  const { removeItem, updateQuantity, updateMeasurement } = useCartStore();
  const sizeKeys = SIZE_FIELDS.map((f) => f.key);
  // Older list items may carry other details (e.g. "Sheath Material") or a note: show them read-only
  const other = Object.entries(item.measurements || {}).filter(([k, v]) => v && !sizeKeys.includes(k));
  return (
    <VStack as="li" gap={3} paddingBlock={4}>
      <HStack gap={3} vAlign="start">
        <VStack width={72}>
          <Photo className="is-thumb" src={item.image} alt="" width={1400} height={933} ratio={1} />
        </VStack>
        <VStack gap={0.5} width="100%">
          <Text type="supporting" color="secondary">{item.category}</Text>
          <Text weight="semibold">{item.name}</Text>
        </VStack>
        <IconButton label={`Remove ${item.name}`} variant="ghost" icon={<Icon icon={Trash2} />} onClick={() => removeItem(item.id)} />
      </HStack>
      <NumberInput
        label="Quantity"
        aria-label={`Quantity of ${item.name}`}
        value={item.quantity}
        onChange={(n) => updateQuantity(item.id, Math.max(1, Number(n) || 1))}
        min={1}
        isIntegerOnly
        hasNumberSteppers
        width={180}
      />
      <Grid columns={{ minWidth: 104, repeat: 'fit' }} gap={2}>
        {SIZE_FIELDS.map((f) => (
          <TextInput
            key={f.key}
            label={`${f.label} (${f.unit})`}
            value={item.measurements?.[f.key] || ''}
            onChange={(v) => updateMeasurement(item.id, f.key, v)}
          />
        ))}
      </Grid>
      {(other.length > 0 || item.note) && (
        <MetadataList label={{ position: 'start' }}>
          {other.map(([k, v]) => <MetadataListItem key={k} label={k}><Text>{v}</Text></MetadataListItem>)}
          {item.note && <MetadataListItem label="Note"><Text>{item.note}</Text></MetadataListItem>}
        </MetadataList>
      )}
      <Divider />
    </VStack>
  );
}

export default function Enquiry() {
  usePageTitle('Request a Quote', 'Send Indus Heaters a quote request for one or more products, with sizes and drawings.');
  const { items, clearCart } = useCartStore();
  const addToHistory = useHistoryStore((s) => s.add);
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_FORM);
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [sendError, setSendError] = useState('');
  const [loading, setLoading] = useState(false);
  // Same code in the inbox, the email copy and on the thank-you page
  const [ref] = useState(newRef);
  const [removedAll, setRemovedAll] = useState(null); // snapshot for "Undo"
  const formRef = useRef(null);

  const field = (key) => ({
    value: form[key],
    onChange: (v) => {
      setForm((f) => ({ ...f, [key]: v }));
      if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
    },
  });
  const status = (key) => (errors[key] ? { type: 'error', message: errors[key] } : undefined);

  const validate = () => {
    const next = {};
    if (!form.buyerName.trim()) next.buyerName = 'Enter your name.';
    if (!form.contactNumber.trim()) next.contactNumber = 'Enter a phone or WhatsApp number so we can send the price.';
    else if (!isFullPhone(form.contactNumber)) next.contactNumber = PHONE_HELP;
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Check the email address, or leave it blank.';
    setErrors(next);
    return next;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSendError('');
    if (isBot(formRef.current)) {
      // Spam trap filled: behave as if sent, send nothing
      navigate('/enquiry/success', { state: { sent: true } });
      return;
    }
    const problems = validate();
    const first = Object.keys(problems)[0];
    if (first) {
      // Move focus to the first field that needs fixing
      formRef.current?.querySelector(`[name="${first}"]`)?.focus();
      return;
    }
    const get = (k) => form[k].trim();
    const data = new FormData();
    Object.keys(EMPTY_FORM).forEach((k) => data.set(k, get(k)));
    data.set('reference', ref);
    data.set('form_name', 'Indus Heaters Enquiry');
    data.set('recipient_email', RECIPIENT_EMAIL);
    data.set('order_details', formatOrderDetails(items));
    data.set('product_count', String(items.length));
    data.set('subject', `Indus Heaters Enquiry - ${get('companyName') || get('buyerName')}`);
    files.forEach((file) => data.append('attachments[]', file));

    setLoading(true);
    // 1) Save into the admin enquiries inbox  2) send the email copy (Basin).
    // The enquiry counts as sent if EITHER works, so nothing is lost.
    const toInbox = saveEnquiryToInbox({
      ref,
      customerName: get('buyerName'),
      companyName: get('companyName'),
      phone: get('contactNumber'),
      email: get('email'),
      deliveryAddress: get('deliveryAddress'),
      message: get('message'),
      items,
      files,
    });
    const toEmail = fetch(BASIN_ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then((response) => { if (!response.ok) throw new Error('Email copy failed'); });

    Promise.allSettled([toInbox, toEmail])
      .then(([inbox, email]) => {
        if (inbox.status === 'rejected') console.warn('[enquiry] inbox save failed:', inbox.reason?.message || inbox.reason);
        if (email.status === 'rejected') console.warn('[enquiry] email copy failed:', email.reason?.message || email.reason);
        if (inbox.status === 'fulfilled' || email.status === 'fulfilled') {
          addToHistory({ id: inbox.status === 'fulfilled' ? inbox.value?.id : null, items });
          clearCart();
          navigate('/enquiry/success', { state: { sent: true, ref } });
        } else {
          const reason = inbox.reason?.message || '';
          setSendError(/Too many enquiries|valid phone|enter your name/i.test(reason)
            ? reason
            : 'Your quote request could not be sent. Check your internet connection and try again, or send the list on WhatsApp.');
        }
      })
      .finally(() => setLoading(false));
  };

  const whatsApp = useWhatsAppRequest({
    items,
    message: (code) => listEnquiryMessage(items, code),
    customerName: form.buyerName.trim(),
    companyName: form.companyName.trim(),
    phone: cleanPhone(form.contactNumber),
  });

  const fileList = Array.isArray(files) ? files : files ? [files] : [];

  return (
    <>
      <PageHeader
        title="Get a price within one working day"
        accent="one working day"
        art="loops"
        lead="Check the products in your list, tell us how to reach you, and attach a drawing if you have one."
      />

      {items.length === 0 ? (
        <Band padding={10} label="Empty list">
          <VStack aria-live="polite">
            <EmptyState
              headingLevel={2}
              title={removedAll ? 'Your list was cleared' : 'Your enquiry list is empty'}
              description="Open a product and choose Add to enquiry, or just message us on WhatsApp."
              actions={
                <>
                  {removedAll && (
                    <Button
                      label={`Undo: bring back ${removedAll.length} ${removedAll.length === 1 ? 'product' : 'products'}`}
                      variant="secondary"
                      onClick={() => { useCartStore.setState({ items: removedAll }); setRemovedAll(null); }}
                    />
                  )}
                  <Button label="Browse products" variant="primary" href="/products" endContent={<Icon icon={ArrowRight} color="inherit" size="sm" />} />
                  <Button label="WhatsApp us" variant="secondary" href={whatsappLink('Hi Indus Heaters, I need a quote.')} target="_blank" rel="noopener noreferrer" icon={<Icon icon={WhatsAppIcon} color="inherit" />} />
                </>
              }
            />
          </VStack>
        </Band>
      ) : (
        <section className="il-formpage is-list" aria-label="Your list and details">
            {/* The list */}
            <VStack gap={2} as="section" aria-labelledby="enquiry-list">
              <HStack justify="between" vAlign="center">
                <h2 id="enquiry-list" className="il-h3">Products in your list</h2>
                <Text color="secondary">{items.length} {items.length === 1 ? 'product' : 'products'}</Text>
              </HStack>
              <VStack as="ul">
                {items.map((item) => <ListLine key={item.id} item={item} />)}
              </VStack>
              <HStack gap={3} wrap="wrap">
                <Button label="Add more products" variant="secondary" href="/products" />
                <Button label="Remove all products" variant="ghost" onClick={() => { setRemovedAll(items); clearCart(); }} />
              </HStack>
            </VStack>

            {/* Contact details */}
            <div className="il-panel">
              <VStack as="form" ref={formRef} gap={5} onSubmit={handleSubmit} noValidate aria-labelledby="reach-you">
                <h2 id="reach-you" className="il-h3">How can we reach you?</h2>
                <Honeypot />
                <Grid columns={{ minWidth: 220, repeat: 'fit' }} gap={4}>
                  <TextInput label="Your name" htmlName="buyerName" autoComplete="name" {...field('buyerName')} status={status('buyerName')} />
                  <TextInput label="Company" htmlName="companyName" autoComplete="organization" isOptional {...field('companyName')} />
                  <TextInput
                    label="Phone or WhatsApp number"
                    type="tel"
                    htmlName="contactNumber"
                    autoComplete="tel"
                    placeholder="e.g. 98765 43210…"
                    description="We'll call or WhatsApp you with the price."
                    {...field('contactNumber')}
                    status={status('contactNumber')}
                  />
                  <TextInput label="Email" type="email" htmlName="email" autoComplete="email" hasSpellCheck={false} isOptional {...field('email')} status={status('email')} />
                </Grid>
                <TextArea label="Delivery address" htmlName="deliveryAddress" isOptional rows={3} description="Only needed if you want the price including delivery." {...field('deliveryAddress')} />
                <TextArea label="Anything else?" htmlName="message" isOptional rows={3} placeholder="Delivery date, application, the machine it’s for…" {...field('message')} />
                <FileInput
                  label="Drawings or photos"
                  isOptional
                  isMultiple
                  mode="dropzone"
                  accept={ENQUIRY_FILE_ACCEPT}
                  maxFiles={MAX_FILES}
                  maxSize={MAX_BYTES}
                  description="PDF, photos, Excel, DXF, DWG or STEP: up to 5 files, 10 MB each."
                  value={fileList}
                  onChange={(f) => setFiles(Array.isArray(f) ? f : f ? [f] : [])}
                />
                {sendError && <Banner status="error" title="Not sent" description={sendError} collapsible={false} />}
                <VStack gap={3}>
                  <Button label={loading ? 'Sending…' : 'Send quote request'} type="submit" variant="primary" size="lg" width="100%" isLoading={loading} endContent={<Icon icon={Send} color="inherit" size="sm" />} />
                  <Button label="Send this list on WhatsApp instead" variant="secondary" size="lg" width="100%" {...whatsApp} icon={<Icon icon={WhatsAppIcon} color="inherit" />} />
                </VStack>
              </VStack>
            </div>
        </section>
      )}
    </>
  );
}
