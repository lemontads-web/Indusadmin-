import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Grid } from '@astryxdesign/core/Grid';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import Band from '../site/Band';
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
  const countFor = (s) => products.filter((p) => p.category === s).length;
  const links = [
    { slug: '', label: 'All products', count: products.length },
    ...families.map((c) => ({ slug: c.slug, label: c.label, count: countFor(c.slug) })),
  ];

  return (
    <>
      <PageHeader
        eyebrow={active ? 'Product family' : 'Catalogue'}
        title={active ? active.label : 'Heaters built to your size'}
        heat={active ? active.label.split(' ').pop() : 'your size'}
        photo={active ? { src: active.image, category: active.slug } : undefined}
        lead={active?.desc || `${products.length} products in ${families.length} families. Choose a family or search by name; every one can be built to your size, wattage and voltage.`}
      >
        <VStack width={480} maxWidth="100%" role="search" paddingBlockStart={2}>
          <TextInput
            type="search"
            label="Search products"
            isLabelHidden
            size="lg"
            placeholder="Search heaters, e.g. immersion, thermocouple…"
            startIcon="search"
            hasClear
            value={query}
            onChange={(v) => update({ q: v }, { replace: true })}
            width="100%"
          />
        </VStack>
      </PageHeader>

      <Band padding={8} gap={6} label="Product list">
        <div className="lg:grid lg:grid-cols-[260px_1fr] gap-x-10 grid gap-y-6 items-start">
          {/* Families: a list beside the products from 1024 px, a scrolling row above them below */}
          <nav aria-label="Product families" className="lg:sticky lg:top-24 min-w-0">
            <ul className="il-fams">
              {links.map((l) => {
                const current = (active?.slug || '') === l.slug;
                return (
                  <li key={l.slug || 'all'}>
                    <RouterLink href={familyHref(l.slug)} aria-current={current ? 'page' : undefined}>
                      {l.label} <span className="il-label is-plain">{l.count}</span>
                    </RouterLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          <VStack gap={5} width="100%">
            <Text color="secondary" aria-live="polite">
              {results.length} {results.length === 1 ? 'product' : 'products'}
              {query && <> matching “{query}”</>}
            </Text>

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
              <Grid columns={{ minWidth: 260, repeat: 'fill' }} gap={4} as="ul">
                {results.map((p, i) => (
                  <Reveal as="li" key={p.id} index={i % 4}>
                    <ProductCard product={p} showCategory={!active} headingLevel={2} index={i} />
                  </Reveal>
                ))}
              </Grid>
            )}
          </VStack>
        </div>
      </Band>
    </>
  );
}
