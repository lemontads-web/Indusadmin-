import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import usePageTitle from '../hooks/usePageTitle';


export default function EnquirySuccess() {
  usePageTitle('Enquiry Sent', 'Your enquiry has been sent to Indus Heaters.', { noindex: true });
  return (
    <div className="bg-white min-h-[85vh] flex items-center justify-center px-6 font-heading font-light">
      <div className="max-w-xl w-full border border-muted/40 text-center relative overflow-hidden shadow-sm">
        {/* Top accent */}
        <div className="h-1 bg-accent w-full" />

        <div className="px-10 py-12">
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 18 }}
            className="w-16 h-16 bg-accent text-white flex items-center justify-center mx-auto mb-6"
          >
            <CheckCircle2 className="w-9 h-9 text-white" aria-hidden="true" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h1 className="font-heading text-4xl sm:text-5xl font-light text-primary mb-4 normal-case text-balance">
              Quote request sent
            </h1>

            <p className="text-primary mb-8 leading-normal text-sm font-normal">
              Thank you. Our engineers have your list and will check your requirements. We will reply within <span className="text-accent font-light">one working day</span>, on the phone number or WhatsApp you gave.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <Link
              to="/products"
              className="flex-1 bg-accent text-white py-4 font-heading font-light text-sm hover:bg-accent-dark transition-colors flex items-center justify-center gap-2"
            >
              Browse products <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/"
              className="flex-1 border border-muted/30 text-primary py-4 font-heading font-light text-sm hover:bg-muted hover:text-white transition-colors flex items-center justify-center gap-2"
            >
              Back to home page
            </Link>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
