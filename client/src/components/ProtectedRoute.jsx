import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';
import { StatePanel } from './ui/Feedback';

// permission / superAdminOnly verilmezse sadece giriş yapmış olmak yeterlidir
export default function ProtectedRoute({ permission, superAdminOnly, children }) {
  const { user, loading, canAccess } = useAuth();

  if (loading) {
    return <div className="min-h-screen bg-slate-100 p-10"><StatePanel>Oturum doğrulanıyor...</StatePanel></div>;
  }

  if (!user) {
    return <Navigate to="/admin-login" replace />;
  }

  if (!canAccess({ permission, superAdminOnly })) {
    return <Navigate to="/admin-panel" replace />;
  }

  return children;
}
