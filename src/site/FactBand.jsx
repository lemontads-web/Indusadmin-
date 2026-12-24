import { COMPANY } from '../data/company';

// Blue band across the page: three plain facts, given by the company
const FACTS = [
  { title: `Since ${COMPANY.foundedYear}`, text: 'Making heaters in Chennai' },
  { title: '500+', text: 'Happy customers' },
  { title: 'Made to order', text: 'To the size and power you need' },
];

export default function FactBand() {
  return (
    <section className="il-band il-on-blue" aria-label="About Indus Heaters">
      {FACTS.map((f) => (
        <div key={f.title}>
          <strong>{f.title}</strong>
          <p>{f.text}</p>
        </div>
      ))}
    </section>
  );
}
