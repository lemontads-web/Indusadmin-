import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, Droplets, Cog, Wind, ArrowRight } from 'lucide-react';
import { useCatalogue } from '../data/catalogueContext';

// "Industries we serve" as an explorer: pick a group on the left (hover, click or
// arrow keys) and the panel shows its industries plus the heaters typically used there.
// `heaters` are category slugs (src/data/categories.js); unknown slugs are skipped.
const GROUPS = [
  {
    key: 'plastics',
    title: 'Plastics, packaging & rubber',
    icon: Package,
    blurb: 'Steady barrel, nozzle and mould temperatures for moulding, extrusion and sealing lines.',
    items: ['Plastic industry', 'PET preform blow moulding', 'Packaging industry', 'Corrugated industry', 'Rubber industry', 'Moulds and dies heating'],
    heaters: ['band-heaters', 'hot-runner-heaters', 'manifold-heaters', 'cartridge-heaters'],
  },
  {
    key: 'process',
    title: 'Process & fluids',
    icon: Droplets,
    blurb: 'Heating water, oil and chemicals, curing coatings and holding process temperatures.',
    items: ['Liquid heating (water, oil, chemical)', 'Food processing industry', 'Medical industry', 'Powder coating industry', 'Power plants', 'Foundry'],
    heaters: ['tubular-heaters', 'glass-heaters', 'thermocouples', 'temperature-controllers'],
  },
  {
    key: 'engineering',
    title: 'Engineering & automotive',
    icon: Cog,
    blurb: 'Compact, high-watt heat for dies, platens, tooling and production equipment.',
    items: ['Engineering sectors', 'Automotive industry', 'Kitchen equipment manufacturing'],
    heaters: ['cartridge-heaters', 'tubular-heaters', 'coil-heaters', 'thermocouples'],
  },
  {
    key: 'hvac',
    title: 'HVAC & domestic',
    icon: Wind,
    blurb: 'Air heating, defrost and everyday appliance elements built to size.',
    items: ['Air conditioning systems', 'Cold room industry', 'Domestic applications'],
    heaters: ['tubular-heaters', 'temperature-controllers'],
  },
];

export default function IndustryExplorer() {
  const { categories } = useCatalogue();
  const [active, setActive] = useState(0);
  const tabRefs = useRef([]);
  const group = GROUPS[active];
  const heaters = group.heaters.map((slug) => categories.find((c) => c.slug === slug)).filter(Boolean);

  // Tabs pattern: arrow keys move between groups
  const onKeyDown = (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? GROUPS.length - 1 : (active + step + GROUPS.length) % GROUPS.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 border border-muted/40">
      {/* Group list: 2 × 2 grid on phones and tablets, a column on desktop */}
      <div
        role="tablist"
        aria-label="Industry groups"
        aria-orientation="vertical"
        onKeyDown={onKeyDown}
        className="lg:col-span-4 grid grid-cols-2 lg:flex lg:flex-col border-b lg:border-b-0 lg:border-r border-muted/40"
      >
        {GROUPS.map((g, i) => {
          const Icon = g.icon;
          const selected = i === active;
          return (
            <button
              key={g.key}
              ref={(el) => { tabRefs.current[i] = el; }}
              type="button"
              role="tab"
              id={`ind-tab-${g.key}`}
              aria-selected={selected}
              aria-controls="ind-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(i)}
              onMouseEnter={() => setActive(i)}
              className={`group relative min-w-0 flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 text-left p-4 lg:px-5 lg:py-6 border-muted/40 [&:nth-child(odd)]:border-r [&:nth-child(-n+2)]:border-b lg:[&:nth-child(odd)]:border-r-0 lg:border-b lg:last:border-b-0 transition-colors duration-300 ${
                selected ? 'bg-accent/5' : 'bg-white hover:bg-muted/5'
              }`}
            >
              {/* Blue marker: along the bottom on phones, the left edge on desktop */}
              <span
                aria-hidden="true"
                className={`absolute bg-accent transition-transform duration-300 left-0 bottom-0 h-[3px] w-full origin-left lg:h-full lg:w-[3px] lg:top-0 lg:origin-top ${
                  selected ? 'scale-100' : 'scale-0'
                }`}
              />
              <span
                className={`flex items-center justify-center w-11 h-11 shrink-0 border transition-colors duration-300 ${
                  selected ? 'bg-accent border-accent text-white' : 'border-muted/40 text-accent group-hover:border-accent'
                }`}
                aria-hidden="true"
              >
                <Icon className="w-5 h-5" />
              </span>
              <span className="min-w-0">
                <span className={`block text-base lg:text-lg leading-snug transition-colors ${selected ? 'text-accent font-medium' : 'text-primary'}`}>{g.title}</span>
                <span className="block text-sm text-grey">{g.items.length} industries</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Panel for the selected group */}
      <div
        role="tabpanel"
        id="ind-panel"
        aria-labelledby={`ind-tab-${group.key}`}
        className="lg:col-span-8 p-6 sm:p-8 lg:p-10 min-h-[26rem] bg-white"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={group.key}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <h3 className="font-heading text-2xl sm:text-4xl font-light normal-case text-primary tracking-tight text-balance">{group.title}</h3>
            <p className="mt-2 text-base text-primary max-w-xl">{group.blurb}</p>

            <ul className="mt-6 flex flex-wrap gap-2" aria-label={`Industries in ${group.title}`}>
              {group.items.map((item, i) => (
                <motion.li
                  key={item}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: 0.05 + i * 0.04 }}
                  className="px-3 py-1.5 border border-muted/40 bg-muted/5 text-base text-primary hover:border-accent hover:text-accent transition-colors"
                >
                  {item}
                </motion.li>
              ))}
            </ul>

            {heaters.length > 0 && (
              <>
                <h4 className="mt-8 mb-3 text-sm font-medium normal-case text-grey">Heaters typically used here</h4>
                <ul className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {heaters.map((cat) => (
                    <li key={cat.slug}>
                      <Link
                        to={`/products?category=${cat.slug}`}
                        className="group/h block h-full border border-muted/40 bg-white hover:border-accent hover:-translate-y-1 hover:shadow-lg hover:shadow-accent/10 transition-[translate,box-shadow,border-color] duration-300"
                      >
                        <span className="block relative aspect-[4/3] overflow-hidden border-b border-muted/40">
                          {cat.image && (
                            <img src={cat.image} alt="" width="240" height="180" loading="lazy"
                              className="absolute inset-0 w-full h-full p-3 object-contain group-hover/h:scale-110 transition-transform duration-500" />
                          )}
                        </span>
                        <span className="flex items-center justify-between gap-2 px-3 py-2.5 text-sm text-primary group-hover/h:text-accent transition-colors">
                          {cat.label}
                          <ArrowRight className="w-4 h-4 shrink-0 -translate-x-1 opacity-0 group-hover/h:translate-x-0 group-hover/h:opacity-100 transition-[translate,opacity] duration-300" aria-hidden="true" />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
