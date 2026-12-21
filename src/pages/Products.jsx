import { useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { VStack } from '@astryxdesign/core/Layout';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import PageHeader from '../site/PageHeader';
import ProductCard from '../site/ProductCard';
import Reveal from '../site/Reveal';
import RouterLink from '../site/RouterLink';
import NeedPicker from '../site/NeedPicker';
import { NEEDS, INDUSTRIES, productsFor, withProducts } from '../data/needs';
import { useCatalogue } from '../data/catalogueContext';
import { searchProducts } from '../utils/productSearch';
import { photosOf } from '../utils/productPhotos';
import { whatsappLink } from '../utils/whatsapp';
import usePageTitle from '../hooks/usePageTitle';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, categories } = useCatalogue();

  const families = useMemo(
    () => categories.filter((c) => products.some((p) => p.category === c.slug)),
    [categories, products]
  );
  const slug = searchParams.get('category');
  const active = families.find((c) => c.slug === slug);
  // Or the buyer came by need ("water in a tank") or by industry
  const way = active ? null : ['need', 'industry'].find((k) => searchParams.has(k));
  const choices = way ? withProducts(way === 'need' ? NEEDS : INDUSTRIES, products) : [];
  const pick = choices.find((c) => c.slug === searchParams.get(way));
  const query = searchParams.get('q') || '';

  usePageTitle(
    (active || pick)?.label || 'Products',
    pick
      ? `${pick.label}: ${pick.lead} Made by Indus Heaters, Chennai.`
      : active
      ? `${active.label} from Indus Heaters, Chennai. ${active.desc || ''}`.trim()
      : 'Browse Indus Heaters products: tubular, cartridge, band, coil, hot runner, manifold and glass heaters, thermocouples and temperature controllers.'
  );

  // Category and search live in the address, so a filtered view can be shared and survives Back.
  const update = (changes, { replace = false } = {}) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setSearchParams(next, { replace });
  };
  const hrefFor = (key, s) => {
    const next = new URLSearchParams(searchParams);
    ['category', 'need', 'industry'].forEach((k) => next.delete(k));
    if (s) next.set(key, s);
    const qs = next.toString();
    return `/products${qs ? `?${qs}` : ''}`;
  };

  const results = searchProducts(pick ? productsFor(pick, products) : products.filter((p) => !active || p.category === active.slug), query);
  // All products: one block per family. A chosen family or a search: one plain list
  const groups = active || pick || query
    ? [{ items: results }]
    : families.map((c) => ({ slug: c.slug, label: c.label, desc: c.desc, items: results.filter((p) => p.category === c.slug) }));
  const links = [
    { slug: '', label: 'All products' },
    ...(pick ? choices : families).map((c) => ({ slug: c.slug, label: c.label })),
  ];
  const current = (active || pick)?.slug || '';

  // Bring the chosen name into view when the row is longer than the screen
  const row = useRef(null);
  useEffect(() => {
    const link = row.current?.querySelector('[aria-current]');
    if (link) row.current.scrollLeft = link.offsetLeft - (row.current.clientWidth - link.offsetWidth) / 2;
  }, [current, way]);

  const search = (
    <VStack width={480} maxWidth="100%" role="search">
      <TextInput
        type="search"
        label="Search products"
        size="lg"
        placeholder="e.g. water heater, oven, sensor…"
        hasClear
        value={query}
        onChange={(v) => update({ q: v }, { replace: true })}
        width="100%"
      />
    </VStack>
  );

  return (
    <>
      <PageHeader
        title={(active || pick)?.label || 'Our heaters'}
        accent={pick ? pick.label : active ? active.label.split(' ').pop() : 'heaters'}
        photo={active?.image || (pick && (way === 'industry' ? `/images/industries/${pick.slug}-880.webp` : photosOf(productsFor(pick, products)[0])[0].src))}
        lead={pick?.lead || active?.desc || 'We can make every heater in your size and power.'}
        aside={active || pick ? undefined : search}
      >
        {(active || pick) && search}
      </PageHeader>

      {!active && !pick && !query && (
        <section className="il-byneed" aria-label="What do you want to heat?">
          <h2 className="il-h3">What do you want to heat?</h2>
          <NeedPicker plain needs={withProducts(NEEDS, products)} products={products} />
        </section>
      )}

      <div className="il-catalogue">
          <nav aria-label={pick ? (way === 'need' ? 'What you want to heat' : 'Industries') : 'Product families'}>
            <ul className="il-fams" ref={row}>
              {links.map((l) => {
                return (
                  <li key={l.slug || 'all'}>
                    <RouterLink href={hrefFor(pick ? way : 'category', l.slug)} aria-current={current === l.slug ? 'page' : undefined}>
                      {l.label}
                    </RouterLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          <VStack gap={5} width="100%">
            {/* Shown when searching; always announced to screen readers */}
            <div aria-live="polite" className={query ? undefined : 'sr-only'}>
              <Text color="secondary">{results.length} {results.length === 1 ? 'product' : 'products'}{query && <> matching “{query}”</>}</Text>
            </div>

            {results.length === 0 ? (
              <EmptyState
                headingLevel={2}
                title={`No products match${query ? ` “${query}”` : ''}`}
                description="Try a shorter word, or look at all products. We can also make a heater from your drawing."
                actions={
                  <>
                    <Button label="Show all products" variant="primary" onClick={() => update({ q: '', category: '', need: '', industry: '' })} />
                    <Button
                      label="Ask us on WhatsApp"
                      variant="secondary"
                      href={whatsappLink(`Hi Indus Heaters, I'm looking for${query ? ` "${query}"` : ' a heater'}. Can you help?`)}
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  </>
                }
              />
            ) : (
              groups.map((g) => (
                <section key={g.slug || 'results'} className="il-family" aria-label={g.label || 'Products'}>
                  {g.label && (
                    <div className="il-family-head">
                      <h2 className="il-h3">{g.label}</h2>
                      {g.desc && <p>{g.desc}</p>}
                    </div>
                  )}
                  <ul className={`il-cards${g.label ? ' is-row' : ''}`}>
                    {g.items.map((p, i) => (
                      <Reveal as="li" key={p.id} index={i % 3}>
                        <ProductCard product={p} headingLevel={g.label ? 3 : 2} />
                      </Reveal>
                    ))}
                  </ul>
                </section>
              ))
            )}
          </VStack>
      </div>
    </>
  );
}
