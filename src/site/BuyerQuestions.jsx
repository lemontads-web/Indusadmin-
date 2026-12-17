import Title from './Title';
import Reveal from './Reveal';

// Only things the website already promises or does. More answers (smallest
// order, delivery time, warranty) wait for the team: INDUS-DETAILS-FORM.xlsx.
const QUESTIONS = [
  { q: 'What should I send you?', a: 'The size, power and voltage, how many you need, and what you want to heat. A drawing or a photo also works.' },
  { q: 'What if I don’t know the size?', a: 'Leave it empty, or send us a photo on WhatsApp. We will ask you what we need to know.' },
  { q: 'What happens after I ask?', a: 'We read your request, then call or WhatsApp you with a price within one working day.' },
  { q: 'Can you make a special size?', a: 'Yes. We make heaters in the size, shape and power you need.' },
  { q: 'Can I ask for many heaters at once?', a: 'Yes. Add each one to your list, then send the whole list in one go.' },
  { q: 'Which heater is right for me?', a: 'Choose what you want to heat on our products page, or tell us about your machine and we will help you choose.' },
];

export default function BuyerQuestions() {
  return (
    <section className="il-section" aria-label="Questions buyers ask">
      <div className="il-head"><Title>Questions <span className="il-inline il-blue-text">buyers ask</span></Title></div>
      <ul className="il-cells is-3 is-words">
        {QUESTIONS.map((x, i) => (
          <Reveal as="li" key={x.q} index={i % 3} className="il-cell">
            <h3>{x.q}</h3>
            <p>{x.a}</p>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
