import { Button } from '@astryxdesign/core/Button';
import PageHeader from '../site/PageHeader';
import Reveal from '../site/Reveal';
import Title from '../site/Title';
import ScrollText from '../site/ScrollText';
import LocationsMap from '../components/LocationsMap';
import pvtCert from '../assets/pvt-limited.jpg';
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
  return (
    <>
      <PageHeader
        title={`Making heaters in Chennai since ${COMPANY.foundedYear}`}
        accent={`since ${COMPANY.foundedYear}`}
        lead="Indus Heaters makes heating elements that keep production lines running, for plastics, packaging, rubber and chemical plants across India."
        art="stamped"
      >
        <div className="il-actions">
          <Button label="See our products" variant="primary" size="lg" href="/products" />
          <Button label="Contact us" variant="secondary" size="lg" href="/contact" />
        </div>
      </PageHeader>

      <section className="il-steps-wrap" aria-label="Milestones">
        <Title><span>From one workshop </span><span className="il-blue-text">to two factories</span></Title>
        <ol className="il-steps">
          {MILESTONES.map((m, i) => (
            <Reveal key={m.year} as="li" index={i}>
              <span className="il-year">{m.year}</span>
              <h3>{m.title}</h3>
              <p>{m.text}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="il-split il-dark" aria-label="Private Limited">
        <img src={pvtCert} alt="Sign reading: A proud milestone, Indus Heaters is now Indus Heaters Private Limited" width="1600" height="900" loading="lazy" />
        <div>
          <Title>Now Private Limited</Title>
          <ScrollText>
            The business is now formally incorporated as {COMPANY.legalName}, building on {yearsLabel()} years of making industrial heaters.
            The same team, factories and phone numbers serve you as before.
          </ScrollText>
        </div>
      </section>

      <section className="il-steps-wrap il-on-blue" aria-label="How we work">
        <Title>How we work</Title>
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
        <Title><span>Two factories. </span><span className="il-blue-text">Two sales offices.</span></Title>
        <LocationsMap />
      </section>
    </>
  );
}
