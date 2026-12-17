import { useState } from 'react';
import { History, Clock, FileText } from 'lucide-react';
import { getWorkerLogsApi, getSubscriptionLogsApi } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import AdminLayout from '../../components/AdminLayout';
import PageHeader from '../../components/ui/PageHeader';
import SearchBox from '../../components/ui/SearchBox';
import DataTable from '../../components/ui/DataTable';
import Badge from '../../components/ui/Badge';
import { Alert, StatePanel } from '../../components/ui/Feedback';
import { ACTION_LABELS, label, formatDateTime } from '../../constants/labels';

// Her sekmenin veri kaynağı ve kolon içerikleri
const TABS = {
  worker: {
    title: 'Personel Logları',
    icon: History,
    fetch: getWorkerLogsApi,
    actorHeader: 'Personel',
    actor: (log) => (log.worker?.user ? `${log.worker.user.name} ${log.worker.user.surname}` : log.workerId),
    description: (log) => log.description || '-'
  },
  subscription: {
    title: 'Abonelik Logları',
    icon: FileText,
    fetch: getSubscriptionLogsApi,
    actorHeader: 'İlgili Abone / Sayaç',
    actor: (log) => (log.subscriptionId ? `Abonelik: ${log.subscriptionId}` : 'Sistem'),
    description: (log) => `${log.subscriptionId || 'Bilinmeyen'} numaralı abonelik ve ${log.meterId || '-'} numaralı sayaç üzerinde işlem gerçekleştirildi.`
  }
};

export default function AdminLogs() {
  const [activeTab, setActiveTab] = useState('worker');
  const [searchTerm, setSearchTerm] = useState('');
  const tab = TABS[activeTab];
  const { data: logs, loading, error } = useFetch(tab.fetch, [activeTab]);

  const term = searchTerm.toLowerCase();
  const filteredLogs = (logs || []).filter((log) =>
    [log.action, label(ACTION_LABELS, log.action), tab.actor(log), tab.description(log)]
      .some((text) => String(text || '').toLowerCase().includes(term))
  );

  const columns = [
    { header: 'İşlem Türü', render: (log) => <Badge color="blue">{label(ACTION_LABELS, log.action)}</Badge> },
    { header: tab.actorHeader, className: 'font-semibold text-slate-800', render: tab.actor },
    { header: 'Açıklama', className: 'text-slate-600 text-xs', render: tab.description },
    {
      header: 'Tarih / Saat',
      className: 'text-xs text-slate-500 whitespace-nowrap',
      render: (log) => (
        <span className="flex items-center gap-1.5">
          <Clock size={13} className="text-slate-400" /> {formatDateTime(log.changedAt || log.createdAt)}
        </span>
      )
    }
  ];

  const switchTab = (key) => {
    setActiveTab(key);
    setSearchTerm('');
  };

  return (
    <AdminLayout>
      <PageHeader
        icon={History}
        title="Sistem İşlem Geçmişi"
        description="Personel ve abonelik hareketlerini inceleyin"
        statLabel="Kayıt"
        statValue={filteredLogs.length}
      >
        <SearchBox className="flex-1 md:w-72" value={searchTerm} onChange={setSearchTerm} placeholder="İşlem türü veya personel ara..." />
      </PageHeader>

      <div className="flex gap-4 mb-6">
        {Object.entries(TABS).map(([key, { title, icon: Icon }]) => (
          <button
            key={key}
            onClick={() => switchTab(key)}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all border ${
              activeTab === key
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Icon size={18} /> {title}
          </button>
        ))}
      </div>

      <Alert>{error}</Alert>

      {loading ? (
        <StatePanel>Loglar yükleniyor...</StatePanel>
      ) : (
        <DataTable columns={columns} rows={filteredLogs} rowKey={(log) => log.id} emptyText="Aradığınız kriterlere uygun kayıt bulunamadı." />
      )}
    </AdminLayout>
  );
}
