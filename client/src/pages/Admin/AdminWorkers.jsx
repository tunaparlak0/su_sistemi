import { useState } from 'react';
import { Users, Mail, Phone } from 'lucide-react';
import { getWorkersApi, updateWorkerApi } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import AdminLayout from '../../components/AdminLayout';
import PageHeader from '../../components/ui/PageHeader';
import SearchBox from '../../components/ui/SearchBox';
import DataTable from '../../components/ui/DataTable';
import { Alert, StatePanel } from '../../components/ui/Feedback';
import { RoleBadge, WorkerStatusBadge } from '../../components/ui/Badge';
import WorkerEditModal from '../../components/WorkerEditModal';

const fullName = (w) => `${w.user?.name || ''} ${w.user?.surname || ''}`;

export default function AdminWorkers() {
  const { data: workers, loading, error, reload } = useFetch(getWorkersApi);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedWorker, setSelectedWorker] = useState(null);

  const filteredWorkers = (workers || []).filter((w) =>
    fullName(w).toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleUpdate = async (formData) => {
    try {
      await updateWorkerApi(selectedWorker.id, formData);
      alert("Personel başarıyla güncellendi.");
      setSelectedWorker(null);
      reload();
    } catch (err) {
      alert(err.message);
    }
  };

  const columns = [
    {
      header: 'Personel / ID',
      render: (w) => (
        <>
          <div className="font-bold text-slate-900">{fullName(w)}</div>
          <div className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded w-fit mt-1">ID: {w.id}</div>
        </>
      )
    },
    {
      header: 'İletişim',
      render: (w) => (
        <>
          <div className="flex items-center gap-1.5 text-slate-600 text-xs mb-1"><Mail size={13} className="text-slate-400" /> {w.user?.mail || '-'}</div>
          <div className="flex items-center gap-1.5 text-slate-600 text-xs"><Phone size={13} className="text-slate-400" /> {w.user?.telephone || '-'}</div>
        </>
      )
    },
    { header: 'Rol', render: (w) => <RoleBadge role={w.role} /> },
    { header: 'Durum', render: (w) => <WorkerStatusBadge status={w.status} /> },
    { header: 'TC Kimlik No', className: 'font-mono text-xs text-slate-600', render: (w) => w.user?.idNo || '-' },
    {
      header: 'İşlemler',
      className: 'text-right',
      render: (w) => (
        <button
          onClick={() => setSelectedWorker(w)}
          className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg text-xs font-semibold border border-blue-200 transition-colors"
        >
          Düzenle
        </button>
      )
    }
  ];

  return (
    <AdminLayout>
      <PageHeader
        icon={Users}
        title="Personel Yönetimi"
        description="Sistemdeki tüm personel ve yöneticileri görüntüleyin"
        statLabel="Toplam Personel"
        statValue={filteredWorkers.length}
      />

      <SearchBox className="mb-6" value={searchTerm} onChange={setSearchTerm} placeholder="Personel adı veya soyadı ile ara..." />
      <Alert>{error}</Alert>

      {loading ? (
        <StatePanel>Personeller yükleniyor...</StatePanel>
      ) : (
        <DataTable
          columns={columns}
          rows={filteredWorkers}
          rowKey={(w) => w.id}
          emptyText="Sistemde aramanızla eşleşen personel bulunamadı."
        />
      )}

      {selectedWorker && (
        <WorkerEditModal
          worker={selectedWorker}
          onClose={() => setSelectedWorker(null)}
          onSubmit={handleUpdate}
        />
      )}
    </AdminLayout>
  );
}
