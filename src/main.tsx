import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';
import { ToastProvider } from '@/context/ToastContext';
import { AuthProvider } from '@/context/AuthContext';
import { ParkingProvider } from '@/context/ParkingContext';
import { applyThemePreference, getStoredThemePreference } from '@/lib/theme';

// Sync theme across browser tabs
window.addEventListener('storage', (e) => {
  if (e.key === 'color-scheme') {
    applyThemePreference(getStoredThemePreference());
  }
});

// Register PWA service worker when supported
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <ParkingProvider>
            <App />
          </ParkingProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </React.StrictMode>
);
