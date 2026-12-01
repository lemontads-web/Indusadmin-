import { Zap, Timer, Ruler } from 'lucide-react';
import SectionHeading from './SectionHeading';

// Why Indus Heaters: the advice-led approach from the original indusheaters.com,
// in plain words. Plus the machines we supply heaters for.
const reasons = [
  {
    icon: Zap,
    title: 'The right watt density',
    desc: 'We help you choose the watt density that suits your machine, so the heater uses less power and lasts longer.',
  },
  {
    icon: Timer,
    title: 'Less machine downtime',
    desc: 'A heater matched to the job runs cooler and fails less often, so your production line keeps running.',
  },
  {
    icon: Ruler,
    title: 'Built to your specification',
    desc: 'Wattage, voltage, size, sheath material and terminals made to your drawing — we share what we know from years on the shop floor.',
  },
];

const machines = ['Injection moulding machines', 'Blow moulding machines', 'Extruders', 'Packaging machines', 'Moulds and dies'];

export default function WhyChooseUs() {
  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20 border-b border-muted/15" aria-labelledby="why-heading">
      <SectionHeading
        title={<span id="why-heading">Why customers choose Indus Heaters</span>}
        subtitle="We put theory into practice: every heater is chosen and built for the machine it goes into."
        theme="on-white"
      />

      <div className="grid grid-cols-1 md:grid-cols-3 border-l border-t border-muted/40">
        {reasons.map(({ icon, title, desc }) => {
          const Icon = icon;
          return (
          <div
            key={title}
            className="group relative p-8 bg-white border-r border-b border-muted/40 hover:z-10 hover:bg-accent/[0.04] hover:-translate-y-1 hover:shadow-xl hover:shadow-accent/10 transition-[translate,box-shadow,background-color] duration-300"
          >
            <span className="mb-6 flex items-center justify-center w-12 h-12 border border-muted/40 text-accent group-hover:bg-accent group-hover:border-accent group-hover:text-white transition-colors duration-300" aria-hidden="true">
              <Icon className="w-6 h-6" />
            </span>
            <div className="relative inline-block mb-3">
              <h3 className="font-heading text-2xl font-light text-primary normal-case">{title}</h3>
              <span className="absolute -bottom-0.5 left-0 w-0 h-[1.5px] bg-accent transition-[width] duration-300 group-hover:w-full" aria-hidden="true" />
            </div>
            <p className="text-base text-primary leading-normal font-normal">{desc}</p>
          </div>
          );
        })}
      </div>

      {/* Machines we supply heaters for */}
      <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
        <h3 className="shrink-0 text-base font-medium normal-case text-primary">We supply heaters for</h3>
        <ul className="flex flex-wrap gap-2">
          {machines.map((m) => (
            <li key={m} className="px-3 py-1.5 border border-muted/40 bg-muted/5 text-base text-primary hover:border-accent hover:bg-accent hover:text-white transition-colors duration-300">
              {m}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
