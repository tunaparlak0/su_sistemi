import { lazy } from 'react';
import { Gauge, UserPlus, CheckCircle, Users, Receipt, UserCheck, History, KeyRound } from 'lucide-react';

// Admin sayfalarının tek tanım yeri: route'lar ve panel menüsü buradan üretilir.
// permission: sayfayı açmak için gereken yetki (server/src/config/permissions.js ile aynı anahtarlar).
// Hangi rolün hangi yetkiye sahip olduğu "Yetki Yönetimi" sayfasından değiştirilir.
export const ADMIN_PAGES = [
  {
    path: '/admin-olustur',
    title: 'Yeni Personel Ekle',
    description: 'Sisteme yeni personel tanımlayın',
    icon: UserPlus,
    color: 'blue',
    permission: 'WORKER_MANAGE',
    Component: lazy(() => import('../pages/Admin/AdminCreate'))
  },
  {
    path: '/abonelik-onay',
    title: 'Abonelik Onay',
    description: 'Bekleyen başvuruları inceleyin',
    icon: CheckCircle,
    color: 'green',
    permission: 'SUBSCRIPTION_APPROVE',
    Component: lazy(() => import('../pages/Admin/SubscriptionApproval'))
  },
  {
    path: '/admin/workers',
    title: 'Personel Yönetimi',
    description: 'Mevcut personelleri düzenleyin',
    icon: Users,
    color: 'blue',
    permission: 'WORKER_MANAGE',
    Component: lazy(() => import('../pages/Admin/AdminWorkers'))
  },
  {
    path: '/fatura-olustur',
    title: 'Fatura Kes / Sayaç Oku',
    description: 'Tüketim girip otomatik fatura oluşturun',
    icon: Receipt,
    color: 'amber',
    permission: 'INVOICE_CREATE',
    Component: lazy(() => import('../pages/Admin/InvoiceCreate'))
  },
  {
    path: '/admin/users',
    title: 'Kullanıcı Bilgileri',
    description: 'Sistemdeki tüm aboneleri görüntüleyin',
    icon: UserCheck,
    color: 'indigo',
    permission: 'USER_VIEW',
    Component: lazy(() => import('../pages/Admin/AdminUsers'))
  },
  {
    path: '/admin/logs',
    title: 'İşlem Geçmişi',
    description: 'Personele ait işlem loglarını inceleyin',
    icon: History,
    color: 'purple',
    permission: 'LOG_VIEW',
    Component: lazy(() => import('../pages/Admin/AdminLogs'))
  },
  {
    path: '/admin/meters',
    title: 'Sayaç Yönetimi',
    description: 'Sayaçları ve abonelik geçmişini inceleyin',
    icon: Gauge,
    color: 'teal',
    permission: 'METER_VIEW',
    Component: lazy(() => import('../pages/Admin/AdminMeters'))
  },
  {
    path: '/admin/permissions',
    title: 'Yetki Yönetimi',
    description: 'Rollerin hangi işlemleri yapabileceğini belirleyin',
    icon: KeyRound,
    color: 'rose',
    superAdminOnly: true,
    Component: lazy(() => import('../pages/Admin/AdminPermissions'))
  }
];
