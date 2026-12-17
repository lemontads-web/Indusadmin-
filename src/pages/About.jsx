import PageHeader from '../site/PageHeader';
import FactBand from '../site/FactBand';
import Reveal from '../site/Reveal';
import Title from '../site/Title';
import LocationsMap from '../components/LocationsMap';
import pvtCert from '../assets/pvt-limited.jpg';
import { COMPANY, yearsLabel } from '../data/company';
import usePageTitle from '../hooks/usePageTitle';

const MILESTONES = [
  { year: '2002', title: 'Established', text: 'Founded in Chennai to make industrial heating elements.' },
  { year: '2008', title: 'Expanded', text: 'Grew production capacity and began supplying new industries.' },
  { year: '2015', title: 'Mutlur plant', text: 'Opened a second factory in Mutlur, near Chidambaram.' },
  { year: 'Now', title: 'Private Limited', text: 'Supplying custom heaters across India from two factories and two sales offices.' },
];

const VALUES = [
  { title: 'Precision', text: 'Every heater is built to the customer’s specification: wattage, size, sheath and terminals.' },
  { title: 'Reliability', text: 'Elements chosen for the conditions they will run in, so lines keep running.' },
  { title: 'Made to order', text: 'Form, sheath material and thermocouple type to suit the application, not a catalogue default.' },
];

export default function About() {
  usePageTitle('About Us', 'Indus Heaters Private Limited: industrial heater manufacturer in Chennai since 2002, with factories in Chennai and Mutlur and sales offices in Chennai and Coimbatore.');
  return (
    <>
      <PageHeader
        eyebrow="Our story"
        title="Precision. Experience. Trust."
        accent="Experience."
        lead={`Since ${COMPANY.foundedYear}, Indus Heaters has made heating elements that keep production lines running, for plastics, packaging, rubber and chemical plants across India.`}
        art="stamped"
      />

      <FactBand />

      <section className="il-split" aria-label="Private Limited">
        <img src={pvtCert} alt="Sign reading: A proud milestone, Indus Heaters is now Indus Heaters Private Limited" width="1600" height="900" loading="lazy" />
        <div>
          <p className="il-label">Company milestone</p>
          <Title><span>Indus Heaters </span><span className="il-blue-text">Private Limited</span></Title>
          <p>
            The business is now formally incorporated as {COMPANY.legalName}, building on {yearsLabel()} years of making industrial heaters.
            The same team, factories and phone numbers serve you as before.
          </p>
        </div>
      </section>

      <section className="il-section" aria-label="Milestones">
        <p className="il-label">History</p>
        <div className="il-head"><Title>Company <span className="il-inline il-blue-text">milestones</span></Title></div>
        <ol className="il-cells is-4 is-words">
          {MILESTONES.map((m, i) => (
            <Reveal key={m.year} as="li" index={i} className="il-cell">
              <span className="il-year">{m.year}</span>
              <h3>{m.title}</h3>
              <p>{m.text}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="il-section" aria-label="How we work">
        <p className="il-label">Values</p>
        <div className="il-head"><Title>Our core <span className="il-inline il-blue-text">principles</span></Title></div>
        <ul className="il-cells is-3 is-words">
          {VALUES.map((v, i) => (
            <Reveal key={v.title} as="li" index={i} className="il-cell">
              <h3>{v.title}</h3>
              <p>{v.text}</p>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="il-find" aria-label="Find us">
        <p className="il-label">Locations</p>
        <div className="il-head"><Title>Our <span className="il-inline il-blue-text">facilities</span></Title></div>
        <LocationsMap />
      </section>
    </>
  );
}
