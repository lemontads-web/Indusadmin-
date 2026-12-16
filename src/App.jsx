import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { Spinner } from '@astryxdesign/core/Spinner';
import { HStack } from '@astryxdesign/core/Layout';
import MainLayout from './components/layout/MainLayout';
import ScrollToTop from './components/ScrollToTop';
import CatalogueProvider from './data/CatalogueProvider';

const Home = lazy(() => import('./pages/Home'));
const Products = lazy(() => import('./pages/Products'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Enquiry = lazy(() => import('./pages/Enquiry'));
const EnquirySuccess = lazy(() => import('./pages/EnquirySuccess'));
const About = lazy(() => import('./pages/About'));
const Saved = lazy(() => import('./pages/Saved'));
const Contact = lazy(() => import('./pages/Contact'));
const Privacy = lazy(() => import('./pages/Privacy'));
const NotFound = lazy(() => import('./pages/NotFound'));
// Admin panel: separate download, only fetched when someone opens /admin
const AdminApp = lazy(() => import('./admin/AdminApp'));

// Public pages load inside the site frame, so the header and footer stay put.
// Full height: the closing section stays below the fold and animates only when reached.
const PageLoader = () => (
  <HStack justify="center" vAlign="center" minHeight="100vh">
    <Spinner size="lg" aria-label="Loading page" />
  </HStack>
);

const Loader = () => (
  <div className="min-h-dvh flex items-center justify-center bg-white">
    <div className="flex gap-2">
      {[0,1,2].map(i => (
        <div key={i} className="w-2 h-2 bg-accent motion-safe:animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
      ))}
    </div>
  </div>
);

function App() {
  return (
    <CatalogueProvider>
    <Router>
      <ScrollToTop />
      <Routes>
        <Route path="/admin/*" element={<Suspense fallback={<Loader />}><AdminApp /></Suspense>} />
        <Route path="*" element={
      <MainLayout>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:categorySlug/:productSlug" element={<ProductDetail />} />
            <Route path="/enquiry" element={<Enquiry />} />
            <Route path="/enquiry/success" element={<EnquirySuccess />} />
            <Route path="/about" element={<About />} />
            <Route path="/saved" element={<Saved />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </MainLayout>
        } />
      </Routes>
    </Router>
    </CatalogueProvider>
  );
}

export default App;
