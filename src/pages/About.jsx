import PageHeader from '../site/PageHeader';
import Reveal from '../site/Reveal';
import MilestoneGraph from '../site/MilestoneGraph';
import Title from '../site/Title';
import LocationsMap from '../components/LocationsMap';
import pvtCert from '../assets/pvt-limited.jpg';
import { COMPANY, yearsLabel } from '../data/company';
import usePageTitle from '../hooks/usePageTitle';

const MILESTONES = [
  { year: '2002', title: 'Started', text: 'We began making heaters in Chennai.' },
  { year: '2008', title: 'Grew', text: 'We made more heaters, for more kinds of factories.' },
  { year: '2015', title: 'Second factory', text: 'We opened a factory in Mutlur, near Chidambaram.' },
  { year: 'Now', title: 'Private Limited', text: 'We supply all of India from two factories and two sales offices.' },
];

export default function About() {
  usePageTitle('About Us', 'Indus Heaters Private Limited: industrial heater manufacturer in Chennai since 2002, with factories in Chennai and Mutlur and sales offices in Chennai and Coimbatore.');
  return (
    <>
      <PageHeader
        title="Precision. Experience. Trust."
        accent="Experience."
        lead={`Since ${COMPANY.foundedYear}, we have made heaters that keep factories running, for plastic, packaging, rubber and chemical companies across India.`}
        art="stamped"
      />

      <section className="il-split" aria-label="Private Limited">
        <img src={pvtCert} alt="Sign reading: A proud milestone, Indus Heaters is now Indus Heaters Private Limited" width="1600" height="900" loading="lazy" />
        <div>
          <Title><span>Indus Heaters </span><span className="il-blue-text">Private Limited</span></Title>
          <p>
            We are now a registered company, {COMPANY.legalName}, after {yearsLabel()} years of making heaters.
          </p>
        </div>
      </section>

      <section className="il-section" aria-label="Milestones">
        <div className="il-head"><Title>Company <span className="il-inline il-blue-text">milestones</span></Title></div>
        <MilestoneGraph labels={MILESTONES.map((m) => m.year)} />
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

      <section className="il-find" aria-label="Find us">
        <div className="il-head"><Title>Where <span className="il-inline il-blue-text">we are</span></Title></div>
        <LocationsMap />
      </section>
    </>
  );
}
