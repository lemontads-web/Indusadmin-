import React from 'react'
import ReactDOM from 'react-dom/client'
// index.css first: it declares the CSS layer order Astryx and Tailwind rely on
import './index.css'
import App from './App.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
