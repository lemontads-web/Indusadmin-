import Title from './Title';
import Reveal from './Reveal';

// FOR THE CLIENT PRESENTATION ONLY. Home loads this file on the development server
// and never in the published site. To publish: have the company confirm the four
// steps, then remove the DEV check in Home.jsx.
const STEPS = [
  { title: 'You tell us', text: 'Send us a size, a photo or a drawing.', photo: '/images/closeup/serpentine-tubular-heaters-1200.webp' },
  { title: 'We check', text: 'We check the power and metal with you.', photo: '/images/closeup/high-density-cartridge-heaters-1200.webp' },
  { title: 'We make', text: 'We make it in our own factory.', photo: '/images/closeup/ceramic-band-heaters-1200.webp' },
  { title: 'We send', text: 'We supply factories all over India.', photo: '/images/closeup/mica-band-heaters-1200.webp' },
];

const Photo = ({ src }) => (
  <img src={src} alt="" width="1200" height="960" loading="lazy" decoding="async" style={{ width: '100%', height: 'auto', aspectRatio: '5 / 4', objectFit: 'cover' }} />
);

export default function SampleSections() {
  return (
      <section className="il-section" aria-label="How we make your heater">
        <div className="il-head"><Title>How we make <span className="il-inline il-blue-text">your heater</span></Title></div>
        <ol className="il-cells is-4 is-words">
          {STEPS.map((s, i) => (
            <Reveal as="li" key={s.title} index={i} className="il-cell">
              <Photo src={s.photo} />
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </Reveal>
          ))}
        </ol>
      </section>
  );
}
