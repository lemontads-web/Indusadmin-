import { Section } from '@astryxdesign/core/Section';
import { HStack, VStack } from '@astryxdesign/core/Layout';

// One full-width band of the page. tone="mist" paints the Mist surface (theme
// maps Section's muted variant to it); content sits in a centred 1200 px column.
// eslint-disable-next-line no-unused-vars
export default function Band({ tone = 'white', padding = 10, gap = 6, label, id, children }) {
  return (
    <Section
      id={id}
      variant={tone === 'mist' ? 'muted' : 'transparent'}
      paddingBlock={padding}
      paddingInline={5}
    >
      <HStack justify="center">
        <VStack gap={gap} width="100%" maxWidth={1200}>
          {children}
        </VStack>
      </HStack>
    </Section>
  );
}
