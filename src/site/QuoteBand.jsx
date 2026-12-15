import { useLocation } from 'react-router-dom';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Heading, Text } from '@astryxdesign/core/Text';
import { Button } from '@astryxdesign/core/Button';
import { Section } from '@astryxdesign/core/Section';
import { COMPANY, telHref } from '../data/company';

// Option B closing call to action: a full-bleed Molten block on every page
// except the enquiry pages. Ink text on Molten is 6.9:1.
export default function QuoteBand() {
  const { pathname } = useLocation();
  if (pathname.startsWith('/enquiry')) return null;
  return (
    <Section variant="transparent" paddingBlock={10} paddingInline={5} className="ih-molten-block">
      <HStack justify="center">
        <HStack justify="between" vAlign="end" wrap="wrap" gap={8} width="100%" maxWidth={1200}>
          <VStack gap={3} maxWidth={760}>
            <span className="ih-mono" style={{ color: 'var(--ih-ink)' }}>// Request a quote</span>
            <Heading level={2} type="display-2" textWrap="balance">Send the drawing. Get the price tomorrow.</Heading>
            <Text>A price within one working day, by phone or WhatsApp. Made in our own factories in Chennai and Mutlur.</Text>
          </VStack>
          <HStack gap={3} wrap="wrap">
            <Button label="Request a quote" variant="secondary" size="lg" href="/enquiry" />
            <Button label={`Call ${COMPANY.phone}`} variant="ghost" size="lg" href={telHref(COMPANY.phone)} />
          </HStack>
        </HStack>
      </HStack>
    </Section>
  );
}
