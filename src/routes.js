import { lazy } from 'react';

// Each page is its own download. `page()` works like React's lazy(), plus:
// once a page's code is already here it shows at once, with no loading step.
const page = (load) => {
  let mod = null;
  const get = () => load().then((m) => { mod = m; return m; });
  const Page = lazy(() => (mod ? { then: (done) => done(mod) } : get()));
  return { Page, get };
};

const pages = {
  Home: page(() => import('./pages/Home')),
  Products: page(() => import('./pages/Products')),
  ProductDetail: page(() => import('./pages/ProductDetail')),
  Enquiry: page(() => import('./pages/Enquiry')),
  EnquirySuccess: page(() => import('./pages/EnquirySuccess')),
  About: page(() => import('./pages/About')),
  Saved: page(() => import('./pages/Saved')),
  Contact: page(() => import('./pages/Contact')),
  Privacy: page(() => import('./pages/Privacy')),
  NotFound: page(() => import('./pages/NotFound')),
  // Admin panel: separate download, only fetched when someone opens /admin
  AdminApp: page(() => import('./admin/AdminApp')),
};

export const Home = pages.Home.Page;
export const Products = pages.Products.Page;
export const ProductDetail = pages.ProductDetail.Page;
export const Enquiry = pages.Enquiry.Page;
export const EnquirySuccess = pages.EnquirySuccess.Page;
export const About = pages.About.Page;
export const Saved = pages.Saved.Page;
export const Contact = pages.Contact.Page;
export const Privacy = pages.Privacy.Page;
export const NotFound = pages.NotFound.Page;
export const AdminApp = pages.AdminApp.Page;

const nameFor = (pathname) => {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/admin' || path.startsWith('/admin/')) return 'AdminApp';
  if (/^\/products\/[^/]+\/[^/]+$/.test(path)) return 'ProductDetail';
  return {
    '/': 'Home', '/products': 'Products', '/enquiry': 'Enquiry', '/enquiry/success': 'EnquirySuccess',
    '/about': 'About', '/saved': 'Saved', '/contact': 'Contact', '/privacy': 'Privacy',
  }[path] || 'NotFound';
};

// Fetch the code of the page being opened, before the site is drawn (see main.jsx).
// Never fails: if it can't load, the page itself tries again.
export const preloadPage = (pathname) => pages[nameFor(pathname)].get().catch(() => {});
