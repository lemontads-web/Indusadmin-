import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { SplitReveal, Parallax } from './ScrollFx';
import categoryPlaceholder from '../assets/logo-blue.png';

const TONES = ['tone-electric', 'tone-red', 'tone-copper', 'tone-steel'];

// One oversized row per heater range: huge product on a lit stage, giant number, heavy name.
export default function BigProducts({ categories }) {
  return (
    <div className="space-y-20 sm:space-y-28 lg:space-y-36">
      {categories.map((cat, i) => {
        const flip = i % 2 === 1;
        return (
          <article key={cat.slug} className={`${TONES[i % TONES.length]} relative grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12`}>
            <Link
              to={`/products?category=${cat.slug}`}
              aria-label={`${cat.label} heaters`}
              className={`group relative z-10 lg:col-span-7 ${flip ? 'lg:order-2' : ''}`}
            >
              <Parallax from={40} to={-40}>
                <div
                  className="light-zone relative aspect-[16/10] overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] border border-white/40 shadow-[0_40px_90px_-30px_var(--tone-glow)] group-hover:shadow-[0_50px_110px_-24px_var(--tone-glow)] transition-shadow duration-500"
                  style={{ background: 'radial-gradient(90% 80% at 50% 25%, #ffffff 0%, var(--tone-soft) 100%)' }}
                >
                  <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[var(--tone)] via-[#B87333] to-[#AEB9C6]" />
                  {cat.image ? (
                    <img
                      src={cat.image}
                      alt=""
                      width="898"
                      height="500"
                      loading={i < 3 ? 'eager' : 'lazy'}
                      decoding="async"
                      className="absolute inset-0 w-full h-full p-6 sm:p-10 object-contain drop-shadow-[0_24px_30px_rgba(11,18,32,0.25)] group-hover:scale-[1.07] group-hover:-rotate-1 transition-transform duration-700 ease-out"
                    />
                  ) : (
                    <img src={categoryPlaceholder} alt="" width="1460" height="202" loading="lazy" className="absolute inset-0 m-auto w-1/2 h-auto object-contain opacity-60" />
                  )}
                </div>
              </Parallax>
            </Link>

            <div className={`relative z-10 lg:col-span-5 ${flip ? 'lg:order-1' : ''}`}>
              <h3 className="hl font-black text-[clamp(2.4rem,6vw,4.6rem)] text-primary">
                <SplitReveal text={cat.label} />
              </h3>
              <p className="mt-5 max-w-md text-grey text-base sm:text-lg leading-normal font-normal">{cat.desc}</p>
              <Link
                to={`/products?category=${cat.slug}`}
                className="volt-btn group/btn mt-7 inline-flex items-center gap-3 bg-[#1F7BFF] hover:bg-[#3D8BFF] text-white font-heading font-extrabold uppercase tracking-wider text-sm px-7 py-4 rounded-full transition-colors"
              >
                Explore range
                <ArrowUpRight className="w-5 h-5 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" aria-hidden="true" />
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
