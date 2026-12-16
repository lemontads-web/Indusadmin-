import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Heading, Text } from '@astryxdesign/core/Text';
import { Link } from '@astryxdesign/core/Link';
import { Divider } from '@astryxdesign/core/Divider';
import Band from '../site/Band';
import PageHeader from '../site/PageHeader';
import { COMPANY } from '../data/company';
import usePageTitle from '../hooks/usePageTitle';

// Plain-language privacy notice. It describes what the website actually does
// (enquiry + contact forms, WhatsApp links). Have it reviewed before relying on it legally.
const sections = [
  {
    title: 'What we collect',
    body: [
      'When you send an enquiry or a message, we collect what you type in the form: your name, company, phone number, email address, delivery address, the products and sizes you ask about, your message, and any files you attach.',
      'The website also remembers your enquiry list and the products you save with the heart button, in your own browser only, until you send or clear them.',
    ],
  },
  {
    title: 'Maps',
    body: [
      'The maps on our Contact and About pages are provided by Google Maps. When a map loads, Google receives your IP address and may set cookies, under Google’s own privacy policy. The Directions buttons open Google Maps.',
    ],
  },
  {
    title: 'Fonts',
    body: [
      'The website’s fonts are served by Fontshare (Indian Type Foundry). When a page loads, your browser requests the font files from Fontshare, which receives your IP address under its own privacy policy. No cookies are set for this.',
    ],
  },
  {
    title: 'How we use it',
    body: [
      'Only to reply to you, prepare quotes, and handle orders you place with us. We do not sell your details or use them for advertising.',
    ],
  },
  {
    title: 'Where it is stored',
    body: [
      'Enquiries and attached files are stored in our private enquiries inbox (hosted by Supabase), which only our staff can open. A copy of each enquiry is also emailed to our team.',
      'If you choose to contact us on WhatsApp, that conversation is handled by WhatsApp under its own privacy policy.',
    ],
  },
  {
    title: 'How long we keep it',
    body: [
      'We keep enquiries for as long as we need them to deal with your request and keep normal business records. You can ask us to delete your details at any time.',
    ],
  },
  {
    title: 'Your choices',
    body: [
      `To see, correct or delete the details we hold about you, email ${COMPANY.email}.`,
    ],
  },
];

export default function Privacy() {
  usePageTitle('Privacy Policy', 'How Indus Heaters uses the details you send through the website.');
  return (
    <>
    <PageHeader eyebrow="Your data" title="Privacy policy" heat="policy" art="sleeves" lead="What we collect when you contact us, why, and how to have it removed." />
    <Band padding={10} label="Privacy policy text">
      <HStack justify="center">
        <VStack gap={8} maxWidth={720} width="100%">
          {sections.map((s) => (
            <VStack key={s.title} gap={3} as="section">
              <Heading level={2}>{s.title}</Heading>
              {s.body.map((p) => <Text key={p} as="p" display="block">{p}</Text>)}
            </VStack>
          ))}
          <Divider />
          <Text color="secondary">
            {COMPANY.legalName}. Questions? <Link href="/contact">Contact us</Link>.
          </Text>
        </VStack>
      </HStack>
    </Band>
    </>
  );
}
