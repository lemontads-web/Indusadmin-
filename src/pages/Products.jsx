import { useMemo } from 'react';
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
import { useCatalogue } from '../data/catalogueContext';
import { searchProducts } from '../utils/productSearch';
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
  const query = searchParams.get('q') || '';

  usePageTitle(
    active ? active.label : 'Products',
    active
      ? `${active.label} from Indus Heaters, Chennai. ${active.desc || ''}`.trim()
      : 'Browse Indus Heaters products: tubular, cartridge, band, coil, hot runner, manifold and glass heaters, thermocouples and temperature controllers.'
  );

  // Category and search live in the address, so a filtered view can be shared and survives Back.
  const update = (changes, { replace = false } = {}) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setSearchParams(next, { replace });
  };
  const familyHref = (s) => {
    const next = new URLSearchParams(searchParams);
    if (s) next.set('category', s); else next.delete('category');
    const qs = next.toString();
    return `/products${qs ? `?${qs}` : ''}`;
  };

  const results = searchProducts(products.filter((p) => !active || p.category === active.slug), query);
  // All products: one block per family. A chosen family or a search: one plain list
  const groups = active || query
    ? [{ items: results }]
    : families.map((c) => ({ slug: c.slug, label: c.label, items: results.filter((p) => p.category === c.slug) }));
  const links = [
    { slug: '', label: 'All products' },
    ...families.map((c) => ({ slug: c.slug, label: c.label })),
  ];

  const search = (
    <VStack width={480} maxWidth="100%" role="search">
      <TextInput
        type="search"
        label="Search products"
        size="lg"
        placeholder="e.g. immersion, thermocouple…"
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
        eyebrow="Product catalogue"
        title={active ? active.label : 'Product range'}
        accent={active ? active.label.split(' ').pop() : 'range'}
        photo={active?.image}
        lead={active?.desc || 'Choose a family or search by name. Every heater can be built to your size, wattage and voltage.'}
        aside={active ? undefined : search}
      >
        {active && search}
      </PageHeader>

      <div className="il-catalogue">
          <nav aria-label="Product families">
            <ul className="il-fams">
              {links.map((l) => {
                const current = (active?.slug || '') === l.slug;
                return (
                  <li key={l.slug || 'all'}>
                    <RouterLink href={familyHref(l.slug)} aria-current={current ? 'page' : undefined}>
                      {l.label}
                    </RouterLink>
                  </li>
                );
              })}
            </ul>
            <p className="il-note"><strong>Not on the list?</strong> Any size, sheath and thermocouple type can be made to order. Send us a drawing or photo.</p>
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
                description="Try a shorter word or look in all families. We also build heaters to your drawing."
                actions={
                  <>
                    <Button label="Show all products" variant="primary" onClick={() => update({ q: '', category: '' })} />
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
                      <RouterLink href={familyHref(g.slug)} className="il-more" aria-label={`Only ${g.label}`}><span>Show only these</span></RouterLink>
                    </div>
                  )}
                  <ul className="il-cards">
                    {g.items.map((p, i) => (
                      <Reveal as="li" key={p.id} index={i % 3}>
                        <ProductCard product={p} showCategory={Boolean(query)} headingLevel={g.label ? 3 : 2} />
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
