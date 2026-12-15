import { useState } from 'react';
import { Building2, Factory, Mail, Navigation, Phone } from 'lucide-react';
import { Grid } from '@astryxdesign/core/Grid';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Text } from '@astryxdesign/core/Text';
import { Button } from '@astryxdesign/core/Button';
import { SelectableCard } from '@astryxdesign/core/SelectableCard';
import { SelectableCardGroup } from '@astryxdesign/core/SelectableCardGroup';
import { Icon } from '@astryxdesign/core/Icon';
import { AspectRatio } from '@astryxdesign/core/AspectRatio';
import { COMPANY, mapEmbedUrl, directionsUrl, telHref } from '../data/company';

// The map frame has no Astryx primitive: the iframe fills a 4:3 box.
const mapFrame = { width: '100%', height: '100%', border: 0, borderRadius: 'var(--radius-container)' };

// "Find us": choose a location (one radio group of cards) to see it on the
// Google map, with directions and phone numbers for that location under it.
export default function LocationsMap() {
  const [activeKey, setActiveKey] = useState(COMPANY.locations[0].key);
  const loc = COMPANY.locations.find((l) => l.key === activeKey) || COMPANY.locations[0];

  return (
    <Grid columns={{ minWidth: 320, repeat: 'fit' }} gap={6} align="start">
      <SelectableCardGroup label="Choose a location" isLabelHidden value={activeKey} onChange={setActiveKey} orientation="vertical">
        {COMPANY.locations.map((l) => (
          <SelectableCard key={l.key} value={l.key} label={l.title}>
            <VStack gap={1}>
              <HStack gap={2} vAlign="center">
                <Icon icon={l.type === 'Factory' ? Factory : Building2} size="sm" color="secondary" />
                <Text type="supporting" color="secondary">{l.type}</Text>
              </HStack>
              <Text weight="semibold">{l.title}</Text>
              <Text type="supporting">{l.address || l.area}</Text>
            </VStack>
          </SelectableCard>
        ))}
      </SelectableCardGroup>
      <VStack gap={3} className="lg:sticky lg:top-24">
        <AspectRatio ratio={4 / 3}>
          <iframe key={loc.key} title={`Map: ${loc.title}`} src={mapEmbedUrl(loc)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" style={mapFrame} />
        </AspectRatio>
        <HStack gap={2} wrap="wrap" aria-label={`Contact ${loc.title}`}>
          <Button label="Directions" variant="primary" href={directionsUrl(loc)} target="_blank" rel="noopener noreferrer" aria-label={`Directions to ${loc.title} (opens Google Maps)`} icon={<Icon icon={Navigation} color="inherit" />} />
          {loc.phone && <Button label={loc.phone} variant="secondary" href={telHref(loc.phone)} icon={<Icon icon={Phone} color="inherit" />} />}
          {loc.landline && <Button label={loc.landline} variant="secondary" href={telHref(loc.landline)} icon={<Icon icon={Phone} color="inherit" />} />}
          {loc.email && <Button label={loc.email} variant="ghost" href={`mailto:${loc.email}`} icon={<Icon icon={Mail} color="inherit" />} />}
        </HStack>
      </VStack>
    </Grid>
  );
}
