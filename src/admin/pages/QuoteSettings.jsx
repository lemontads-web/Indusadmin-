import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAdminAuth, isOwner } from '../authContext';
import { getQuoteSettings, saveQuoteSettings, friendlyError } from '../lib/api';
import { STATE_NAMES, isGstin, stateOfGstin } from '../lib/quoteText';
import { Button, Card, Field, Input, Notice, PageHeader, Select, Spinner, Textarea, Toast } from '../components/ui';

// Our own details printed on quotes, and what a new quote starts with
export default function QuoteSettings() {
  const { role } = useAdminAuth();
  const owner = isOwner(role);
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const closeToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    let alive = true;
    getQuoteSettings().then((s) => alive && setForm(s)).catch((e) => alive && setError(friendlyError(e)));
    return () => { alive = false; };
  }, []);

  if (!form) return error ? <Notice type="error" title="Settings couldn’t be opened">{error}</Notice> : <Spinner />;

  const input = (key) => ({ value: form[key] ?? '', disabled: !owner, onChange: (e) => setForm((f) => ({ ...f, [key]: e.target.value })) });
  const gstin = (form.gstin || '').trim().toUpperCase();
  const gstinError = gstin && !isGstin(gstin) ? 'Check the GSTIN: it has 15 letters and numbers.' : '';

  const save = async (e) => {
    e.preventDefault();
    if (gstinError) return;
    setBusy(true); setError('');
    const value = {
      ...form,
      gstin,
      state: stateOfGstin(gstin) || form.state,
      gst_percent: Math.min(50, Math.max(0, Number(form.gst_percent) || 0)),
      valid_days: Math.min(365, Math.max(1, Math.round(Number(form.valid_days)) || 15)),
    };
    try {
      await saveQuoteSettings(value);
      setForm(value);
      setToast({ text: 'Quote settings saved.' });
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} className="max-w-3xl space-y-5" noValidate>
      <div>
        <Link to="/admin/quotes" className="inline-flex items-center gap-1.5 min-h-11 text-[15px] hover:text-accent mb-2">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" /> All quotes
        </Link>
        <PageHeader title="Quote settings" subtitle="Changes apply to quotes you finish from now on. Finished quotes stay as they are." />
      </div>
      <Notice type="error" title="Not saved">{error}</Notice>
      {!owner && <Notice>Only the owner can change these.</Notice>}
      <Card title="Your company" description="Printed on every quote. Leave a box empty to leave it off.">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="GSTIN" error={gstinError}><Input {...input('gstin')} autoComplete="off" /></Field>
          <Field label="Your state" hint="Customers here pay CGST and SGST. Other states pay IGST.">
            <Select {...input('state')}>{STATE_NAMES.map((s) => <option key={s}>{s}</option>)}</Select>
          </Field>
          <Field label="Bank details for payment" className="sm:col-span-2"><Textarea rows={4} {...input('bank')} autoComplete="off" /></Field>
        </div>
      </Card>
      <Card title="New quotes start with" description="You can change these on each quote.">
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="GST %" hint="Check the rate with your accountant."><Input {...input('gst_percent')} inputMode="decimal" /></Field>
          <Field label="HSN code"><Input {...input('hsn')} inputMode="numeric" maxLength={12} /></Field>
          <Field label="Valid for (days)"><Input {...input('valid_days')} inputMode="numeric" /></Field>
          <Field label="Delivery" className="sm:col-span-3"><Input {...input('delivery')} placeholder="e.g. 10 working days from order" /></Field>
          <Field label="Payment" className="sm:col-span-3"><Input {...input('payment')} placeholder="e.g. 50% advance, balance before dispatch" /></Field>
          <Field label="Notes" className="sm:col-span-3"><Textarea rows={3} {...input('notes')} /></Field>
        </div>
      </Card>
      {owner && <div className="flex justify-end"><Button type="submit" loading={busy}>Save settings</Button></div>}
      <Toast toast={toast} onClose={closeToast} />
    </form>
  );
}
