// Makes the quote PDF. Loaded only when a quote is previewed or sent.
import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';
import { COMPANY } from '../../data/company';
import { lineAmount, money } from './quoteTotals';
import { amountInWords, dateText, pdfText, quoteName } from './quoteText';

const BLUE = [19, 111, 168];
const INK = [13, 14, 17];
const GREY = [76, 80, 87];
const LINE = [211, 220, 228];
const M = 15; // page margin, mm
const RIGHT = 210 - M;

// quote: a row of public.quotes. logo: the picture's address or data.
export function buildQuotePdf(quote, { seller = {}, logo } = {}) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  const customer = quote.customer || {};
  const terms = quote.terms || {};
  const office = COMPANY.locations.find((l) => l.key === 'sales-chennai');
  const text = (value, x, y, { size = 9, bold = false, color = INK, ...options } = {}) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal').setFontSize(size).setTextColor(...color);
    doc.text(typeof value === 'string' ? pdfText(value) : value, x, y, options);
  };
  // Prints wrapped text and returns the y below it
  const block = (value, x, y, width, options = {}) => {
    const size = options.size || 9;
    doc.setFont('helvetica', options.bold ? 'bold' : 'normal').setFontSize(size);
    const rows = doc.splitTextToSize(pdfText(value), width);
    text(rows, x, y, options);
    return y + rows.length * size * 0.42;
  };

  // Header: logo and our details left, quote number right
  if (logo) doc.addImage(logo, 'PNG', M, 14, 58, 58 * (202 / 1460), undefined, 'SLOW');
  let y = block(COMPANY.legalName, M, 29, 95, { bold: true });
  y = block(office.address, M, y + 0.6, 95, { size: 8, color: GREY });
  y = block(`${COMPANY.phone}   ${COMPANY.email}`, M, y + 0.6, 95, { size: 8, color: GREY });
  if (seller.gstin) y = block(`GSTIN: ${seller.gstin}`, M, y + 0.6, 95, { size: 8, color: GREY });

  text('Quotation', RIGHT, 20, { size: 20, bold: true, color: BLUE, align: 'right' });
  [['Quote no.', quoteName(quote)], ['Date', dateText(quote.quote_date)], ['Valid until', dateText(quote.valid_until)], ['Your reference', quote.enquiry?.ref]]
    .filter(([, v]) => v)
    .forEach(([label, value], i) => {
      text(label, 132, 29 + i * 5, { color: GREY });
      text(value, RIGHT, 29 + i * 5, { bold: true, align: 'right' });
    });

  // Customer
  y = Math.max(y, 48) + 4;
  doc.setDrawColor(...BLUE).setLineWidth(0.6).line(M, y, RIGHT, y);
  y = block('To', M, y + 6, 180, { size: 8, color: GREY });
  if (customer.company) y = block(customer.company, M, y + 1, 180, { size: 10, bold: true });
  y = block(customer.name || '', M, y + 1, 180, customer.company ? {} : { size: 10, bold: true });
  if (customer.address) y = block(customer.address, M, y + 0.6, 120, { color: GREY });
  const contact = [customer.state, customer.phone, customer.email, customer.gstin && `GSTIN: ${customer.gstin}`].filter(Boolean).join('   ');
  if (contact) y = block(contact, M, y + 0.6, 180, { color: GREY });

  // Lines
  const discount = Number(quote.discount_percent) || 0;
  const hasHsn = quote.lines.some((l) => l.hsn);
  const columns = ['No.', 'Description', ...(hasHsn ? ['HSN'] : []), 'Qty', 'Price (Rs.)', 'GST', 'Amount (Rs.)'];
  const right = (n) => [n, { halign: 'right' }];
  const at = hasHsn ? 1 : 0;
  autoTable(doc, {
    startY: y + 3,
    margin: { left: M, right: M, bottom: 18 },
    head: [columns.map((c, i) => ({ content: c, styles: { halign: i > 1 + at ? 'right' : 'left' } }))],
    body: quote.lines.map((l, i) => [
      i + 1, pdfText([l.description, l.details].filter(Boolean).join('\n')), ...(hasHsn ? [pdfText(l.hsn)] : []),
      `${Number(l.qty).toLocaleString('en-IN')} ${pdfText(l.unit)}`, money(l.rate), `${Number(l.gst)}%`, money(lineAmount(l)),
    ]),
    theme: 'plain',
    styles: { font: 'helvetica', fontSize: 9, cellPadding: { vertical: 2.2, horizontal: 2 }, textColor: INK, lineColor: LINE, valign: 'top' },
    headStyles: { fillColor: BLUE, textColor: 255, fontStyle: 'bold' },
    bodyStyles: { lineWidth: { bottom: 0.2 } },
    columnStyles: Object.fromEntries([[0, { cellWidth: 10 }], right(2 + at), right(3 + at), right(4 + at), right(5 + at)]),
    rowPageBreak: 'avoid',
  });
  y = doc.lastAutoTable.finalY;

  // Keeps a block of `height` together on one page
  const room = (height) => { if (y + height > 297 - 20) { doc.addPage(); y = 18; } };

  const gross = quote.lines.reduce((sum, l) => sum + lineAmount(l), 0);
  const rows = [
    ...(discount ? [['Total of lines', gross], [`Discount ${discount}%`, Number(quote.taxable) - gross]] : []),
    ['Amount before GST', quote.taxable],
    ...(Number(quote.igst) ? [['IGST', quote.igst]] : Number(quote.cgst) ? [['CGST', quote.cgst], ['SGST', quote.sgst]] : []),
  ];
  room(rows.length * 5.5 + 24);
  y += 7;
  rows.forEach(([label, value]) => {
    text(label, 125, y, { color: GREY });
    text(money(value), RIGHT - 2, y, { align: 'right' });
    y += 5.5;
  });
  doc.setFillColor(...BLUE).rect(123, y - 3, RIGHT - 123, 9, 'F');
  text('Total (Rs.)', 125, y + 3, { size: 10, bold: true, color: [255, 255, 255] });
  text(money(quote.total), RIGHT - 2, y + 3, { size: 11, bold: true, color: [255, 255, 255], align: 'right' });
  y = block(amountInWords(quote.total), M, y + 12, 180, { size: 8.5, color: GREY });

  // Terms, then our bank details
  [['Delivery', terms.delivery], ['Payment', terms.payment], ['Notes', terms.notes], ['Bank details', seller.bank]].filter(([, v]) => v?.trim()).forEach(([label, value]) => {
    doc.setFont('helvetica', 'normal').setFontSize(9);
    room(doc.splitTextToSize(pdfText(value), 150).length * 3.8 + 6);
    text(label, M, y + 5, { bold: true });
    y = block(value, 45, y + 5, 150);
  });

  // On every page: footer, and a clear mark while it is still a draft
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    text(`${COMPANY.legalName}   ${quoteName(quote)}`, M, 289, { size: 7.5, color: GREY });
    text(`Page ${p} of ${pages}`, RIGHT, 289, { size: 7.5, color: GREY, align: 'right' });
    if (quote.status !== 'final') text('DRAFT - not a valid quotation', 105, 8, { size: 9, bold: true, color: [190, 20, 30], align: 'center' });
  }
  doc.setProperties({ title: `Quotation ${quoteName(quote)}`, author: COMPANY.legalName });
  return doc;
}
