import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Grid } from '@astryxdesign/core/Grid';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Heading, Text } from '@astryxdesign/core/Text';
import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { TextInput } from '@astryxdesign/core/TextInput';
import { AspectRatio } from '@astryxdesign/core/AspectRatio';
import Band from '../site/Band';
import Photo from '../site/Photo';
import RouterLink from '../site/RouterLink';
import HomeBanners from '../site/HomeBanners';
import Drawing from '../site/Drawing';
import Reveal from '../site/Reveal';
import CountUp from '../site/CountUp';
import SpecTicker from '../site/SpecTicker';
import FamilyIndex from '../site/FamilyIndex';
import useInView from '../site/useInView';
import { CALLOUTS } from '../site/drawingCallouts';
import { useCatalogue } from '../data/catalogueContext';
import { COMPANY, yearsLabel } from '../data/company';
import { whatsappLink } from '../utils/whatsapp';
import { specLine } from '../utils/specSummary';
import usePageTitle from '../hooks/usePageTitle';

// Option B "Forge" home. Editorial, dark, numbered sections.
const SPECIMENS = ['ceramic-band-heaters', 'high-density-cartridge-heaters', 'spring-coil-heaters', 'u-shaped-tubular-heaters'];
const HEADLINE_LINES = [['Heat,'], ['made to'], ['measure.', true]];

const STEPS = [
  { title: 'Send the drawing', text: 'Or a photo of the old heater, or just the size, voltage and wattage.' },
  { title: 'We check the spec', text: 'An engineer confirms the details and the right watt density with you.' },
  { title: 'You get a price', text: 'Within one working day, on the phone or WhatsApp.' },
  { title: 'Made and shipped', text: 'Built in Chennai or Mutlur and dispatched anywhere in India.' },
];

// [name, what they heat, family, photo]
const INDUSTRIES = [
  ['Plastics and packaging', 'Barrels, nozzles, moulds and sealing jaws.', 'band-heaters', '/images/products/main-image9.jpg'],
  ['Process and fluids', 'Water, oil and chemicals, coating and curing.', 'tubular-heaters', '/images/products/main-image7.jpg'],
  ['Engineering and dies', 'Dies, platens, tooling and hot runners.', 'cartridge-heaters', '/images/products/main-image3.jpg'],
  ['HVAC and air', 'Air heating, defrost and appliance elements.', 'tubular-heaters', '/images/products/main-image10.jpg'],
];

// Mono section label: "01 / The range"
const SectionLabel = ({ n, children }) => (
  <span className="ih-mono"><span className="ih-mono-molten">{String(n).padStart(2, '0')}</span>{` / ${children}`}</span>
);

// Four steps with big outlined Molten numerals
function Process() {
  return (
    <Grid columns={{ minWidth: 220, repeat: 'fit' }} gap={8} as="ol">
      {STEPS.map((s, i) => (
        <Reveal key={s.title} gap={3} as="li" index={i} className="ih-rule" paddingBlockStart={4}>
          <span className="ih-numeral" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
          <Heading level={3}>{s.title}</Heading>
          <Text color="secondary">{s.text}</Text>
        </Reveal>
      ))}
    </Grid>
  );
}

// Big numbers that count once when they scroll into view
function Numbers({ products }) {
  const ref = useRef(null);
  useInView(ref);
  const rows = [[`${yearsLabel()}`, 'Years making heaters'], ['500+', 'Custom configurations'], [String(products), 'Products in the range'], [String(COMPANY.locations.length), 'Sites in Tamil Nadu']];
  return (
    <Grid ref={ref} columns={{ minWidth: 200, repeat: 'fit' }} gap={6}>
      {rows.map(([n, l]) => (
        <VStack key={l} gap={2} className="ih-rule" paddingBlockStart={4}>
          <CountUp value={n} size="4xl" weight="bold" />
          <span className="ih-mono">{l}</span>
        </VStack>
      ))}
    </Grid>
  );
}

