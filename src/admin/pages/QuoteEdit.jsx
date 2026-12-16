import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Eye, Plus, Trash2 } from 'lucide-react';
import { getEnquiry, getQuote, getQuoteSettings, saveQuote, finishQuote, reviseQuote, deleteQuoteDraft, friendlyError } from '../lib/api';
import { lineAmount, money, quoteTotals } from '../lib/quoteTotals';
import { STATE_NAMES, addDays, dateText, hasUnprintable, isGstin, quoteName, stateOfGstin, todayIso } from '../lib/quoteText';
import { openQuotePdf } from '../lib/quoteFile';
import QuoteSend from '../components/QuoteSend';
import { Button, Card, Field, IconButton, Input, MUTED, Notice, PageHeader, QuoteBadge, Select, Spinner, Textarea, Toast } from '../components/ui';

let lineKey = 0;
const withKey = (line) => ({ ...line, key: ++lineKey });

// A new quote, filled in from the enquiry and the quote settings
function startQuote(enquiry, s) {
  const extra = { hsn: s.hsn || '', unit: 'Nos', gst: s.gst_percent ?? '' };
  const lines = enquiry.items.map((i) => withKey({
    description: i.product_name,
    details: [...Object.entries(i.measurements || {}).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`), i.note].filter(Boolean).join(' · '),
    qty: i.quantity, rate: '', ...extra,
  }));
  const today = todayIso();
  return {
    enquiry_id: enquiry.id, quote_date: today, valid_until: addDays(today, Number(s.valid_days) || 15), discount_percent: 0,
    customer: {
      name: enquiry.customer_name === 'WhatsApp customer' ? '' : enquiry.customer_name, company: enquiry.company_name || '', phone: enquiry.phone || '',
      email: enquiry.email || '', address: enquiry.delivery_address || '', gstin: '', state: '',
    },
    lines: lines.length ? lines : [withKey({ description: '', details: '', qty: 1, rate: '', ...extra })],
    terms: { delivery: s.delivery || '', payment: s.payment || '', notes: s.notes || '' },
  };
}

// Numbers must make sense even in a draft
function numberErrors(quote) {
  const errors = {};
  quote.lines.forEach((l) => {
    if (!Number.isInteger(Number(l.qty)) || !(Number(l.qty) >= 1 && Number(l.qty) <= 100000)) errors[`${l.key}-qty`] = 'Whole number, 1 or more.';
    if (!(Number(l.rate) >= 0 && Number(l.rate) < 99999999)) errors[`${l.key}-rate`] = 'Numbers only, e.g. 1250.50';
    if (!(Number(l.gst) >= 0 && Number(l.gst) <= 50) || l.gst === '') errors[`${l.key}-gst`] = '0 to 50';
  });
  if (!(Number(quote.discount_percent) >= 0 && Number(quote.discount_percent) <= 100)) errors.discount = '0 to 100';
  return errors;
}

// What must be filled in before the quote is finished
function missing(quote) {
  const errors = {};
  quote.lines.forEach((l) => {
    if (!l.description.trim()) errors[`${l.key}-description`] = 'Enter what this is.';
    if (!(Number(l.rate) > 0)) errors[`${l.key}-rate`] = 'Enter a price.';
  });
  if (!quote.customer.name.trim()) errors.name = 'Enter the customer’s name.';
  if (quote.customer.gstin && !isGstin(quote.customer.gstin)) errors.gstin = 'Check the GSTIN: it has 15 letters and numbers.';
  if (!quote.customer.state) errors.state = 'Choose a state, so the right GST is used.';
  return errors;
}

const Totals = ({ totals }) => (
  <dl className="w-full grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-[16px] max-w-sm ml-auto">
    <dt className={MUTED}>Amount before GST</dt><dd className="text-right">₹{money(totals.taxable)}</dd>
    {Number(totals.igst) > 0 && (<><dt className={MUTED}>IGST</dt><dd className="text-right">₹{money(totals.igst)}</dd></>)}
    {Number(totals.cgst) > 0 && (<><dt className={MUTED}>CGST</dt><dd className="text-right">₹{money(totals.cgst)}</dd><dt className={MUTED}>SGST</dt><dd className="text-right">₹{money(totals.sgst)}</dd></>)}
    <dt className="font-heading text-[20px] pt-2 border-t border-black/15">Total</dt>
    <dd className="font-heading text-[20px] pt-2 border-t border-black/15 text-right" data-testid="quote-total">₹{money(totals.total)}</dd>
  </dl>
);

function FinishedQuote({ quote, onSent, onRevise, busy }) {
  const c = quote.customer;
  return (
    <>
      <QuoteSend quote={quote} onSent={onSent} />
      <Card title="What this quote says" description="Finished quotes can’t be changed, so the number always means the same prices."
        actions={<Button variant="secondary" loading={busy} onClick={onRevise}>Make a revised quote</Button>}>
        <p className="text-[16px]"><strong>{c.company || c.name}</strong>{c.company && `, ${c.name}`}</p>
        <p className={`text-[15px] ${MUTED}`}>{[c.phone, c.email, c.state].filter(Boolean).join(' · ')}</p>
        <ul className="my-4 divide-y divide-black/10 border-y border-black/10">
          {quote.lines.map((l) => (
            <li key={l.key} className="py-3 flex justify-between gap-4 text-[15px]">
              <span>
                <span className="font-heading">{l.description}</span>
                {l.details && <span className={`block ${MUTED}`}>{l.details}</span>}
                <span className={`block ${MUTED}`}>{l.qty} {l.unit} × ₹{money(l.rate)}, GST {Number(l.gst)}%</span>
              </span>
              <span className="whitespace-nowrap">₹{money(lineAmount(l))}</span>
            </li>
          ))}
        </ul>
        {Number(quote.discount_percent) > 0 && <p className="text-right text-[15px] mb-2">Discount {Number(quote.discount_percent)}%</p>}
        <Totals totals={quote} />
      </Card>
    </>
  );
}

export default function QuoteEdit() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const enquiryId = params.get('enquiry');
  const navigate = useNavigate();
  const [quote, setQuote] = useState(null);
  const [settings, setSettings] = useState({});
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [changed, setChanged] = useState(false);
  const [busy, setBusy] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [toast, setToast] = useState(null);
  const closeToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    let alive = true;
    (async () => {
      const s = await getQuoteSettings();
      const q = id ? await getQuote(id) : startQuote(await getEnquiry(enquiryId), s);
      if (!alive) return;
      setSettings(s);
      setQuote(id ? { ...q, lines: q.lines.map(withKey) } : q);
    })().catch((e) => alive && setError(friendlyError(e)));
    return () => { alive = false; };
  }, [id, enquiryId]);

  // Don't lose typed prices by closing the tab
  useEffect(() => {
    if (!changed) return undefined;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [changed]);

  if (!quote) return error ? <Notice type="error" title="This quote couldn’t be opened">{error}</Notice> : <Spinner label="Opening quote…" />;

  const final = quote.status === 'final';
  const edit = (change, ...keys) => {
    setQuote((q) => ({ ...q, ...change(q) }));
    setChanged(true);
    if (keys.some((k) => errors[k])) setErrors((e) => ({ ...e, ...Object.fromEntries(keys.map((k) => [k, undefined])) }));
  };
  const customer = (key) => ({
    value: quote.customer[key] || '',
    onChange: (e) => edit((q) => ({ customer: { ...q.customer, [key]: e.target.value } }), key),
  });
  const setGstin = (e) => {
    const gstin = e.target.value.toUpperCase().replace(/\s/g, '');
    edit((q) => ({ customer: { ...q.customer, gstin, state: stateOfGstin(gstin) || q.customer.state } }), 'gstin', 'state');
  };
  const term = (key) => ({ value: quote.terms[key] || '', onChange: (e) => edit((q) => ({ terms: { ...q.terms, [key]: e.target.value } })) });
  const line = (l, key) => ({
    value: l[key] ?? '',
    onChange: (e) => edit((q) => ({ lines: q.lines.map((x) => (x.key === l.key ? { ...x, [key]: e.target.value } : x)) }), `${l.key}-${key}`),
  });
  const addLine = (description = '') => edit((q) => ({
    lines: [...q.lines, withKey({ description, details: '', qty: 1, unit: description ? 'Job' : 'Nos', rate: '', hsn: description ? '' : settings.hsn || '', gst: settings.gst_percent ?? '' })],
  }));
  const totals = quoteTotals(quote.lines, quote.discount_percent, quote.customer.state === (settings.state || 'Tamil Nadu'));

  // Shows the problems and moves to the first one. Returns true if there are any.
  const stopFor = (found) => {
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) document.getElementById(`quote-${first}`)?.focus();
    return Boolean(first);
  };

  const save = () => saveQuote({
    id: quote.id, updated_at: quote.updated_at, enquiry_id: quote.enquiry_id, quote_date: quote.quote_date, valid_until: quote.valid_until || null,
    discount_percent: Number(quote.discount_percent) || 0, customer: quote.customer, terms: quote.terms,
    lines: quote.lines.map(({ description, details, hsn, unit, qty, rate, gst }) => ({ description, details, hsn, unit, qty: Number(qty), rate: Number(rate) || 0, gst: Number(gst) })),
  });
  // Shows the saved version of a quote
  const show = async (quoteId) => {
    const q = await getQuote(quoteId);
    setQuote({ ...q, lines: q.lines.map(withKey) });
    setChanged(false);
    if (quoteId !== id) navigate(`/admin/quotes/${quoteId}`, { replace: !id });
    return q;
  };
  // Runs one action at a time and says what went wrong
  const run = (name, action) => async () => {
    if (busy) return;
    setBusy(name); setError('');
    try { await action(); } catch (e) { setError(friendlyError(e)); } finally { setBusy(''); }
  };
  const saveDraft = run('save', async () => {
    if (stopFor(numberErrors(quote))) return;
    await show(await save());
    setToast({ text: 'Draft saved.' });
  });
  const preview = run('preview', async () => {
    if (stopFor(numberErrors(quote))) return;
    const tab = window.open('', '_blank'); // opened now, while the press still counts
    try {
      await openQuotePdf(await show(await save()), tab);
    } catch (e) {
      tab?.close();
      throw e;
    }
  });
  const finish = run('finish', async () => {
    if (stopFor({ ...missing(quote), ...numberErrors(quote) })) return;
    const quoteId = await save();
    try { await finishQuote(quoteId); } finally { await show(quoteId); }
    window.scrollTo(0, 0);
  });
  const revise = run('revise', async () => { await show(await reviseQuote(quote.id)); window.scrollTo(0, 0); });
  const remove = run('delete', async () => {
    await deleteQuoteDraft(quote.id);
    setChanged(false);
    navigate(`/admin/enquiries/${quote.enquiry_id}`, { replace: true });
  });

  const unprintable = !final && [quote.customer.name, quote.customer.company, quote.customer.address, ...Object.values(quote.terms), ...quote.lines.flatMap((l) => [l.description, l.details])].some(hasUnprintable);

  return (
    <div className="max-w-4xl">
      <Link to={`/admin/enquiries/${quote.enquiry_id}`} className="inline-flex items-center gap-1.5 min-h-11 text-[15px] hover:text-accent mb-2">
        <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Back to the enquiry
      </Link>
      <PageHeader title={quote.quote_no ? `Quote ${quoteName(quote)}` : 'New quote'}
        subtitle={final ? `Dated ${dateText(quote.quote_date)}${quote.valid_until ? `, valid until ${dateText(quote.valid_until)}` : ''}` : 'Fill in the prices. GST and the total are worked out for you.'}
        actions={quote.id && <QuoteBadge quote={quote} />} />
      <div className="mb-5"><Notice type="error" title="Something went wrong" onClose={() => setError('')}>{error}</Notice></div>

      <div className="space-y-5">
        {final ? <FinishedQuote quote={quote} onSent={() => show(quote.id)} onRevise={revise} busy={busy === 'revise'} /> : (
          <>
            <Card title="Prices">
              <ul className="space-y-4">
                {quote.lines.map((l, i) => (
                  <li key={l.key} className="border border-black/10 p-4">
                    <div className="flex gap-2 items-start">
                      <Field label={`Item ${i + 1}`} className="flex-1" error={errors[`${l.key}-description`]}>
                        <Input id={`quote-${l.key}-description`} {...line(l, 'description')} maxLength={200} placeholder="What you are quoting for" />
                      </Field>
                      {quote.lines.length > 1 && (
                        <IconButton label={`Remove item ${i + 1}`} icon={<Trash2 className="w-5 h-5" />} className="mt-7"
                          onClick={() => edit((q) => ({ lines: q.lines.filter((x) => x.key !== l.key) }))} />
                      )}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 mt-3">
                      <Field label="Sizes and details" className="col-span-2 sm:col-span-6"><Input {...line(l, 'details')} maxLength={500} /></Field>
                      <Field label="Quantity" error={errors[`${l.key}-qty`]}><Input id={`quote-${l.key}-qty`} {...line(l, 'qty')} inputMode="numeric" /></Field>
                      <Field label="Unit"><Input {...line(l, 'unit')} maxLength={12} /></Field>
                      <Field label="Price each (₹)" className="col-span-2" error={errors[`${l.key}-rate`]}><Input id={`quote-${l.key}-rate`} {...line(l, 'rate')} inputMode="decimal" placeholder="Before GST" /></Field>
                      <Field label="GST %" error={errors[`${l.key}-gst`]}><Input id={`quote-${l.key}-gst`} {...line(l, 'gst')} inputMode="decimal" /></Field>
                      <Field label="HSN"><Input {...line(l, 'hsn')} inputMode="numeric" maxLength={12} /></Field>
                    </div>
                    <p className="mt-3 text-right text-[16px]"><span className={MUTED}>Amount </span><strong>₹{money(lineAmount(l))}</strong></p>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-2 mt-4">
                <Button variant="secondary" onClick={() => addLine()}><Plus className="w-4 h-4" aria-hidden="true" /> Add an item</Button>
                <Button variant="secondary" onClick={() => addLine('Packing and delivery')}><Plus className="w-4 h-4" aria-hidden="true" /> Add packing and delivery</Button>
              </div>
              <div className="mt-6 grid sm:grid-cols-[160px_1fr] gap-6 items-start">
                <Field label="Discount %" error={errors.discount}>
                  <Input id="quote-discount" inputMode="decimal" value={quote.discount_percent} onChange={(e) => edit(() => ({ discount_percent: e.target.value }), 'discount')} />
                </Field>
                <Totals totals={totals} />
              </div>
              {!quote.customer.state && <p className={`mt-2 text-right text-[14px] ${MUTED}`}>Choose the customer’s state below, so the right GST is used.</p>}
            </Card>

            <Card title="Customer">
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Name" required error={errors.name}><Input id="quote-name" {...customer('name')} maxLength={120} /></Field>
                <Field label="Company"><Input {...customer('company')} maxLength={160} /></Field>
                <Field label="GSTIN" hint="Fills in the state for you." error={errors.gstin}><Input id="quote-gstin" value={quote.customer.gstin || ''} onChange={setGstin} maxLength={15} autoComplete="off" /></Field>
                <Field label="State" required error={errors.state}>
                  <Select id="quote-state" {...customer('state')}><option value="">Choose a state</option>{STATE_NAMES.map((s) => <option key={s}>{s}</option>)}</Select>
                </Field>
                <Field label="Phone"><Input type="tel" {...customer('phone')} maxLength={20} /></Field>
                <Field label="Email"><Input type="email" {...customer('email')} maxLength={160} /></Field>
                <Field label="Address" className="sm:col-span-2"><Textarea rows={2} {...customer('address')} maxLength={1000} /></Field>
              </div>
            </Card>

            <Card title="Dates and terms">
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Quote date"><Input type="date" required value={quote.quote_date} onChange={(e) => e.target.value && edit(() => ({ quote_date: e.target.value }))} /></Field>
                <Field label="Valid until"><Input type="date" min={quote.quote_date} value={quote.valid_until || ''} onChange={(e) => edit(() => ({ valid_until: e.target.value }))} /></Field>
                <Field label="Delivery"><Input {...term('delivery')} maxLength={300} placeholder="e.g. 10 working days from order" /></Field>
                <Field label="Payment"><Input {...term('payment')} maxLength={300} placeholder="e.g. 50% advance, balance before dispatch" /></Field>
                <Field label="Notes for the customer" className="sm:col-span-2"><Textarea rows={3} {...term('notes')} maxLength={2000} /></Field>
              </div>
            </Card>

            {unprintable && <Notice title="Some letters won’t print">The PDF can only show English letters. Please type names, addresses and notes in English.</Notice>}

            <div className="bg-white border border-black/10 p-4 sm:p-5">
              <div className="flex flex-wrap gap-2 items-center">
                <Button loading={busy === 'finish'} disabled={Boolean(busy)} onClick={finish}>Finish quote</Button>
                <Button variant="secondary" loading={busy === 'preview'} disabled={Boolean(busy)} onClick={preview}><Eye className="w-4 h-4" aria-hidden="true" /> Preview PDF</Button>
                <Button variant="secondary" loading={busy === 'save'} disabled={Boolean(busy)} onClick={saveDraft}>Save draft</Button>
                {quote.id && !confirming && <Button variant="quiet" onClick={() => setConfirming(true)}><Trash2 className="w-4 h-4" aria-hidden="true" /> Delete draft</Button>}
              </div>
              <p className={`mt-3 text-[14px] ${MUTED}`}>Finishing locks the prices and lets you send the quote. You can still make a revised one later.</p>
              {confirming && (
                <div className="mt-4 border-2 border-accent p-4 space-y-3" role="alertdialog" aria-label="Delete this draft?">
                  <p className="text-[15px]"><strong>Delete this draft?</strong> It can’t be brought back. The enquiry stays.</p>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="danger" loading={busy === 'delete'} onClick={remove}>Yes, delete draft</Button>
                    <Button variant="secondary" onClick={() => setConfirming(false)}>No, keep it</Button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
      <Toast toast={toast} onClose={closeToast} />
    </div>
  );
}
