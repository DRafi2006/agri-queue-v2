import { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LazyMotion, MotionConfig, domAnimation, m } from 'motion/react';
import { WifiOff } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PageSkeleton, ToastProvider } from './components/ui';
import api from './utils/api';
import SiteHeader from './components/SiteHeader';
import VoiceAssistant from './components/VoiceAssistant';
import Landing from './pages/Landing';

// Every other page loads on demand, so the first visit stays small on slow connections.
const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const SlotBooking = lazy(() => import('./pages/SlotBooking'));
const TokenView = lazy(() => import('./pages/TokenView'));
const NextVisit = lazy(() => import('./pages/NextVisit'));
const QueueTracker = lazy(() => import('./pages/QueueTracker'));
const MapView = lazy(() => import('./pages/MapView'));
const MarketPrices = lazy(() => import('./pages/MarketPrices'));
const Schemes = lazy(() => import('./pages/Schemes'));
const Help = lazy(() => import('./pages/Help'));
const KrishiReels = lazy(() => import('./pages/KrishiReels'));
const SeedsCatalog = lazy(() => import('./pages/SeedsCatalog'));
const AIDoctor = lazy(() => import('./pages/AIDoctor'));
const Weather = lazy(() => import('./pages/Weather'));
const Transport = lazy(() => import('./pages/Transport'));
const TransportBooking = lazy(() => import('./pages/TransportBooking'));
const Receipt = lazy(() => import('./pages/Receipt'));
const BillPage = lazy(() => import('./pages/BillPage'));
const PaymentPage = lazy(() => import('./pages/PaymentPage'));
const TransactionsPage = lazy(() => import('./pages/TransactionsPage'));
const Staff = lazy(() => import('./pages/Staff'));

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageSkeleton />;
  return isAuthenticated ? children : <Navigate to="/login" replace state={{ from: location.pathname }} />;
};
const guard = (page) => <ProtectedRoute>{page}</ProtectedRoute>;

function useOffline() {
  const [offline, setOffline] = useState(!navigator.onLine);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);
  return offline;
}

function AppContent() {
  const { t, i18n } = useTranslation();
  const { farmer, patchFarmer } = useAuth();
  const location = useLocation();
  const offline = useOffline();

  // Messages from the mandi are written in the language the farmer reads the app in.
  const language = i18n.resolvedLanguage;
  const atStaff = location.pathname === '/staff'; // a farmer's expired login must not interrupt the counter
  useEffect(() => {
    if (atStaff || !farmer || !language || farmer.preferred_language === language) return;
    api.put(`/farmers/${farmer.id}/profile`, { preferred_language: language }).then(() => patchFarmer({ preferred_language: language })).catch(() => {});
  }, [farmer?.id, language, atStaff]);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [location.pathname]);

  return (
    <div className="app">
      <a href="#main" className="skip-link">{t('x.skip')}</a>
      <SiteHeader />
      {farmer?.is_demo && !atStaff && <p className="demo-bar" role="note">{t('login.demo_bar')}</p>}
      {offline && <div className="offline-banner" role="status"><WifiOff size={22} aria-hidden /> {t('common.offline_msg')}</div>}
      <m.main
        id="main" className="app-main" key={location.pathname}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}
      >
        <Suspense fallback={<PageSkeleton />}>
          <Routes location={location}>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/map" element={<MapView />} />
            <Route path="/prices" element={<MarketPrices />} />
            <Route path="/mandi" element={<Navigate to="/book" replace />} />
            <Route path="/schemes" element={<Schemes />} />
            <Route path="/help" element={<Help />} />
            <Route path="/seeds" element={<SeedsCatalog />} />
            <Route path="/reels" element={<KrishiReels />} />
            <Route path="/ai-doctor" element={<AIDoctor />} />
            <Route path="/weather" element={<Weather />} />
            <Route path="/transport" element={<Transport />} />
            <Route path="/book-transport" element={guard(<TransportBooking />)} />
            <Route path="/receipt/:id" element={<Receipt />} />
            <Route path="/staff" element={<Staff />} />

            <Route path="/bill/:orderId" element={guard(<BillPage />)} />
            <Route path="/payment/:paymentId" element={guard(<PaymentPage />)} />
            <Route path="/transactions" element={guard(<TransactionsPage />)} />
            <Route path="/dashboard" element={guard(<Dashboard />)} />
            <Route path="/book" element={guard(<SlotBooking />)} />
            <Route path="/token" element={guard(<NextVisit to="token" />)} />
            <Route path="/token/:id" element={guard(<TokenView />)} />
            <Route path="/queue" element={guard(<NextVisit to="queue" />)} />
            <Route path="/queue/:centerId" element={guard(<QueueTracker />)} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </m.main>
      <VoiceAssistant />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <LazyMotion features={domAnimation} strict>
        <MotionConfig reducedMotion="user">
          <AuthProvider>
            <ToastProvider><AppContent /></ToastProvider>
          </AuthProvider>
        </MotionConfig>
      </LazyMotion>
    </BrowserRouter>
  );
}
