// Adds up a quote for the screen. The database works out the saved figures with
// the same steps (private.quote_totals); npm run test:db checks that they agree.
// All sums are whole numbers (paise, hundredths of a percent), so no rounding drift.
const whole = (v) => Math.round((Number(v) || 0) * 100);
// n / d, half rounded up, without losing digits on very large quotes
const divide = (n, d) => Number((2n * n + d) / (2n * d));

// Amount of one line after the discount, in paise
const linePaise = (line, discount) =>
  divide(BigInt(Math.round(Number(line.qty) || 0)) * BigInt(whole(line.rate)) * BigInt(10000 - whole(discount)), 10000n);

export const lineAmount = (line, discount = 0) => linePaise(line, discount) / 100;

// sameState: the customer is in our state (CGST + SGST), otherwise IGST
export function quoteTotals(lines, discount = 0, sameState = true) {
  let taxable = 0, half = 0, igst = 0;
  for (const line of lines) {
    const net = linePaise(line, discount);
    const gst = BigInt(whole(line.gst));
    taxable += net;
    if (sameState) half += divide(BigInt(net) * gst, 20000n);
    else igst += divide(BigInt(net) * gst, 10000n);
  }
  return { taxable: taxable / 100, cgst: half / 100, sgst: half / 100, igst: igst / 100, total: (taxable + 2 * half + igst) / 100 };
}

// 123456.5 → "1,23,456.50" (Indian grouping)
export const money = (v) => Number(v || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