export default function Home() {
  usePageTitle(
    null,
    'Indus Heaters, Chennai: tubular, cartridge, band, coil and hot runner heaters made to your drawing since 2002. Get a price within one working day.'
  );
  const { categories, products, banners } = useCatalogue();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const homeBanners = banners.filter((b) => b.placement === 'home_hero');
  const families = categories.filter((c) => products.some((p) => p.category === c.slug));
  const specimens = SPECIMENS.map((slug) => products.find((p) => p.slug === slug)).filter((p) => p?.images?.[0]);
  const countIn = (slug) => products.filter((p) => p.category === slug).length;
  const headline = HEADLINE_LINES.map(([t]) => t).join(' ');

  return (
    <>
      {/* Hero: a poster-size headline, then numbered specimens on a heat glow */}
      <Band padding={8} gap={8} label="Introduction">
        <span className="ih-mono">
          <span className="ih-mono-molten">//</span> Industrial heating elements · Chennai and Mutlur · Est. {COMPANY.foundedYear}
        </span>
        <Heading level={1} type="display-1" aria-label={headline} className="ih-poster">
          {HEADLINE_LINES.map(([t, hot], i) => (
            <span key={t} className="ih-line-mask"><span style={{ '--i': i }} className={hot ? 'ih-molten' : undefined}>{t}</span></span>
          ))}
        </Heading>
        <Grid columns={{ minWidth: 320, repeat: 'fit' }} gap={8} align="end" className="ih-rule" paddingBlockStart={6}>
          <VStack gap={4} maxWidth={560}>
            <Text type="large" color="secondary" textWrap="pretty">
              Tubular, cartridge, band, coil and hot runner heaters, built to your drawing in our own two factories. A price within one working day.
            </Text>
            <HStack gap={3} wrap="wrap">
              <Button label="Request a quote" variant="primary" size="lg" href="/enquiry" endContent={<Icon icon={ArrowRight} color="inherit" size="sm" />} />
              <Button label="Browse the range" variant="secondary" size="lg" href="/products" />
            </HStack>
          </VStack>
          <VStack as="form" role="search" gap={2} onSubmit={(e) => { e.preventDefault(); navigate(`/products${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`); }}>
            <TextInput type="search" label="Search the catalogue" placeholder="Immersion, 450 °C, thermocouple…" startIcon="search" value={query} onChange={setQuery} size="lg" width="100%" autoComplete="off" />
            <HStack><Button label="Search" type="submit" variant="secondary" /></HStack>
          </VStack>
        </Grid>

        {specimens.length > 0 && (
          <Grid columns={{ minWidth: 220, repeat: 'fit' }} gap={4} className="ih-heat" as="ul" aria-label="Featured products">
            {specimens.map((p, i) => (
              <VStack as="li" key={p.slug} gap={2} className="ih-settle" style={{ '--i': i }}>
                <HStack justify="between">
                  <span className="ih-mono ih-mono-molten">{`S-${String(i + 1).padStart(2, '0')}`}</span>
                  <span className="ih-mono">{p.categoryLabel}</span>
                </HStack>
                <RouterLink href={`/products/${p.category}/${p.slug}`} aria-label={p.name} className="block">
                  <Photo src={p.images[0]} alt={p.imageAlts?.[0] || p.name} width={1400} height={933} ratio={1} priority={i < 2} vtName={`photo-${p.slug}`} />
                </RouterLink>
                <Text weight="semibold" maxLines={1}>{p.name}</Text>
                <span className="ih-mono">{specLine(p.specs || [], { maxFacts: 1, maxLength: 34 }) || 'Made to order'}</span>
              </VStack>
            ))}
          </Grid>
        )}
        <HomeBanners banners={homeBanners} />
      </Band>

      <SpecTicker />

      {/* 01 The range: numbered family index with a photo that follows the pointer */}
      <Band padding={10} gap={6} label="The range">
        <HStack justify="between" vAlign="end" wrap="wrap" gap={4}>
          <Reveal gap={3}>
            <SectionLabel n={1}>The range</SectionLabel>
            <Heading level={2} type="display-2">{families.length} families. {products.length} parts.</Heading>
          </Reveal>
          <Button label="See every product" variant="secondary" href="/products" />
        </HStack>
        <FamilyIndex families={families} countIn={countIn} />
      </Band>

      {/* 02 Made to your drawing: the X-ray blueprint */}
      <Band tone="mist" padding={10} gap={8} label="Made to your drawing">
        <Grid columns={{ minWidth: 340, repeat: 'fit' }} gap={10} align="center">
          <Drawing />
          <VStack gap={5}>
            <Reveal gap={3}>
              <SectionLabel n={2}>Made to your drawing</SectionLabel>
              <Heading level={2} type="display-2">Four numbers. <span className="ih-molten">One heater.</span></Heading>
              <Text color="secondary">No catalogue number needed. Send a drawing, a photo of the old part, or just these four details.</Text>
            </Reveal>
            <VStack as="ol" gap={0}>
              {CALLOUTS.map((c, i) => (
                <Reveal key={c.n} as="li" index={i + 1} className="ih-rule" paddingBlock={3}>
                  <HStack gap={4} vAlign="start">
                    <span className="ih-mono ih-mono-molten">{String(c.n).padStart(2, '0')}</span>
                    <VStack gap={0.5}>
                      <Text weight="semibold">{c.title}</Text>
                      <Text color="secondary">{c.text}</Text>
                    </VStack>
                  </HStack>
                </Reveal>
              ))}
            </VStack>
            <HStack gap={3} wrap="wrap">
              <Button label="Send your drawing" variant="primary" href="/enquiry" />
              <Button label="WhatsApp a photo" variant="secondary" href={whatsappLink('Hi Indus Heaters, I have a drawing for a heater.')} target="_blank" rel="noopener noreferrer" />
            </HStack>
          </VStack>
        </Grid>
      </Band>

      {/* 03 Process */}
      <Band padding={10} gap={8} label="Process">
        <Reveal gap={3} maxWidth={760}>
          <SectionLabel n={3}>Process</SectionLabel>
          <Heading level={2} type="display-2">Drawing to dispatch.</Heading>
        </Reveal>
        <Process />
      </Band>

      {/* 04 Industries: duotone tiles that warm up on hover */}
      <Band tone="mist" padding={10} gap={8} label="Industries">
        <Reveal gap={3} maxWidth={760}>
          <SectionLabel n={4}>Industries</SectionLabel>
          <Heading level={2} type="display-2">Where our heat goes.</Heading>
        </Reveal>
        <Grid columns={{ minWidth: 240, repeat: 'fit' }} gap={4}>
          {INDUSTRIES.map(([name, text, slug, img], i) => (
            <Reveal key={name} index={i}>
              <RouterLink href={`/products?category=${slug}`} className="ih-industry" aria-label={`${name}: ${text}`}>
                <AspectRatio ratio={3 / 4}>
                  <img src={img} alt="" width="898" height="500" loading="lazy" decoding="async" />
                </AspectRatio>
                <VStack gap={1} className="ih-industry-caption">
                  <Text weight="bold" color="inherit">{name}</Text>
                  <Text type="supporting" color="inherit">{text}</Text>
                </VStack>
              </RouterLink>
            </Reveal>
          ))}
        </Grid>
      </Band>

      {/* 05 Numbers */}
      <Band padding={10} gap={8} label="In numbers">
        <SectionLabel n={5}>In numbers</SectionLabel>
        <Numbers products={products.length} />
      </Band>
    </>
  );
}
