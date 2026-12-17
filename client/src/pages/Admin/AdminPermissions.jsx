import { useState } from 'react';
import { KeyRound, Save, RotateCcw } from 'lucide-react';
import { getPermissionsApi, updatePermissionsApi } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import { useAuth } from '../../auth/useAuth';
import AdminLayout from '../../components/AdminLayout';
import PageHeader from '../../components/ui/PageHeader';
import { RoleBadge } from '../../components/ui/Badge';
import { Alert, StatePanel } from '../../components/ui/Feedback';

const sameMatrix = (a, b) =>
  Object.keys(a).every((role) => a[role].length === b[role].length && a[role].every((p) => b[role].includes(p)));

export default function AdminPermissions() {
  const { data, loading, error, setData } = useFetch(getPermissionsApi);
  const { refresh } = useAuth();
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const matrix = draft || data?.matrix;
  const dirty = Boolean(draft && data && !sameMatrix(draft, data.matrix));

  const toggle = (role, key) => {
    const current = matrix[role];
    const next = current.includes(key) ? current.filter((p) => p !== key) : [...current, key];
    setDraft({ ...matrix, [role]: next });
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError('');
    try {
      const { data: updated } = await updatePermissionsApi(draft);
      setData(updated);
      setDraft(null);
      refresh();
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <PageHeader
        icon={KeyRound}
        color="rose"
        title="Yetki Yönetimi"
        description="Rollerin hangi işlemleri yapabileceğini belirleyin. SUPERADMIN her yetkiye sahiptir."
      >
        {dirty && (
          <button
            onClick={() => setDraft(null)}
            className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-semibold border border-slate-200"
          >
            <RotateCcw size={16} /> Geri Al
          </button>
        )}
        <button
          onClick={handleSave}
          disabled={!dirty || saving}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white rounded-xl text-sm font-bold shadow-sm transition-colors"
        >
          <Save size={16} /> {saving ? 'Kaydediliyor...' : 'Kaydet'}
        </button>
      </PageHeader>

      <Alert>{error || saveError}</Alert>

      {loading || !matrix ? (
        <StatePanel>Yetkiler yükleniyor...</StatePanel>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs uppercase tracking-wider font-semibold">
                <th className="py-4 px-6">Yetki</th>
                {data.roles.map((role) => (
                  <th key={role} className="py-4 px-6 text-center"><RoleBadge role={role} /></th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {data.permissions.map(({ key, label, description }) => (
                <tr key={key} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-4 px-6">
                    <div className="font-semibold text-slate-900">{label}</div>
                    <div className="text-xs text-slate-500">{description}</div>
                  </td>
                  {data.roles.map((role) => (
                    <td key={role} className="py-4 px-6 text-center">
                      <input
                        type="checkbox"
                        aria-label={`${role} - ${label}`}
                        checked={matrix[role].includes(key)}
                        onChange={() => toggle(role, key)}
                        className="w-5 h-5 accent-blue-600 cursor-pointer"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
}
