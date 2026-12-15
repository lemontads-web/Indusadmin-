import { ArrowRight, FileText, MessageCircle, Truck } from 'lucide-react';
import { Grid } from '@astryxdesign/core/Grid';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Heading, Text } from '@astryxdesign/core/Text';
import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { ClickableCard } from '@astryxdesign/core/ClickableCard';
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList';
import { Link } from '@astryxdesign/core/Link';
import Band from '../site/Band';
import Photo from '../site/Photo';
import HomeBanners from '../site/HomeBanners';
import Drawing from '../site/Drawing';
import { CALLOUTS } from '../site/drawingCallouts';
import { useCatalogue } from '../data/catalogueContext';
import { COMPANY, yearsLabel } from '../data/company';
import { whatsappLink } from '../utils/whatsapp';
import usePageTitle from '../hooks/usePageTitle';

// Category photos are 898 x 500; product photos 1400 x 933.
const PHOTO = { width: 898, height: 500, ratio: 898 / 500 };
// Hero gallery: four real parts, each tile names the product (the Workshop signature).
const HERO_PRODUCTS = ['ceramic-band-heaters', 'high-density-cartridge-heaters', 'spring-coil-heaters', 'u-shaped-tubular-heaters'];

const STEPS = [
  { icon: FileText, title: 'Send your drawing or pick a product', text: 'Add products to your enquiry list, or send a drawing, photo or the old heater’s details.' },
  { icon: MessageCircle, title: 'We confirm the spec and price', text: 'An engineer checks wattage, voltage, size and sheath with you, and you get a price within one working day.' },
  { icon: Truck, title: 'Made in our factory and dispatched', text: 'Your heaters are built in Chennai or Mutlur and sent to you, anywhere in India.' },
];

const REASONS = [
  { title: 'The right watt density', text: 'We help you choose the watt density that suits your machine, so the heater uses less power and lasts longer.' },
  { title: 'Less machine downtime', text: 'A heater matched to the job runs cooler and fails less often, so your line keeps running.' },
  { title: 'Built to your specification', text: 'Wattage, voltage, size, sheath material and terminals made to your drawing.' },
];

const INDUSTRIES = [
  ['Plastics, packaging and rubber', 'Injection and blow moulding, extrusion, PET preforms, sealing and corrugation lines, moulds and dies.'],
  ['Process and fluids', 'Water, oil and chemical heating, food processing, powder coating, foundries and power plants.'],
  ['Engineering and automotive', 'Dies, platens and tooling, automotive plants and kitchen equipment makers.'],
  ['HVAC and domestic', 'Air heating, defrost for cold rooms and air conditioning, and appliance elements.'],
];

// Brass step number: a small detail accent, never an action colour (brand guide).
const StepNumber = ({ n, pad = true }) => (
  <Text weight="bold" size="2xl" hasTabularNumbers style={{ color: 'var(--ih-brass)' }} aria-hidden="true">
    {pad ? String(n).padStart(2, '0') : n}
  </Text>
);

