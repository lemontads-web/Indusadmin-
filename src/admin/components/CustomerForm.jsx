import { useState } from 'react';
import { cleanPhone, isFullPhone, PHONE_HELP } from '../../utils/phone';
import { Button, Field, Input, Textarea } from './ui';

// Change who an enquiry is from, e.g. after finding a WhatsApp customer's number
export default function CustomerForm({ enquiry, busy, onSave, onCancel }) {
  const [form, setForm] = useState(() => ({
    customer_name: enquiry.customer_name === 'WhatsApp customer' ? '' : enquiry.customer_name,
    phone: enquiry.phone || '',
    company_name: enquiry.company_name || '',
    email: enquiry.email || '',
    delivery_address: enquiry.delivery_address || '',
  }));
  const [errors, setErrors] = useState({});
  const field = (key) => ({ value: form[key], onChange: (e) => setForm((f) => ({ ...f, [key]: e.target.value })) });

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.customer_name.trim()) next.customer_name = 'Enter a name.';
    if (!isFullPhone(form.phone)) next.phone = PHONE_HELP;
    setErrors(next);
    if (Object.keys(next).length) return;
    onSave({
      customer_name: form.customer_name.trim(),
      phone: cleanPhone(form.phone),
      company_name: form.company_name.trim() || null,
      email: form.email.trim() || null,
      delivery_address: form.delivery_address.trim() || null,
    });
  };

  return (
    <form onSubmit={submit} noValidate className="grid sm:grid-cols-2 gap-4 mb-5">
      <Field label="Name" required error={errors.customer_name}><Input {...field('customer_name')} maxLength={120} /></Field>
      <Field label="Phone" required error={errors.phone}><Input type="tel" {...field('phone')} /></Field>
      <Field label="Company"><Input {...field('company_name')} maxLength={160} /></Field>
      <Field label="Email"><Input type="email" {...field('email')} maxLength={160} /></Field>
      <Field label="Delivery address" className="sm:col-span-2"><Textarea rows={2} {...field('delivery_address')} maxLength={1000} /></Field>
      <div className="sm:col-span-2 flex flex-wrap gap-2">
        <Button type="submit" loading={busy}>Save details</Button>
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
