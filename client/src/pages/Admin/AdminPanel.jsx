import { ShieldCheck } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import AdminMenuGrid from '../../components/AdminMenuGrid';
import PageHeader from '../../components/ui/PageHeader';

export default function AdminPanel() {
  return (
    <AdminLayout>
      <PageHeader icon={ShieldCheck} title="Yönetim Paneli" />
      <AdminMenuGrid />
    </AdminLayout>
  );
}
