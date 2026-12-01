import { Link } from 'react-router-dom';
import SectionHeading from '../components/SectionHeading';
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
    <div className="bg-white text-primary font-heading font-light">
      <div className="border-b border-muted/15">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 py-12">
          <SectionHeading as="h1" title="Privacy policy" className="mb-0" />
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-10 space-y-10">
        {sections.map((s) => (
          <section key={s.title}>
            <h2 className="font-heading text-2xl font-light text-primary normal-case mb-3">{s.title}</h2>
            {s.body.map((p) => (
              <p key={p} className="text-base font-normal leading-[1.5] mb-3">{p}</p>
            ))}
          </section>
        ))}
        <p className="text-sm font-normal text-primary border-t border-muted/15 pt-6">
          {COMPANY.legalName}. Questions? <Link to="/contact" className="text-accent underline underline-offset-2">Contact us</Link>.
        </p>
      </div>
    </div>
  );
}
