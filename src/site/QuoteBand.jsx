import { useLocation } from 'react-router-dom';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Heading, Text } from '@astryxdesign/core/Text';
import { Button } from '@astryxdesign/core/Button';
import Band from './Band';
import { COMPANY, telHref } from '../data/company';

// The same closing call to action above the footer on every page
// (except the enquiry pages, where the form already is the action).
export default function QuoteBand() {
  const { pathname } = useLocation();
  if (pathname.startsWith('/enquiry')) return null;
  return (
    <Band padding={10} label="Request a quote">
      <HStack justify="between" vAlign="center" wrap="wrap" gap={6} className="ih-stage">
        <VStack className="ih-glow ih-glow-soft" aria-hidden="true" />
        <VStack gap={2} maxWidth={680}>
          <Heading level={2} type="display-3" textWrap="balance">
            Have a drawing or an old heater to <span style={{ color: 'var(--ih-ember)' }}>replace?</span>
          </Heading>
          <Text color="secondary">Send it to us. You get a price within one working day, by phone or WhatsApp.</Text>
        </VStack>
        <HStack gap={3} wrap="wrap">
          <Button label="Request a quote" variant="primary" size="lg" href="/enquiry" />
          <Button label={`Call ${COMPANY.phone}`} variant="secondary" size="lg" href={telHref(COMPANY.phone)} />
        </HStack>
      </HStack>
    </Band>
  );
}
