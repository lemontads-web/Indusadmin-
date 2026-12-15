import { Grid } from '@astryxdesign/core/Grid';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Heading, Text } from '@astryxdesign/core/Text';
import { Button } from '@astryxdesign/core/Button';
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList';
import Band from '../site/Band';
import Photo from '../site/Photo';
import Reveal from '../site/Reveal';
import CountUp from '../site/CountUp';
import LocationsMap from '../components/LocationsMap';
import pvtCert from '../assets/pvt-limited.jpg';
import aboutHeroImg from '../assets/products/about-hero.jpg';
import { COMPANY, yearsLabel } from '../data/company';
import usePageTitle from '../hooks/usePageTitle';

const MILESTONES = [
  { year: '2002', title: 'Established', text: 'Founded in Chennai to make industrial heating elements.' },
  { year: '2008', title: 'Expanded', text: 'Grew production capacity and began supplying new industries.' },
  { year: '2015', title: 'Mutlur plant', text: 'Opened a second factory in Mutlur, near Chidambaram.' },
  { year: 'Now', title: 'Indus Heaters Private Limited', text: 'Supplying custom heaters across India from two factories and sales offices in Chennai and Coimbatore.' },
];

const VALUES = [
  { title: 'Precision', text: 'Every heater is built to the customer’s specification: wattage, size, sheath and terminals.' },
  { title: 'Reliability', text: 'Elements chosen for the conditions they will run in, so lines keep running.' },
  { title: 'Made to order', text: 'Form, sheath material and thermocouple type to suit the application, not a catalogue default.' },
];

// Brass year: a small detail accent, never an action colour (brand guide).
const Year = ({ children }) => (
  <Text weight="bold" size="2xl" hasTabularNumbers style={{ color: 'var(--ih-brass)' }}>{children}</Text>
);

export default function About() {
  usePageTitle('About Us', 'Indus Heaters Private Limited: industrial heater manufacturer in Chennai since 2002, with factories in Chennai and Mutlur and sales offices in Chennai and Coimbatore.');
  return (
    <>
      <Band padding={8} label="About Indus Heaters">
        <Grid columns={{ minWidth: 320, repeat: 'fit' }} gap={10} align="center">
          <VStack gap={4}>
            <Text weight="semibold" style={{ color: 'var(--ih-brass)' }}>About us</Text>
            <Heading level={1} type="display-1" textWrap="balance">Heaters made in <span style={{ color: 'var(--ih-ember)' }}>Chennai</span> since {COMPANY.foundedYear}</Heading>
            <Text type="large" color="secondary">
              Indus Heaters makes heating elements that keep production lines running, for plastics, packaging, rubber and chemical plants across India.
            </Text>
            <HStack gap={3} wrap="wrap">
              <Button label="See our products" variant="primary" href="/products" />
              <Button label="Contact us" variant="secondary" href="/contact" />
            </HStack>
          </VStack>
          <Photo src={aboutHeroImg} alt="Close-up of a coil heater made by Indus Heaters" width={1600} height={900} ratio={16 / 9} fit="cover" priority />
        </Grid>
      </Band>

      <Band tone="mist" padding={8} label="Indus Heaters in numbers">
        <MetadataList columns={3} orientation="horizontal" label={{ position: 'top' }}>
          <MetadataListItem label="Making heaters (years)"><CountUp value={yearsLabel()} size="3xl" weight="bold" /></MetadataListItem>
          <MetadataListItem label="Custom configurations built"><CountUp value="500+" size="3xl" weight="bold" /></MetadataListItem>
          <MetadataListItem label="Factories and sales offices"><CountUp value={String(COMPANY.locations.length)} size="3xl" weight="bold" /></MetadataListItem>
        </MetadataList>
      </Band>

      <Band padding={10} label="Private Limited">
        <Grid columns={{ minWidth: 320, repeat: 'fit' }} gap={10} align="center">
          <Photo src={pvtCert} alt="Sign reading: A proud milestone, Indus Heaters is now Indus Heaters Private Limited" width={1600} height={900} ratio={16 / 9} fit="cover" />
          <VStack gap={3}>
            <Heading level={2}>We are now Indus Heaters Private Limited</Heading>
            <Text>
              The business is now formally incorporated as {COMPANY.legalName}, building on {yearsLabel()} years of making industrial heaters.
              The same team, factories and phone numbers serve you as before.
            </Text>
          </VStack>
        </Grid>
      </Band>

      <Band tone="mist" padding={10} label="Milestones">
        <Heading level={2}>Milestones</Heading>
        <Grid columns={{ minWidth: 220, repeat: 'fit' }} gap={8} as="ol">
          {MILESTONES.map((m, i) => (
            <Reveal key={m.year} gap={1} as="li" index={i}>
              <Year>{m.year}</Year>
              <Heading level={3}>{m.title}</Heading>
              <Text color="secondary">{m.text}</Text>
            </Reveal>
          ))}
        </Grid>
      </Band>

      <Band padding={10} label="What we stand for">
        <Heading level={2}>What we stand for</Heading>
        <Grid columns={{ minWidth: 240, repeat: 'fit' }} gap={8}>
          {VALUES.map((v, i) => (
            <Reveal key={v.title} gap={2} index={i}>
              <Heading level={3}>{v.title}</Heading>
              <Text color="secondary">{v.text}</Text>
            </Reveal>
          ))}
        </Grid>
      </Band>

      <Band tone="mist" padding={10} label="Find us">
        <VStack gap={2}>
          <Heading level={2}>Find us</Heading>
          <Text color="secondary">Two factories and two sales offices in Tamil Nadu.</Text>
        </VStack>
        <LocationsMap />
      </Band>
    </>
  );
}
