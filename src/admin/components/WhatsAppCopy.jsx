import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { getAlertNumber, sendWhatsAppCopy, whatsAppCopyStatus, friendlyError } from '../lib/api';
import { Button, MUTED } from './ui';
import WhatsAppIcon from '../../components/WhatsAppIcon';

// The same text as on the enquiry page, for sending by hand
const copyText = (e) => [
  `*New enquiry ${e.ref || ''}*`.trim(),
  [e.customer_name, e.company_name].filter(Boolean).join(', '),
  e.phone && `Phone: ${e.phone}`,
  e.email && `Email: ${e.email}`,
  '',
  `*What they asked for (${e.items.length})*`,
  ...e.items.flatMap((item, i) => [
    `${i + 1}. ${item.product_name}`,
    `Quantity: ${item.quantity}`,
    ...Object.entries(item.measurements || {}).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`),
    item.note && `Note: ${item.note}`,
    item.photo && `Photo: ${item.photo.src}`,
    '',
  ]),
  e.message && `Message: ${e.message}`,
].filter((line) => line !== null && line !== undefined && line !== false).join('\n').trim();

const SAYS = {
  sent: 'A copy with photos was sent to the admin’s WhatsApp.',
  waiting: 'Sending a copy to the admin’s WhatsApp…',
  none: 'No copy was sent to the admin’s WhatsApp.',
};

// Shows whether the automatic WhatsApp copy went out. Until that is set up
// (docs/WHATSAPP_COPY_SETUP.md) it opens WhatsApp with the text ready to send.
export default function WhatsAppCopy({ enquiry }) {
  const [status, setStatus] = useState(null);
  const [number, setNumber] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    whatsAppCopyStatus(enquiry.id).catch(() => 'not_set_up').then((s) => alive && setStatus(s));
    getAlertNumber().then((n) => alive && setNumber(n)).catch(() => {});
    return () => { alive = false; };
  }, [enquiry.id]);

  // WhatsApp answers within a few seconds: look again while waiting
  useEffect(() => {
    if (status !== 'waiting') return undefined;
    const timer = setInterval(() => whatsAppCopyStatus(enquiry.id).then(setStatus).catch(() => {}), 3000);
    return () => clearInterval(timer);
  }, [status, enquiry.id]);

  if (!status) return null;

  const sendAgain = async () => {
    setBusy(true);
    try { setStatus(await sendWhatsAppCopy(enquiry.id)); } catch (e) { setStatus(`failed: ${friendlyError(e)}`); }
    setBusy(false);
  };

  return (
    <div className="mt-4 pt-4 border-t border-black/10 flex flex-wrap items-center justify-between gap-3">
      <p className={`text-[14px] ${MUTED} flex-1 basis-60`} role="status">
        {status === 'not_set_up'
          ? 'Automatic WhatsApp copies are not set up yet. You can send this one yourself.'
          : SAYS[status] || `The WhatsApp copy was not sent. WhatsApp says: ${status.replace('failed: ', '')}`}
      </p>
      {status === 'not_set_up' ? number && (
        <a href={`https://wa.me/${number}?text=${encodeURIComponent(copyText(enquiry))}`} target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-2 min-h-11 px-5 border border-[#8a8a8a] text-[15px] hover:border-accent hover:text-accent">
          <WhatsAppIcon className="w-5 h-5" /> Send to admin WhatsApp<span className="sr-only"> (opens WhatsApp)</span>
        </a>
      ) : status !== 'waiting' && (
        <Button variant="secondary" loading={busy} onClick={sendAgain}>
          <RefreshCw className="w-4 h-4" aria-hidden="true" /> {status === 'none' ? 'Send a copy' : 'Send again'}
        </Button>
      )}
    </div>
  );
}
