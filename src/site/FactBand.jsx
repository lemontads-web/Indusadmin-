import { COMPANY } from '../data/company';

// Blue band across the page: three plain facts, all of them checkable
const FACTS = [
  { title: `Since ${COMPANY.foundedYear}`, text: 'Making heating elements in Chennai' },
  { title: 'Two factories', text: 'Our own, in Chennai and Mutlur' },
  { title: 'Made to order', text: 'To your size, wattage and voltage' },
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
