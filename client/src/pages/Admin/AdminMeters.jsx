import { useState } from 'react';
import { Gauge, CheckCircle } from 'lucide-react';
import { getMetersApi } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import AdminLayout from '../../components/AdminLayout';
import PageHeader from '../../components/ui/PageHeader';
import SearchBox from '../../components/ui/SearchBox';
import DataTable from '../../components/ui/DataTable';
import Badge from '../../components/ui/Badge';
import { Alert, StatePanel } from '../../components/ui/Feedback';
import MeterHistoryModal from '../../components/MeterHistoryModal';

// Tabloda gösterilecek abonelik: önce aktif/bekleyen, yoksa ilk kayıt
const mainSubscription = (meter) =>
  meter.subscriptions?.find((s) => s.status === 'ACTIVE' || s.status === 'PENDING') || meter.subscriptions?.[0];

const MeterStatus = ({ status }) => {
  if (status === 'ACTIVE') return <Badge color="green" icon={CheckCircle}>Aktif</Badge>;
  if (status === 'PENDING') return <Badge color="amber">Onay Bekliyor</Badge>;
  return <Badge>Boşta / İptal</Badge>;
};

export default function AdminMeters() {
  const { data: meters, loading, error } = useFetch(getMetersApi);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMeter, setSelectedMeter] = useState(null);

  const term = searchTerm.toLowerCase();
  const filteredMeters = (meters || []).filter((m) =>
    m.meterNo.toLowerCase().includes(term) ||
    m.address?.toLowerCase().includes(term) ||
    m.subscriptions?.some((sub) => sub.id.toLowerCase().includes(term))
  );

  const columns = [
    { header: 'Abonelik No', className: 'font-mono font-bold text-blue-600', render: (m) => mainSubscription(m)?.id || '-' },
    { header: 'Sayaç No', className: 'font-mono text-slate-800', render: (m) => m.meterNo },
    { header: 'Tarife Tipi', className: 'font-semibold text-slate-700', render: (m) => mainSubscription(m)?.type || '-' },
    { header: 'Adres', className: 'text-slate-600 text-xs max-w-xs truncate', render: (m) => m.address || '-' },
    { header: 'Durum', render: (m) => <MeterStatus status={mainSubscription(m)?.status} /> },
    {
      header: 'İşlemler',
      className: 'text-right',
      render: (m) => (
        <button
          onClick={() => setSelectedMeter(m)}
          className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg text-xs font-semibold border border-blue-200 transition-colors"
        >
          Abonelik Geçmişi ({m.subscriptions?.length || 0})
        </button>
      )
    }
  ];

  return (
    <AdminLayout>
      <PageHeader
        icon={Gauge}
        title="Sayaç ve Abonelik Yönetimi"
        description="Sistemdeki abonelik numaralarını ve sayaç geçmişini inceleyin"
        statLabel="Toplam Kayıt"
        statValue={filteredMeters.length}
      />

      <SearchBox className="mb-6" value={searchTerm} onChange={setSearchTerm} placeholder="Abonelik numarası, sayaç no veya adres ile ara..." />
      <Alert>{error}</Alert>

      {loading ? (
        <StatePanel>Kayıtlar yükleniyor...</StatePanel>
      ) : (
        <DataTable columns={columns} rows={filteredMeters} rowKey={(m) => m.meterNo} />
      )}

      {selectedMeter && <MeterHistoryModal meter={selectedMeter} onClose={() => setSelectedMeter(null)} />}
    </AdminLayout>
  );
}
