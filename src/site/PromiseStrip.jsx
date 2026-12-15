import { Clock, Factory, PencilRuler, Truck } from 'lucide-react';
import { Grid } from '@astryxdesign/core/Grid';
import { HStack } from '@astryxdesign/core/Layout';
import { Text } from '@astryxdesign/core/Text';
import { Icon } from '@astryxdesign/core/Icon';
import Band from './Band';

// Four plain promises, right under the hero (the reassurance strip
// award-winning B2B sites put near the top).
const PROMISES = [
  [Clock, 'A price within 1 working day'],
  [PencilRuler, 'Built to your drawing'],
  [Factory, 'Made in our own 2 factories'],
  [Truck, 'Dispatched across India'],
];

export default function PromiseStrip() {
  return (
    <Band tone="mist" padding={5} label="Our promises">
      <Grid columns={{ minWidth: 220, repeat: 'fit' }} gap={4} as="ul">
        {PROMISES.map(([icon, text]) => (
          <HStack key={text} gap={3} vAlign="center" as="li">
            <Icon icon={icon} color="accent" />
            <Text weight="semibold">{text}</Text>
          </HStack>
        ))}
      </Grid>
    </Band>
  );
}
