import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ClipboardList, Send, ArrowRight, Plus, Minus } from 'lucide-react';
import { useState } from 'react';
import { useCartStore } from '../store/useCartStore';
import SectionHeading from '../components/SectionHeading';
import WhatsAppIcon from '../components/WhatsAppIcon';
import { whatsappLink, listEnquiryMessage } from '../utils/whatsapp';
import { saveEnquiryToInbox, ENQUIRY_FILE_ACCEPT } from '../utils/enquirySubmit';
import usePageTitle from '../hooks/usePageTitle';
import { SIZE_FIELDS } from '../data/sizeFields';
import { useHistoryStore } from '../store/useHistoryStore';

const RECIPIENT_EMAIL = 'shashank1341@gmail.com';
const BASIN_ENDPOINT = 'https://usebasin.com/f/7ada9d583ec3';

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

const labelClass = 'block text-sm font-medium text-primary mb-1.5';
const optional = <span className="font-normal text-grey"> (optional)</span>;
const inputClass = 'w-full border border-muted bg-white px-3 py-2.5 text-base text-primary placeholder:text-grey focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/30';

export default function Enquiry() {
  usePageTitle('Request a Quote', 'Send Indus Heaters a quote request for one or more products, with sizes and drawings.');
  const { items, removeItem, clearCart, updateQuantity, updateMeasurement } = useCartStore();
  const addToHistory = useHistoryStore((s) => s.add);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [removedAll, setRemovedAll] = useState(null); // snapshot for "Undo"

  const removeAll = () => {
    setRemovedAll(items);
    clearCart();
  };
  const undoRemoveAll = () => {
    useCartStore.setState({ items: removedAll });
    setRemovedAll(null);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    const formData = new FormData(event.currentTarget);
    const get = (key) => String(formData.get(key) || '').trim();

    formData.set('form_name', 'Indus Heaters Enquiry');
    formData.set('recipient_email', RECIPIENT_EMAIL);
    formData.set('order_details', formatOrderDetails(items));
    formData.set('product_count', String(items.length));
    formData.set('subject', `Indus Heaters Enquiry - ${get('companyName') || get('buyerName')}`);

    const attachmentFiles = formData.getAll('attachments').filter((file) => file instanceof File && file.size > 0);
    formData.delete('attachments');
    attachmentFiles.forEach((file) => formData.append('attachments[]', file));

    setLoading(true);

    // 1) Save into the admin enquiries inbox  2) send the email copy (Basin).
    // The enquiry counts as sent if EITHER works, so nothing is lost.
    const toInbox = saveEnquiryToInbox({
      customerName: get('buyerName'),
      companyName: get('companyName'),
      phone: get('contactNumber'),
      email: get('email'),
      deliveryAddress: get('deliveryAddress'),
      message: get('message'),
      items,
      files: attachmentFiles,
    });
    const toEmail = fetch(BASIN_ENDPOINT, {
      method: 'POST',
      body: formData,
      headers: { Accept: 'application/json' },
    }).then((response) => {
      if (!response.ok) throw new Error('Email copy failed');
    });

    Promise.allSettled([toInbox, toEmail])
      .then(([inbox, email]) => {
        if (inbox.status === 'rejected') console.warn('[enquiry] inbox save failed:', inbox.reason?.message || inbox.reason);
        if (email.status === 'rejected') console.warn('[enquiry] email copy failed:', email.reason?.message || email.reason);
        if (inbox.status === 'fulfilled' || email.status === 'fulfilled') {
          // Remember it on this device for "My products → Your quote requests"
          addToHistory({ id: inbox.status === 'fulfilled' ? inbox.value?.id : null, items });
          clearCart();
          navigate('/enquiry/success');
        } else {
          const reason = inbox.reason?.message || '';
          setError(/Too many enquiries|valid phone|enter your name/i.test(reason)
            ? reason
            : 'Your quote request could not be sent. Check your internet connection and try again, or send the list on WhatsApp.');
        }
      })
      .finally(() => setLoading(false));
  };

  return (
    <div className="bg-white text-primary">
      <div className="bg-white border-b border-muted/40">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-12">
          <SectionHeading
            as="h1"
            title="Request a quote"
            subtitle="Check the products in your list, tell us how to reach you, and we'll send you a price — usually within one working day."
            theme="on-white"
            className="mb-0"
          />
        </div>
      </div>

      {items.length === 0 ? (
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-20 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-muted/10 flex items-center justify-center mb-6">
            <ClipboardList className="w-8 h-8 text-accent" aria-hidden="true" />
          </div>
          <div aria-live="polite">
            {removedAll ? (
              <>
                <h2 className="font-heading text-2xl font-light mb-3 normal-case text-primary">Your list was cleared</h2>
                <button type="button" onClick={undoRemoveAll} className="mb-6 inline-flex items-center min-h-11 px-5 border border-accent text-accent text-base font-medium hover:bg-accent hover:text-white transition-colors">
                  Undo — bring back {removedAll.length} {removedAll.length === 1 ? 'product' : 'products'}
                </button>
              </>
            ) : (
              <h2 className="font-heading text-2xl font-light mb-3 normal-case text-primary">Your enquiry list is empty</h2>
            )}
          </div>
          <p className="mb-8 text-base">Open a product and choose <strong>Add to enquiry</strong>, or just message us on WhatsApp.</p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link to="/products" className="bg-accent text-white px-6 min-h-12 text-base font-medium hover:bg-accent-dark transition-colors inline-flex items-center justify-center gap-2">
              Browse products <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Link>
            <a href={whatsappLink('Hi Indus Heaters, I need a quote.')} target="_blank" rel="noopener noreferrer"
              className="border border-muted px-6 min-h-12 text-base hover:border-accent hover:text-accent transition-colors inline-flex items-center justify-center gap-2">
              <WhatsAppIcon className="w-5 h-5 text-accent" /> WhatsApp us
            </a>
          </div>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-0 border border-muted/40">

            {/* ── The list ── */}
            <section aria-labelledby="enquiry-list" className="lg:col-span-2 border-b lg:border-b-0 lg:border-r border-muted/40 bg-white">
              <div className="flex items-center justify-between px-6 py-4 bg-muted/5 border-b border-muted/40">
                <h2 id="enquiry-list" className="text-lg font-medium normal-case text-primary">Products in your list</h2>
                <span className="text-sm text-grey">{items.length} {items.length === 1 ? 'product' : 'products'}</span>
              </div>

              <ul className="divide-y divide-muted/40">
                {items.map((item) => {
                  // Older list items may carry other details (e.g. "Sheath Material") or a note — show them, read-only
                  const sizeKeys = SIZE_FIELDS.map((f) => f.key);
                  const otherDetails = Object.entries(item.measurements || {}).filter(([k, v]) => v && !sizeKeys.includes(k));
                  return (
                    <li key={item.id} className="p-6 flex flex-col gap-3">
                      <div className="flex gap-4">
                        <div className="w-16 h-16 bg-white border border-muted/40 shrink-0 flex items-center justify-center p-1.5">
                          <img src={item.image} alt="" width="64" height="64" className="w-full h-full object-contain" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm text-grey">{item.category}</div>
                          <div className="text-base font-medium text-primary leading-snug">{item.name}</div>
                        </div>
                        <button type="button" onClick={() => removeItem(item.id)} className="self-start p-2 -m-2 text-grey hover:text-accent transition-colors" aria-label={`Remove ${item.name}`}>
                          <Trash2 className="w-5 h-5" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-sm" id={`qty-${item.id}`}>Quantity</span>
                        <div className="flex items-center border border-muted" role="group" aria-labelledby={`qty-${item.id}`}>
                          <button type="button" onClick={() => updateQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1}
                            className="w-9 h-9 flex items-center justify-center hover:bg-accent hover:text-white disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-primary transition-colors" aria-label={`Decrease quantity of ${item.name}`}>
                            <Minus className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <span className="w-10 text-center text-base [font-variant-numeric:tabular-nums]" aria-live="polite">{item.quantity}</span>
                          <button type="button" onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-9 h-9 flex items-center justify-center hover:bg-accent hover:text-white transition-colors" aria-label={`Increase quantity of ${item.name}`}>
                            <Plus className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <fieldset>
                        <legend className="text-sm mb-1.5">Custom size{optional}</legend>
                        <div className="grid grid-cols-3 gap-2">
                          {SIZE_FIELDS.map((field) => {
                            const id = `size-${item.id}-${field.label}`;
                            return (
                              <div key={field.key}>
                                <label htmlFor={id} className="block text-xs text-grey mb-0.5">{field.label}</label>
                                <div className="relative">
                                  <input id={id} type="text" inputMode="decimal" autoComplete="off"
                                    value={item.measurements?.[field.key] || ''}
                                    onChange={(e) => updateMeasurement(item.id, field.key, e.target.value)}
                                    aria-label={`${field.label} in ${field.unit} for ${item.name}`}
                                    className={`${inputClass} text-sm px-2 py-2 pr-8`} />
                                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-grey pointer-events-none" aria-hidden="true">{field.unit}</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </fieldset>

                      {(otherDetails.length > 0 || item.note) && (
                        <dl className="text-sm grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                          {otherDetails.map(([k, v]) => (
                            <div key={k} className="contents">
                              <dt className="text-grey">{k}</dt>
                              <dd className="text-primary">{v}</dd>
                            </div>
                          ))}
                          {item.note && (
                            <div className="contents">
                              <dt className="text-grey">Note</dt>
                              <dd className="text-primary">{item.note}</dd>
                            </div>
                          )}
                        </dl>
                      )}
                    </li>
                  );
                })}
              </ul>

              <div className="p-6 border-t border-muted/40 bg-muted/5 flex flex-col sm:flex-row lg:flex-col gap-3">
                <Link to="/products" className="flex-1 inline-flex items-center justify-center min-h-11 border border-muted text-base hover:border-accent hover:text-accent transition-colors">
                  Add more products
                </Link>
                <button type="button" onClick={removeAll} className="flex-1 inline-flex items-center justify-center min-h-11 text-sm text-grey hover:text-accent underline underline-offset-2">
                  Remove all products
                </button>
              </div>
            </section>

            {/* ── Contact details ── */}
            <form onSubmit={handleSubmit} action={BASIN_ENDPOINT} method="POST" encType="multipart/form-data" className="lg:col-span-3 flex flex-col bg-white">
              <div className="px-6 sm:px-10 py-4 border-b border-muted/40 bg-muted/5">
                <h2 className="text-lg font-medium normal-case text-primary">How can we reach you?</h2>
              </div>

              <div className="px-6 sm:px-10 py-8 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="eq-name" className={labelClass}>Your name</label>
                    <input id="eq-name" name="buyerName" required type="text" autoComplete="name" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="eq-company" className={labelClass}>Company{optional}</label>
                    <input id="eq-company" name="companyName" type="text" autoComplete="organization" className={inputClass} />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="eq-phone" className={labelClass}>Phone or WhatsApp number</label>
                    <input id="eq-phone" name="contactNumber" required type="tel" inputMode="tel" autoComplete="tel" placeholder="e.g. 98765 43210" aria-describedby="eq-phone-help" className={inputClass} />
                    <p id="eq-phone-help" className="mt-1.5 text-sm text-grey">We'll call or WhatsApp you with the price.</p>
                  </div>
                  <div>
                    <label htmlFor="eq-email" className={labelClass}>Email{optional}</label>
                    <input id="eq-email" name="email" type="email" autoComplete="email" spellCheck={false} className={inputClass} />
                  </div>
                </div>

                <div>
                  <label htmlFor="eq-address" className={labelClass}>Delivery address{optional}</label>
                  <textarea id="eq-address" name="deliveryAddress" rows={3} autoComplete="street-address" aria-describedby="eq-address-help" className={`${inputClass} resize-y`} />
                  <p id="eq-address-help" className="mt-1.5 text-sm text-grey">Only needed if you want the price including delivery.</p>
                </div>

                <div>
                  <label htmlFor="eq-message" className={labelClass}>Anything else?{optional}</label>
                  <textarea id="eq-message" name="message" rows={3} placeholder="Delivery date, application, the machine it's for…" className={`${inputClass} resize-y`} />
                </div>

                <div>
                  <label htmlFor="eq-files" className={labelClass}>Drawings or photos{optional}</label>
                  <input
                    id="eq-files"
                    name="attachments"
                    type="file"
                    accept={ENQUIRY_FILE_ACCEPT}
                    multiple
                    aria-describedby="eq-files-help"
                    className="w-full border border-dashed border-muted bg-muted/5 px-3 py-3 text-base text-primary file:mr-4 file:border-0 file:bg-accent file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-accent-dark file:transition-colors"
                  />
                  <p id="eq-files-help" className="mt-1.5 text-sm text-grey">PDF, photos, Excel or DXF — up to 5 files, 10 MB each.</p>
                </div>

                {error && (
                  <p role="alert" className="border-l-4 border-accent bg-accent/5 px-4 py-3 text-base text-primary">{error}</p>
                )}
              </div>

              <div className="px-6 sm:px-10 py-6 mt-auto bg-muted/5 border-t border-muted/40">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-12 bg-accent text-white text-base font-medium hover:bg-accent-dark transition-colors disabled:opacity-60 flex items-center justify-center gap-3"
                >
                  {loading ? 'Sending…' : <>Send quote request <Send className="w-5 h-5" aria-hidden="true" /></>}
                </button>
                <a
                  href={whatsappLink(listEnquiryMessage(items))}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 w-full min-h-12 border border-muted text-primary text-base hover:border-accent hover:text-accent transition-colors flex items-center justify-center gap-3"
                >
                  <WhatsAppIcon className="w-5 h-5 text-accent" />
                  Send this list on WhatsApp instead
                </a>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
