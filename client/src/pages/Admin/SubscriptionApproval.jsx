import { useState } from 'react';
import { CheckCircle2, FileText, User } from 'lucide-react';
import { getSubscriptionsApi, approveSubscriptionApi } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import AdminLayout from '../../components/AdminLayout';
import PageHeader from '../../components/ui/PageHeader';
import Modal from '../../components/ui/Modal';
import { Alert, StatePanel } from '../../components/ui/Feedback';

const fetchPending = async () => (await getSubscriptionsApi()).filter((sub) => sub.status === 'PENDING');

export default function SubscriptionApproval() {
  const { data, loading, error, reload } = useFetch(fetchPending);
  const [selectedSub, setSelectedSub] = useState(null);
  const subs = data || [];

  const handleApprove = async (id) => {
    try {
      await approveSubscriptionApi(id);
      alert("Abonelik başarıyla onaylandı!");
      reload();
    } catch (err) {
      alert(err.message);
    }
  };

  const owner = selectedSub?.owner;

  return (
    <AdminLayout>
      <PageHeader
        icon={CheckCircle2}
        color="emerald"
        title="Bekleyen Abonelik Başvuruları"
        description="Onay bekleyen su aboneliği başvurularını inceleyin"
        statLabel="Bekleyen Başvuru"
        statValue={subs.length}
      />

      <Alert>{error}</Alert>

      {loading ? (
        <StatePanel>Başvurular yükleniyor...</StatePanel>
      ) : subs.length === 0 ? (
        <StatePanel muted>Onay bekleyen abonelik başvurusu bulunmuyor.</StatePanel>
      ) : (
        <div className="grid gap-4">
          {subs.map((sub) => {
            const applicant = sub.owner;
            return (
              <div key={sub.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex justify-between items-center hover:shadow-md transition-shadow">
                <div>
                  <p className="font-bold text-slate-900 flex items-center gap-2">
                    <FileText size={16} className="text-emerald-600" /> Abonelik No: {sub.id}
                  </p>
                  <p className="text-sm text-slate-500 mt-1">
                    Başvuran: <span className="font-semibold text-slate-700">{applicant ? `${applicant.name} ${applicant.surname}` : 'Bilinmiyor'}</span>
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedSub(sub)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-xl text-sm font-semibold transition-colors border border-slate-200"
                  >
                    Detay
                  </button>
                  <button
                    onClick={() => handleApprove(sub.id)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors shadow-sm"
                  >
                    Onayla
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedSub && (
        <Modal title="Başvuru Detayları" icon={User} onClose={() => setSelectedSub(null)}>
          <div className="space-y-3 text-sm text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-100">
            <p><strong>Abonelik ID:</strong> {selectedSub.id}</p>
            <p><strong>İsim Soyisim:</strong> {owner ? `${owner.name} ${owner.surname}` : '-'}</p>
            <p><strong>TC/ID No:</strong> {owner?.idNo || 'Belirtilmemiş'}</p>
            <p><strong>E-posta:</strong> {owner?.mail || '-'}</p>
            <p><strong>Telefon:</strong> {owner?.telephone || '-'}</p>
            <p><strong>Sayaç ID:</strong> {selectedSub.meterId || 'Atanmamış'}</p>
          </div>
          <button
            onClick={() => setSelectedSub(null)}
            className="mt-6 w-full bg-slate-200 hover:bg-slate-300 text-slate-700 py-2.5 rounded-xl text-sm font-bold transition-colors"
          >
            Kapat
          </button>
        </Modal>
      )}
    </AdminLayout>
  );
}
