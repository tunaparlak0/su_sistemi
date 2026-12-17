import { useState } from 'react';
import { UserCheck, Mail, Phone } from 'lucide-react';
import { getUsersApi } from '../../services/api';
import useFetch from '../../hooks/useFetch';
import AdminLayout from '../../components/AdminLayout';
import PageHeader from '../../components/ui/PageHeader';
import SearchBox from '../../components/ui/SearchBox';
import DataTable from '../../components/ui/DataTable';
import { Alert, StatePanel } from '../../components/ui/Feedback';
import { SubscriptionStatusBadge } from '../../components/ui/Badge';

const columns = [
  { header: 'Ad Soyad', className: 'font-bold text-slate-900', render: (u) => `${u.name} ${u.surname}` },
  {
    header: 'İletişim',
    render: (u) => (
      <>
        <div className="flex items-center gap-1.5 text-slate-600 text-xs mb-1"><Mail size={13} className="text-slate-400" /> {u.mail || '-'}</div>
        <div className="flex items-center gap-1.5 text-slate-600 text-xs"><Phone size={13} className="text-slate-400" /> {u.telephone || '-'}</div>
      </>
    )
  },
  { header: 'TC / Vergi No', className: 'font-mono text-xs text-slate-600', render: (u) => u.idNo || u.taxNo || '-' },
  {
    header: 'Abonelik Bilgisi',
    render: (u) =>
      u.subscription ? (
        <div className="flex flex-col gap-1">
          <span className="font-mono text-xs text-blue-600 font-semibold">{u.subscription.id}</span>
          <SubscriptionStatusBadge status={u.subscription.status} />
        </div>
      ) : (
        <span className="text-xs text-slate-400">Abone Değil</span>
      )
  },
  { header: 'Sayaç No', className: 'font-mono text-xs text-slate-600', render: (u) => u.subscription?.meterId || '-' }
];

export default function AdminUsers() {
  const { data: users, loading, error } = useFetch(getUsersApi);
  const [searchTerm, setSearchTerm] = useState('');

  const term = searchTerm.toLowerCase();
  const filteredUsers = (users || []).filter((u) =>
    `${u.name} ${u.surname}`.toLowerCase().includes(term) || u.mail?.toLowerCase().includes(term)
  );

  return (
    <AdminLayout>
      <PageHeader
        icon={UserCheck}
        title="Kullanıcı Bilgileri"
        description="Sisteme kayıtlı tüm aboneleri ve vatandaşları görüntüleyin"
        statLabel="Toplam Kullanıcı"
        statValue={filteredUsers.length}
      />

      <SearchBox className="mb-6" value={searchTerm} onChange={setSearchTerm} placeholder="Ad, soyad veya e-posta ile ara..." />
      <Alert>{error}</Alert>

      {loading ? (
        <StatePanel>Kullanıcılar yükleniyor...</StatePanel>
      ) : (
        <DataTable columns={columns} rows={filteredUsers} rowKey={(u) => u.id} emptyText="Kullanıcı bulunamadı." />
      )}
    </AdminLayout>
  );
}
