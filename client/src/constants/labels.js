// Sunucudan gelen İngilizce kodların Türkçe karşılıkları
export const ACTION_LABELS = {
  CREATE_WORKER: 'Personel Oluşturuldu',
  UPDATE_WORKER: 'Personel Güncellendi',
  UPDATE_PERMISSIONS: 'Yetkiler Güncellendi',
  APPROVE_SUBSCRIPTION: 'Abonelik Onaylandı',
  CREATE_INVOICE: 'Fatura Kesildi',
  CREATE_METER: 'Sayaç Oluşturuldu',
  LOGIN: 'Sisteme Giriş',
  LOGIN_FAILED: 'Hatalı Giriş Denemesi',
  NEW_START: 'Yeni Başvuru',
  APPROVED: 'Abonelik Aktifleştirildi',
  CANCELLED: 'Abonelik İptal Edildi',
  TRANSFER: 'Devir / Transfer',
  CONTACT_UPDATED: 'İletişim Bilgisi Güncellendi',
  INVOICE_PAID: 'Fatura Ödendi'
};

export const SUBSCRIPTION_STATUS_LABELS = {
  ACTIVE: 'Aktif',
  PENDING: 'Onay Bekliyor',
  CANCELLED: 'İptal Edildi',
  NULL: 'Boşta'
};

export const ROLE_LABELS = {
  SUPERADMIN: 'Süper Admin',
  ADMIN: 'Admin',
  IT: 'IT',
  WORKER: 'İşçi',
  NULL: 'Rol Yok'
};

export const label = (map, key) => map[key] || key || '-';

export const formatDateTime = (value) => (value ? new Date(value).toLocaleString('tr-TR') : '-');
export const formatDate = (value) => (value ? new Date(value).toLocaleDateString('tr-TR') : '-');
