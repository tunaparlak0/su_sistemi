import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Home, Globe, LogOut } from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import { ROLE_LABELS, label } from '../constants/labels';

const navButton = "flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors bg-slate-50 px-4 py-2 rounded-xl border border-slate-200";

export default function AdminHeader() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/admin-login');
  };

  return (
    <header className="bg-white border-b border-slate-200 py-4 px-6 shadow-sm">
      <div className="max-w-6xl mx-auto flex justify-between items-center gap-4">
        <button onClick={() => navigate('/admin-panel')} className={navButton}>
          <Home size={16} /> Admin Ana Sayfa
        </button>

        <div className="flex items-center gap-2 text-blue-900">
          <ShieldCheck size={26} className="text-blue-600" />
          <span className="font-bold tracking-tight text-lg">
            TSKİ Admin Paneli ({label(ROLE_LABELS, user?.role)})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => navigate('/')} className={navButton}>
            <Globe size={16} /> Site
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm font-semibold text-red-600 hover:text-red-700 transition-colors bg-red-50 px-4 py-2 rounded-xl border border-red-200"
          >
            <LogOut size={16} /> Çıkış
          </button>
        </div>
      </div>
    </header>
  );
}
