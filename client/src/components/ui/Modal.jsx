import { X } from 'lucide-react';

const WIDTHS = { md: 'max-w-md', lg: 'max-w-2xl' };

export default function Modal({ title, subtitle, icon: Icon, onClose, size = 'md', children }) {
  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex justify-center items-center z-50 p-4" onClick={onClose}>
      <div
        className={`bg-white rounded-2xl shadow-xl ${WIDTHS[size]} w-full p-6 border border-slate-200 relative max-h-[85vh] overflow-y-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600" aria-label="Kapat">
          <X size={20} />
        </button>

        <h2 className="text-xl font-bold text-slate-900 mb-1 flex items-center gap-2">
          {Icon && <Icon size={20} className="text-blue-600" />} {title}
        </h2>
        {subtitle && <p className="text-xs text-slate-500 mb-4 font-mono">{subtitle}</p>}

        <div className={subtitle ? '' : 'mt-4'}>{children}</div>
      </div>
    </div>
  );
}
