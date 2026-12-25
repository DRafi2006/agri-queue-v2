import React, { Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import i18n from './i18n';
import App from './App.jsx';
import './index.css';

registerSW({ onNeedRefresh() {}, onOfflineReady() {} });

const syncLang = () => { document.documentElement.lang = i18n.resolvedLanguage || 'en'; };
i18n.on('initialized', syncLang);
i18n.on('languageChanged', syncLang);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Suspense fallback={<div className="loading-page"><div className="spinner" /></div>}>
      <App />
    </Suspense>
  </React.StrictMode>,
);
