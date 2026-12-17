import { useState } from 'react';
import { Check } from 'lucide-react';
import CustomInput from './CustomInput';
import Modal from './ui/Modal';
import { useAuth } from '../auth/useAuth';
import { ROLE_LABELS } from '../constants/labels';

const selectClass = "w-full p-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500";

export default function WorkerEditModal({ worker, onClose, onSubmit }) {
  const { user, isSuperAdmin } = useAuth();
  const [form, setForm] = useState({
    mail: worker.user?.mail || '',
    telephone: worker.user?.telephone || '',
    role: worker.role || 'WORKER',
    status: worker.status || 'ACTIVE'
  });

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  // Sunucudaki kurallarla aynı: SUPERADMIN rolünü sadece SUPERADMIN atar, kimse kendi rolünü değiştiremez
  const roles = [...new Set(['NULL', 'WORKER', 'IT', 'ADMIN', ...(isSuperAdmin ? ['SUPERADMIN'] : []), worker.role])];
  const isSelf = worker.id === user?.id;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <Modal title="Personel Düzenle" subtitle={`${worker.user?.name} ${worker.user?.surname} (${worker.id})`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <CustomInput label="E-posta" type="email" value={form.mail} onChange={set('mail')} required />
        <CustomInput label="Telefon" value={form.telephone} onChange={set('telephone')} />

        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold text-slate-600">Rol</label>
          <select value={form.role} onChange={set('role')} disabled={isSelf} className={selectClass}>
            {roles.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold text-slate-600">Durum</label>
          <select value={form.status} onChange={set('status')} disabled={isSelf} className={selectClass}>
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
          </select>
        </div>

        {isSelf && <p className="text-xs text-slate-500">Kendi rolünüzü ve durumunuzu değiştiremezsiniz.</p>}

        <button
          type="submit"
          className="mt-4 w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-sm transition-colors flex items-center justify-center gap-2"
        >
          <Check size={16} /> Kaydet
        </button>
      </form>
    </Modal>
  );
}
