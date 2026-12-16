import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Search, Settings } from 'lucide-react';
import { listQuotes, friendlyError } from '../lib/api';
import { money } from '../lib/quoteTotals';
import { dateText, quoteName } from '../lib/quoteText';
import { ButtonLink, EmptyState, Field, Input, MUTED, Notice, PageHeader, QuoteBadge, Spinner } from '../components/ui';

export default function Quotes() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');

  useEffect(() => {
    let alive = true;
    listQuotes().then((r) => alive && setRows(r)).catch((e) => alive && setError(friendlyError(e)));
    return () => { alive = false; };
  }, []);

  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const visible = (rows || []).filter((r) => {
    const hay = [quoteName(r), r.customer?.name, r.customer?.company, r.customer?.phone].join(' ').toLowerCase();
    return words.every((w) => hay.includes(w));
  });

  return (
    <>
      <PageHeader title="Quotes" subtitle="To make a new quote, open an enquiry and choose “Make a quote”."
        actions={<ButtonLink to="/admin/quote-settings" variant="secondary"><Settings className="w-4 h-4" aria-hidden="true" /> Quote settings</ButtonLink>} />
      <div className="mb-4"><Notice type="error" title="Something went wrong">{error}</Notice></div>
      {!rows && !error && <Spinner label="Loading quotes…" />}
      {rows?.length === 0 && (
        <EmptyState title="No quotes yet" action={<ButtonLink to="/admin/enquiries?status=all">Open enquiries</ButtonLink>}>
          Open an enquiry and choose “Make a quote”. The products and sizes are filled in for you.
        </EmptyState>
      )}
      {rows?.length > 0 && (
        <>
          <div className="bg-white border border-black/10 p-4 mb-4">
            <Field label="Search quotes" htmlFor="quote-search">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#767676] pointer-events-none" aria-hidden="true" />
                <Input id="quote-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Quote number, name, company or phone" style={{ paddingLeft: '2.5rem' }} />
              </div>
            </Field>
          </div>
          {visible.length === 0 && <EmptyState title="No quotes match">Try another word.</EmptyState>}
          <ul className="space-y-2">
            {visible.map((r) => (
              <li key={r.id}>
                <Link to={`/admin/quotes/${r.id}`} className="flex items-center gap-4 p-4 bg-white border border-black/10 hover:border-accent">
                  <span className="flex-1 min-w-0">
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-[17px] font-heading">{r.customer?.company || r.customer?.name || 'No name yet'}</span>
                      <QuoteBadge quote={r} />
                    </span>
                    <span className={`block mt-1 text-[14px] ${MUTED}`}>{quoteName(r)} · {dateText(r.quote_date)}</span>
                  </span>
                  <span className="text-[17px] font-heading whitespace-nowrap">₹{money(r.total)}</span>
                  <ChevronRight className="w-5 h-5 shrink-0" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
