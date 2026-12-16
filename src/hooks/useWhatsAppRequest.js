import { useState } from 'react';
import { whatsappLink } from '../utils/whatsapp';
import { logWhatsAppRequest, newRef } from '../utils/enquirySubmit';

// Props for a "send this on WhatsApp" button that also records the request in
// the enquiries inbox, so it isn't lost if the chat is never sent.
//   items    [{ slug, name, quantity, measurements, note }]
//   message  (ref) => the WhatsApp text, with the reference in it
// Pressing twice records once; a changed list is a new request with a new reference.
export default function useWhatsAppRequest({ items, message, ...customer }) {
  const key = JSON.stringify(items);
  const [request, setRequest] = useState(() => ({ ref: newRef(), key: null }));
  return {
    href: whatsappLink(message(request.ref)),
    target: '_blank',
    rel: 'noopener noreferrer',
    onClick: (e) => {
      const ref = request.key === null || request.key === key ? request.ref : newRef();
      e.currentTarget.href = whatsappLink(message(ref)); // this press already opens the right text
      setRequest({ ref, key });
      logWhatsAppRequest({ ref, items, ...customer });
    },
  };
}
