import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Grid } from '@astryxdesign/core/Grid';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Heading, Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Selector } from '@astryxdesign/core/Selector';
import { List } from '@astryxdesign/core/List';
import { Item } from '@astryxdesign/core/Item';
import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Card } from '@astryxdesign/core/Card';
import Band from '../site/Band';
import ProductCard from '../site/ProductCard';
import Reveal from '../site/Reveal';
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
  const options = [
    { value: 'all', label: `All products (${products.length})` },
    ...families.map((c) => ({ value: c.slug, label: `${c.label} (${countFor(c.slug)})` })),
  ];

  return (
    <>
      <Band padding={8} gap={4} label="Products">
        <HStack justify="between" vAlign="end" wrap="wrap" gap={6}>
          <VStack gap={2} maxWidth={640}>
            <Heading level={1} type="display-2">{active ? active.label : 'Products'}</Heading>
            <Text color="secondary">
              {active?.desc || 'Our full heater range. Choose a family, or search by name. Every product can be built to your size, wattage and voltage.'}
            </Text>
          </VStack>
          <VStack width={360} maxWidth="100%" role="search">
            <TextInput
              type="search"
              label="Search products"
              placeholder="e.g. immersion, thermocouple…"
              startIcon="search"
              hasClear
              value={query}
              onChange={(v) => update({ q: v }, { replace: true })}
              width="100%"
            />
          </VStack>
        </HStack>
      </Band>

      <Band padding={4} gap={6} label="Product list">
        <HStack gap={8} vAlign="start">
          {/* Families: a list of links from 1024 px, a dropdown below */}
          <VStack as="nav" aria-label="Product families" width={260} className="hidden lg:flex sticky top-24" gap={4}>
            <List density="compact" header={<Text weight="semibold">Families</Text>}>
              <Item as="li" label="All products" href={familyHref('')} isSelected={!active} endContent={<Text type="supporting" color="secondary" hasTabularNumbers>{products.length}</Text>} aria-current={!active ? 'page' : undefined} />
              {families.map((c) => (
                <Item
                  key={c.slug}
                  as="li"
                  label={c.label}
                  href={familyHref(c.slug)}
                  isSelected={active?.slug === c.slug}
                  aria-current={active?.slug === c.slug ? 'page' : undefined}
                  endContent={<Text type="supporting" color="secondary" hasTabularNumbers>{countFor(c.slug)}</Text>}
                />
              ))}
            </List>
            <Card variant="muted">
              <VStack gap={1}>
                <Text weight="semibold">Need something custom?</Text>
                <Text type="supporting" color="secondary">Any product can be made in your sizes, with J or K type thermocouples and SS316 sheaths.</Text>
              </VStack>
            </Card>
          </VStack>

          <VStack gap={5} width="100%">
            <HStack className="lg:hidden">
              <Selector
                label="Product family"
                options={options}
                value={active?.slug || 'all'}
                onChange={(v) => update({ category: v === 'all' ? '' : v })}
                width="100%"
              />
            </HStack>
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
              <Grid columns={{ minWidth: 240, repeat: 'fill' }} gap={6} as="ul">
                {results.map((p, i) => (
                  <Reveal as="li" key={p.id} index={i % 4}>
                    <ProductCard product={p} showCategory={!active} headingLevel={2} />
                  </Reveal>
                ))}
              </Grid>
            )}
          </VStack>
        </HStack>
      </Band>
    </>
  );
}
