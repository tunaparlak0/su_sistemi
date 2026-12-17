import { useNavigate } from 'react-router-dom';
import { ADMIN_PAGES } from '../config/adminPages';
import { useAuth } from '../auth/useAuth';
import { ICON_COLORS } from './ui/colors';

export default function AdminMenuGrid() {
  const navigate = useNavigate();
  const { canAccess } = useAuth();
  const pages = ADMIN_PAGES.filter(canAccess);

  if (pages.length === 0) {
    return (
      <p className="text-center py-12 text-slate-500 bg-white rounded-2xl border border-slate-200">
        Hesabınıza tanımlı bir yetki bulunmuyor. Lütfen yöneticinizle iletişime geçin.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {pages.map(({ path, title, description, icon: Icon, color }) => (
        <button
          key={path}
          onClick={() => navigate(path)}
          className="p-6 bg-white border border-slate-200 rounded-2xl shadow-sm hover:border-blue-300 hover:shadow-md transition-all text-left flex flex-col gap-4"
        >
          <div className={`p-4 rounded-xl w-fit ${ICON_COLORS[color]}`}>
            <Icon size={28} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">{title}</h3>
            <p className="text-sm text-slate-500">{description}</p>
          </div>
        </button>
      ))}
    </div>
  );
}
