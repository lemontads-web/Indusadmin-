import { Section } from '@astryxdesign/core/Section';
import { VStack } from '@astryxdesign/core/Layout';

// One full-width band of the page. tone="mist" paints the Mist surface (theme
// maps Section's muted variant to it); content lines up with the page margins (--gutter).
// eslint-disable-next-line no-unused-vars
export default function Band({ tone = 'white', padding = 10, gap = 6, label, id, children }) {
  return (
    <Section
      id={id}
      variant={tone === 'mist' ? 'muted' : 'transparent'}
      paddingBlock={padding}
      paddingInline={0}
      style={{ paddingInline: 'var(--gutter)' }}
    >
      <VStack gap={gap} width="100%">
        {children}
      </VStack>
    </Section>
  );
}
