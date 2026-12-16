import { Button } from '@astryxdesign/core/Button';
import PageHeader from '../site/PageHeader';
import Reveal from '../site/Reveal';
import LocationsMap from '../components/LocationsMap';
import pvtCert from '../assets/pvt-limited.jpg';
import { useCatalogue } from '../data/catalogueContext';
import { COMPANY, yearsLabel } from '../data/company';
import usePageTitle from '../hooks/usePageTitle';

const MILESTONES = [
  { year: '2002', title: 'Established', text: 'Founded in Chennai to make industrial heating elements.' },
  { year: '2008', title: 'Expanded', text: 'Grew production capacity and began supplying new industries.' },
  { year: '2015', title: 'Mutlur plant', text: 'Opened a second factory in Mutlur, near Chidambaram.' },
  { year: 'Now', title: 'Indus Heaters Private Limited', text: 'Supplying custom heaters across India from two factories and sales offices in Chennai and Coimbatore.' },
];

const VALUES = [
  { title: 'Precision', text: 'Every heater is built to the customer’s specification: wattage, size, sheath and terminals.' },
  { title: 'Reliability', text: 'Elements chosen for the conditions they will run in, so lines keep running.' },
  { title: 'Made to order', text: 'Form, sheath material and thermocouple type to suit the application, not a catalogue default.' },
];

export default function About() {
  usePageTitle('About Us', 'Indus Heaters Private Limited: industrial heater manufacturer in Chennai since 2002, with factories in Chennai and Mutlur and sales offices in Chennai and Coimbatore.');
  const { products } = useCatalogue();
  const families = new Set(products.map((p) => p.category)).size;
  return (
    <>
      <PageHeader
        eyebrow="About us"
        title={`Making heat in Chennai since ${COMPANY.foundedYear}`}
        heat={`since ${COMPANY.foundedYear}`}
        lead="Indus Heaters makes heating elements that keep production lines running, for plastics, packaging, rubber and chemical plants across India."
        art="coil"
      >
        <div className="il-actions">
          <Button label="See our products" variant="primary" size="lg" href="/products" />
          <Button label="Contact us" variant="secondary" size="lg" href="/contact" />
        </div>
      </PageHeader>

      <dl className="il-strip" aria-label="Indus Heaters in numbers">
        {[
          [yearsLabel(), 'Years making heaters'],
          [families, 'Product families'],
          [products.length, 'Products in the range'],
          [COMPANY.locations.length, 'Factories and sales offices'],
        ].map(([n, label]) => <div key={label}><dt>{label}</dt><dd>{n}</dd></div>)}
      </dl>

      <section className="il-story il-dark il-cut-right" aria-label="Milestones">
        <h2 className="il-h2"><span>One workshop </span><span className="il-flame">to two factories</span></h2>
        <ol className="il-steps">
          {MILESTONES.map((m, i) => (
            <Reveal key={m.year} as="li" index={i}>
              <span className="il-step-n">{m.year}</span>
              <h3>{m.title}</h3>
              <p>{m.text}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="il-split" aria-label="Private Limited">
        <img src={pvtCert} alt="Sign reading: A proud milestone, Indus Heaters is now Indus Heaters Private Limited" width="1600" height="900" loading="lazy" />
        <div>
          <h2 className="il-h2">Now Private Limited</h2>
          <p>
            The business is now formally incorporated as {COMPANY.legalName}, building on {yearsLabel()} years of making industrial heaters.
            The same team, factories and phone numbers serve you as before.
          </p>
        </div>
      </section>

      <section className="il-steps-wrap" aria-label="How we work">
        <h2 className="il-h2">How we work</h2>
        <ul className="il-steps">
          {VALUES.map((v, i) => (
            <Reveal key={v.title} as="li" index={i}>
              <h3>{v.title}</h3>
              <p>{v.text}</p>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="il-find" aria-label="Find us">
        <h2 className="il-h2"><span>Two factories. </span><span className="il-blue-text">Two sales offices.</span></h2>
        <LocationsMap />
      </section>
    </>
  );
}
