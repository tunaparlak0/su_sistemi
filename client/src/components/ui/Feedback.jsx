// Hata kutusu ve yükleniyor/boş durum panelleri
export function Alert({ children }) {
  if (!children) return null;
  return (
    <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl text-sm font-medium border border-red-200 shadow-sm">
      {children}
    </div>
  );
}

export function StatePanel({ children, muted = false }) {
  return (
    <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 shadow-sm">
      <p className={`font-medium ${muted ? 'text-slate-400' : 'text-slate-500'}`}>{children}</p>
    </div>
  );
}
