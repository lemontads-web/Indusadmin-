import logoUrl from '../../assets/logo-blue.png';
import { getQuoteSettings } from './api';
import { quoteFileName } from './quoteText';

// The quote as a PDF file. The PDF maker is downloaded only when first needed.
export async function quoteFile(quote) {
  const [{ buildQuotePdf }, seller, logo] = await Promise.all([
    import('./quotePdf'),
    quote.seller || getQuoteSettings(),
    fetch(logoUrl).then((r) => r.arrayBuffer()).then((b) => new Uint8Array(b)),
  ]);
  return new File([buildQuotePdf(quote, { seller, logo }).output('blob')], quoteFileName(quote), { type: 'application/pdf' });
}

export function downloadFile(file) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

// Shows the PDF in `tab` (opened during the button press); without one, downloads it
export async function openQuotePdf(quote, tab) {
  const file = await quoteFile(quote);
  if (tab) tab.location.replace(URL.createObjectURL(file));
  else downloadFile(file);
}
