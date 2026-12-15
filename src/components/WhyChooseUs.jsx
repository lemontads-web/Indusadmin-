import SectionHeading from './SectionHeading';

// Why Indus Heaters: advice-led approach, in plain words, next to what we make to your drawing.
const reasons = [
  { title: 'The right watt density', desc: 'We help you choose the watt density that suits your machine, so the heater uses less power and lasts longer.' },
  { title: 'Less machine downtime', desc: 'A heater matched to the job runs cooler and fails less often, so your production line keeps running.' },
  { title: 'Built to your specification', desc: 'Wattage, voltage, size, sheath material and terminals made to your drawing, with what we know from years on the shop floor.' },
];

const spec = [
  ['Watt density', 'We advise on the right value for your machine'],
  ['Sheath', 'Stainless steel, copper, Inconel, titanium'],
  ['Wattage & voltage', 'To your drawing'],
  ['Size & shape', 'Straight, formed or coiled'],
  ['Terminals', 'To your drawing'],
];

const machines = ['Injection moulding machines', 'Blow moulding machines', 'Extruders', 'Packaging machines', 'Moulds and dies'];

export default function WhyChooseUs() {
  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-24 border-b border-muted/15" aria-labelledby="why-heading">
      <SectionHeading
        title={<span id="why-heading">Why customers choose Indus Heaters</span>}
        subtitle="We put theory into practice: every heater is chosen and built for the machine it goes into."
        theme="on-white"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
        <ol className="lg:col-span-6 border-t border-white/15">
          {reasons.map(({ title, desc }) => (
            <li key={title} className="py-7 border-b border-white/15">
              <h3 className="font-heading font-black uppercase text-xl sm:text-2xl tracking-tight text-primary">{title}</h3>
              <p className="mt-2 text-base sm:text-lg text-grey leading-normal font-normal max-w-md">{desc}</p>
            </li>
          ))}
        </ol>

        <div className="lg:col-span-6 rounded-3xl border border-[#1F7BFF]/40 bg-[#07101f]/80 backdrop-blur-sm p-6 sm:p-8 shadow-[0_0_60px_-20px_rgba(31,123,255,0.55)]">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#4D9BFF]">Made to your drawing</p>
          <dl className="mt-5 divide-y divide-white/10">
            {spec.map(([k, v]) => (
              <div key={k} className="grid grid-cols-5 gap-4 py-4">
                <dt className="col-span-2 font-extrabold uppercase tracking-wide text-sm text-primary">{k}</dt>
                <dd className="col-span-3 text-base text-grey">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="mt-12 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
        <h3 className="shrink-0 text-sm font-extrabold uppercase tracking-wider text-primary">We supply heaters for</h3>
        <ul className="flex flex-wrap gap-2">
          {machines.map((m) => (
            <li key={m} className="px-4 py-1.5 rounded-full border border-white/20 text-base text-grey">{m}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
