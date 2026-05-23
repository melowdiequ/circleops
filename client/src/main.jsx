import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Intercept all API calls to prepend the dynamic backend base URL if configured.
const originalFetch = window.fetch;
window.fetch = function (url, options) {
  if (typeof url === 'string' && url.startsWith('/api')) {
    const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';
    const targetUrl = url.replace(/^\/api/, apiBase.endsWith('/') ? apiBase.slice(0, -1) : apiBase);
    return originalFetch(targetUrl, options);
  }
  return originalFetch(url, options);
};

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