export default function Home() {
  usePageTitle(
    null,
    'Indus Heaters, Chennai: tubular, cartridge, band, coil and hot runner heaters made to your drawing since 2002. Get a price within one working day.'
  );
  const { categories, products, banners } = useCatalogue();
  const homeBanners = banners.filter((b) => b.placement === 'home_hero');
  const shown = categories.filter((c) => products.some((p) => p.category === c.slug));
  const hero = HERO_PRODUCTS.map((slug) => products.find((p) => p.slug === slug)).filter((p) => p?.images?.[0]);
  const countIn = (slug) => products.filter((p) => p.category === slug).length;

  return (
    <>
      {/* Hero: a big statement beside a "bench" of real parts, each named */}
      <Band padding={10} gap={8} label="Introduction">
        <Grid columns={{ minWidth: 340, repeat: 'fit' }} gap={10} align="center">
          <VStack gap={6}>
            <VStack gap={4}>
              <Text weight="semibold" style={{ color: 'var(--ih-brass)' }}>Chennai and Mutlur, since {COMPANY.foundedYear}</Text>
              <Heading level={1} type="display-1" textWrap="balance">
                Heating elements made to your drawing
              </Heading>
              <Text type="large" color="secondary" textWrap="pretty">
                Tubular, cartridge, band, coil and hot runner heaters from our own two factories, for plastics, packaging, rubber and engineering lines. A price within one working day.
              </Text>
            </VStack>
            <HStack gap={3} wrap="wrap">
              <Button label="Request a quote" variant="primary" size="lg" href="/enquiry" endContent={<Icon icon={ArrowRight} color="inherit" size="sm" />} />
              <Button label="See all products" variant="secondary" size="lg" href="/products" />
            </HStack>
            <HStack gap={8} wrap="wrap" paddingBlockStart={2}>
              {[[`${yearsLabel()}`, 'years making heaters'], ['500+', 'custom configurations'], [String(COMPANY.locations.length), 'locations in Tamil Nadu']].map(([n, l]) => (
                <VStack key={l} gap={0.5}>
                  <Text size="3xl" weight="bold" hasTabularNumbers>{n}</Text>
                  <Text type="supporting" color="secondary">{l}</Text>
                </VStack>
              ))}
            </HStack>
          </VStack>

          {hero.length > 0 && (
            <Grid columns={2} gap={3}>
              {hero.map((p, i) => (
                <ClickableCard key={p.slug} label={p.name} href={`/products/${p.category}/${p.slug}`} padding={0} variant="transparent">
                  <VStack gap={2}>
                    <Photo src={p.images[0]} alt={p.imageAlts?.[0] || p.name} width={1400} height={933} ratio={1} fit="cover" priority={i < 2} />
                    <VStack gap={0} paddingInline={1}>
                      <Text weight="semibold" maxLines={1}>{p.name}</Text>
                      <Text type="supporting" color="secondary">{p.categoryLabel}</Text>
                    </VStack>
                  </VStack>
                </ClickableCard>
              ))}
            </Grid>
          )}
        </Grid>
        <HomeBanners banners={homeBanners} />
      </Band>

      {/* Signature: the part, marked up like a technical drawing */}
      <Band tone="mist" padding={10} label="Made to your drawing">
        <Grid columns={{ minWidth: 340, repeat: 'fit' }} gap={10} align="center">
          <Drawing />
          <VStack gap={5}>
            <VStack gap={2}>
              <Heading level={2} type="display-3">Tell us four things. We build the rest.</Heading>
              <Text color="secondary">No catalogue number needed. Send a drawing, a photo of the old heater, or just these details.</Text>
            </VStack>
            <VStack gap={4} as="ol">
              {CALLOUTS.map((c) => (
                <HStack key={c.n} gap={3} vAlign="start" as="li">
                  <StepNumber n={c.n} pad={false} />
                  <VStack gap={0.5}>
                    <Text weight="semibold">{c.title}</Text>
                    <Text color="secondary">{c.text}</Text>
                  </VStack>
                </HStack>
              ))}
            </VStack>
            <HStack gap={3} wrap="wrap">
              <Button label="Send your drawing" variant="primary" href="/enquiry" />
              <Button label="Ask on WhatsApp" variant="secondary" href={whatsappLink('Hi Indus Heaters, I have a drawing for a heater.')} target="_blank" rel="noopener noreferrer" />
            </HStack>
          </VStack>
        </Grid>
      </Band>

      {/* Full range */}
      <Band padding={10} label="Product range">
        <HStack justify="between" vAlign="end" wrap="wrap" gap={4}>
          <VStack gap={2} maxWidth={640}>
            <Heading level={2}>Our heater range</Heading>
            <Text color="secondary">{products.length} products in {shown.length} families. Every one can be built to your size, wattage and voltage.</Text>
          </VStack>
          <Button label="Browse all products" variant="secondary" href="/products" />
        </HStack>
        <Grid columns={{ minWidth: 260, repeat: 'fill' }} gap={6}>
          {shown.map((c) => (
            <ClickableCard key={c.slug} label={`${c.label}, ${countIn(c.slug)} products`} href={`/products?category=${c.slug}`} padding={0} variant="transparent">
              <VStack gap={3}>
                <Photo src={c.image} alt={c.label} width={PHOTO.width} height={PHOTO.height} ratio={PHOTO.ratio} />
                <VStack gap={1} paddingInline={1} paddingBlockEnd={2}>
                  <HStack justify="between" vAlign="center" gap={2}>
                    <Heading level={3}>{c.label}</Heading>
                    <Text type="supporting" color="secondary" hasTabularNumbers>{countIn(c.slug)}</Text>
                  </HStack>
                  <Text color="secondary">{c.desc}</Text>
                </VStack>
              </VStack>
            </ClickableCard>
          ))}
        </Grid>
      </Band>

      {/* How ordering works */}
      <Band tone="mist" padding={10} label="How ordering works">
        <Heading level={2}>How ordering works</Heading>
        <Grid columns={{ minWidth: 260, repeat: 'fit' }} gap={8}>
          {STEPS.map((s, i) => (
            <VStack key={s.title} gap={2}>
              <HStack gap={3} vAlign="center">
                <StepNumber n={i + 1} />
                <Icon icon={s.icon} color="secondary" />
              </HStack>
              <Heading level={3}>{s.title}</Heading>
              <Text color="secondary">{s.text}</Text>
            </VStack>
          ))}
        </Grid>
        <HStack gap={3} wrap="wrap">
          <Button label="Start an enquiry" variant="primary" href="/enquiry" />
          <Button label="Ask on WhatsApp" variant="secondary" href={whatsappLink('Hi Indus Heaters, I have an enquiry.')} target="_blank" rel="noopener noreferrer" />
        </HStack>
      </Band>

      {/* Why us + industries */}
      <Band padding={10} gap={10} label="Why Indus Heaters">
        <Grid columns={{ minWidth: 320, repeat: 'fit' }} gap={10}>
          <VStack gap={5}>
            <Heading level={2}>Why plants choose us</Heading>
            <VStack gap={5} as="ul">
              {REASONS.map((r) => (
                <VStack key={r.title} gap={1} as="li">
                  <Heading level={3}>{r.title}</Heading>
                  <Text color="secondary">{r.text}</Text>
                </VStack>
              ))}
            </VStack>
            <Link href="/about" isStandalone>More about Indus Heaters</Link>
          </VStack>
          <VStack gap={5}>
            <Heading level={2}>Industries we supply</Heading>
            <MetadataList label={{ position: 'top' }}>
              {INDUSTRIES.map(([name, text]) => (
                <MetadataListItem key={name} label={name}>
                  <Text>{text}</Text>
                </MetadataListItem>
              ))}
            </MetadataList>
          </VStack>
        </Grid>
      </Band>

      {/* Closing call to action */}
      <Band tone="mist" padding={10} label="Request a quote">
        <HStack justify="between" vAlign="center" wrap="wrap" gap={6}>
          <VStack gap={2} maxWidth={640}>
            <Heading level={2}>Have a drawing or an old heater to replace?</Heading>
            <Text color="secondary">Send it to us. We reply with a price within one working day, by phone or WhatsApp.</Text>
          </VStack>
          <HStack gap={3} wrap="wrap">
            <Button label="Request a quote" variant="primary" size="lg" href="/enquiry" />
            <Button label={`Call ${COMPANY.phone}`} variant="secondary" size="lg" href={`tel:${COMPANY.phone.replace(/[^\d+]/g, '')}`} />
          </HStack>
        </HStack>
      </Band>
    </>
  );
}
