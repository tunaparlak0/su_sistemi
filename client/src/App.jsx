import { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Subscription from './pages/Subscription';
import Invoices from './pages/Invoices';
import SubscriptionOperations from './pages/SubscriptionOperations';
import About from './pages/About';
import Payment from './pages/Payment';
import AdminLogin from './pages/Admin/AdminLogin';
import AdminPanel from './pages/Admin/AdminPanel';
import ProtectedRoute from './components/ProtectedRoute';
import { StatePanel } from './components/ui/Feedback';
import AuthProvider from './auth/AuthProvider';
import { ADMIN_PAGES } from './config/adminPages';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Suspense fallback={<div className="min-h-screen bg-slate-100 p-10"><StatePanel>Sayfa yükleniyor...</StatePanel></div>}>
          <Routes>
            {/* Herkese Açık Sayfalar */}
            <Route path="/" element={<Home />} />
            <Route path="/abonelik-islemleri" element={<SubscriptionOperations />} />
            <Route path="/about" element={<About />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/abonelik-basvuru" element={<Subscription />} />
            <Route path="/fatura-goruntuleme" element={<Invoices />} />
            <Route path="/odeme/:id" element={<Payment />} />

            {/* Korumalı Admin Sayfaları: erişim config/adminPages.js'teki yetkiye göre */}
            <Route path="/admin-panel" element={<ProtectedRoute><AdminPanel /></ProtectedRoute>} />
            {ADMIN_PAGES.map(({ path, permission, superAdminOnly, Component }) => (
              <Route
                key={path}
                path={path}
                element={
                  <ProtectedRoute permission={permission} superAdminOnly={superAdminOnly}>
                    <Component />
                  </ProtectedRoute>
                }
              />
            ))}
          </Routes>
        </Suspense>
      </Router>
    </AuthProvider>
  );
}
