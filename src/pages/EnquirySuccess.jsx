import { Navigate, useLocation } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Heading, Text } from '@astryxdesign/core/Text';
import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import Band from '../site/Band';
import { COMPANY } from '../data/company';
import usePageTitle from '../hooks/usePageTitle';

// Shown only straight after a quote request is sent; opened directly it
// goes back to the enquiry page rather than claiming something was sent.
export default function EnquirySuccess() {
  usePageTitle('Enquiry Sent', 'Your enquiry has been sent to Indus Heaters.', { noindex: true });
  const { state } = useLocation();
  if (!state?.sent) return <Navigate to="/enquiry" replace />;

  return (
    <Band padding={10} label="Quote request sent">
      <VStack gap={5} hAlign="center" maxWidth={640} className="self-center">
        <Icon icon={CheckCircle2} size="lg" color="success" />
        <Heading level={1} type="display-2" justify="center">Quote request sent</Heading>
        <Text type="large" color="secondary" justify="center" textWrap="pretty">
          Thank you. Our engineers have your list and will check your requirements. We reply within one working day,
          on the phone number or WhatsApp you gave. If it's urgent, call {COMPANY.phone}.
        </Text>
        <HStack gap={3} wrap="wrap" justify="center">
          <Button label="Browse products" variant="primary" href="/products" />
          <Button label="Back to home page" variant="secondary" href="/" />
        </HStack>
      </VStack>
    </Band>
  );
}
