import { ICON_COLORS } from './colors';

// Sayfa başlığı: ikon, başlık, açıklama ve sağda isteğe bağlı sayaç/aksiyon alanı
export default function PageHeader({ icon: Icon, color = 'blue', title, description, statLabel, statValue, children }) {
  return (
    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
      <div className="flex items-center gap-3">
        {Icon && (
          <div className={`p-3 rounded-xl border ${ICON_COLORS[color]}`}>
            <Icon size={28} />
          </div>
        )}
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          {description && <p className="text-sm text-slate-500">{description}</p>}
        </div>
      </div>

      <div className="flex items-center gap-4 w-full md:w-auto">
        {children}
        {statLabel && (
          <div className="text-sm font-medium text-slate-600 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm whitespace-nowrap">
            {statLabel}: <span className="font-bold text-blue-600">{statValue}</span>
          </div>
        )}
      </div>
    </div>
  );
}
