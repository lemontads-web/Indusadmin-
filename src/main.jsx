import React from 'react'
import ReactDOM from 'react-dom/client'
// index.css first: it declares the CSS layer order Astryx and Tailwind rely on
import './index.css'
import App from './App.jsx'

// Opt in to the site's animations (see src/site/site.css) before first paint,
// only when the visitor hasn't asked for reduced motion.
if (typeof IntersectionObserver !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('ih-motion')
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
