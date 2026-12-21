import Title from './Title';
import Reveal from './Reveal';
import personPlastic from '../assets/samples/person-plastic.webp';
import personPackaging from '../assets/samples/person-packaging.webp';
import personFood from '../assets/samples/person-food-processing.webp';

// CLIENT PREVIEW. The quotes are placeholders and the people are AI-made, so the
// section says "sample" on the page. Keep that label until these are real quotes
// (and photos) that the customers agreed to show; then remove it.
const QUOTES = [
  { text: '“We sent a photo of our old band heater. They asked for the size and made one that fits our machine.”', name: 'Maintenance manager', from: 'Plastic moulding', photo: personPlastic },
  { text: '“We needed a few different sizes. We sent one list and got the price for all of them together.”', name: 'Purchase manager', from: 'Packaging', photo: personPackaging },
  { text: '“We were not sure which heater to use for our oven. They explained the choices in simple words.”', name: 'Production manager', from: 'Food processing', photo: personFood },
];

export default function SampleTestimonials() {
  return (
    <section className="il-section" aria-label="What customers say">
      <div className="il-head">
        <Title>What customers <span className="il-inline il-blue-text">say</span></Title>
        <p style={{ margin: 0 }}>Sample reviews. Real customer reviews will go here.</p>
      </div>
      <ul className="il-cells is-3 is-words">
        {QUOTES.map((q, i) => (
          <Reveal as="li" key={q.from} index={i} className="il-cell">
            <img src={q.photo} alt="" width="1000" height="800" loading="lazy" decoding="async" style={{ width: '100%', height: 'auto', aspectRatio: '5 / 4', objectFit: 'cover' }} />
            <p>{q.text}</p>
            <h3>{q.name}</h3>
            <p>{q.from} (sample)</p>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
