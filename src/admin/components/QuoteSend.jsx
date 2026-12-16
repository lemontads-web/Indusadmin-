import { useEffect, useState } from 'react';
import { Check, Download, Mail } from 'lucide-react';
import { markQuoteSent, friendlyError } from '../lib/api';
import { toWhatsAppNumber } from '../lib/format';
import { money } from '../lib/quoteTotals';
import { dateText, quoteName } from '../lib/quoteText';
import { downloadFile, quoteFile } from '../lib/quoteFile';
import WhatsAppIcon from '../../components/WhatsAppIcon';
import { Button, Card, MUTED, Notice } from './ui';

const message = (q) => [
  `Hello ${q.customer.name}, here is our quotation ${quoteName(q)} from Indus Heaters.`,
  `Total: Rs. ${money(q.total)} including GST.`,
  q.valid_until && `Valid until ${dateText(q.valid_until)}.`,
].filter(Boolean).join(' ');

// Send buttons of a finished quote. Phones share the PDF straight into WhatsApp.
// Computers can't attach a file to a WhatsApp or email link, so the PDF is
// downloaded and the chat or email opens ready for it.
export default function QuoteSend({ quote, onSent }) {
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [hint, setHint] = useState('');
  const [busy, setBusy] = useState(false);
  const { phone, email } = quote.customer;

  // Made in advance: sharing must start at once when the button is pressed
  useEffect(() => {
    let alive = true;
    quoteFile(quote).then((f) => alive && setFile(f)).catch(() => alive && setError('The PDF couldn’t be made. Reload the page and try again.'));
    return () => { alive = false; };
  }, [quote]);

  const markSent = async () => {
    setBusy(true); setError('');
    try { await markQuoteSent(quote.id); await onSent(); } catch (e) { setError(friendlyError(e)); } finally { setBusy(false); }
  };

  const onPhone = window.matchMedia('(pointer: coarse)').matches;
  const canShare = Boolean(file && onPhone && navigator.canShare?.({ files: [file] }));

  const share = async () => {
    try {
      await navigator.share({ files: [file], text: message(quote) });
    } catch (e) {
      if (e.name !== 'AbortError') setError('Sharing didn’t work. Download the PDF and attach it instead.');
      return;
    }
    await markSent();
  };
  const whatsApp = () => {
    downloadFile(file);
    window.open(`https://wa.me/${toWhatsAppNumber(phone)}?text=${encodeURIComponent(message(quote))}`, '_blank', 'noopener');
    setHint('The PDF is in your Downloads folder. Attach it to the WhatsApp chat, send it, then press “I’ve sent it”.');
  };
  const mail = () => {
    downloadFile(file);
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(`Quotation ${quoteName(quote)} from Indus Heaters`)}&body=${encodeURIComponent(message(quote))}`;
    setHint('The PDF is in your Downloads folder. Attach it to the email, send it, then press “I’ve sent it”.');
  };

  return (
    <Card title={quote.sent_at ? 'Send it again' : 'Send it to the customer'}
      description={quote.sent_at
        ? `Marked as sent on ${new Date(quote.sent_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}.`
        : 'After sending, mark it as sent so the enquiry moves to “Quote sent”.'}>
      <div className="mb-4 empty:hidden"><Notice type="error" onClose={() => setError('')}>{error}</Notice></div>
      <div className="flex flex-wrap gap-2">
        {canShare && <Button disabled={busy} onClick={share}><WhatsAppIcon className="w-5 h-5" /> Share the PDF</Button>}
        {!canShare && phone && <Button disabled={!file} onClick={whatsApp}><WhatsAppIcon className="w-5 h-5" /> Send on WhatsApp</Button>}
        {!canShare && email && <Button variant="secondary" disabled={!file} onClick={mail}><Mail className="w-4 h-4" aria-hidden="true" /> Send by email</Button>}
        <Button variant="secondary" disabled={!file} onClick={() => downloadFile(file)}><Download className="w-4 h-4" aria-hidden="true" /> Download PDF</Button>
        {!quote.sent_at && <Button variant="secondary" loading={busy} onClick={markSent}><Check className="w-4 h-4" aria-hidden="true" /> I’ve sent it</Button>}
      </div>
      {!phone && !canShare && <p className={`mt-3 text-[14px] ${MUTED}`}>There is no phone number on this quote, so WhatsApp isn’t offered.</p>}
      {hint && <div className="mt-4"><Notice>{hint}</Notice></div>}
    </Card>
  );
}
