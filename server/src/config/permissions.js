// Sistemdeki tüm yetkiler. Hangi rolün hangi yetkiye sahip olduğu veritabanında
// (RolePermission tablosu) tutulur ve SUPERADMIN tarafından panelden düzenlenir.
const PERMISSIONS = {
  WORKER_MANAGE: { label: 'Personel Yönetimi', description: 'Personel ekleme, listeleme ve düzenleme' },
  SUBSCRIPTION_APPROVE: { label: 'Abonelik Onayı', description: 'Bekleyen başvuruları görüntüleme ve onaylama' },
  USER_VIEW: { label: 'Kullanıcı Bilgileri', description: 'Abone ve vatandaş bilgilerini görüntüleme' },
  METER_VIEW: { label: 'Sayaç Görüntüleme', description: 'Sayaçları ve abonelik geçmişini görüntüleme' },
  METER_CREATE: { label: 'Sayaç Oluşturma', description: 'Yeni sayaç ve boş abonelik oluşturma' },
  INVOICE_CREATE: { label: 'Fatura Kesme', description: 'Sayaç okuyup fatura oluşturma' },
  LOG_VIEW: { label: 'Sistem Kayıtları', description: 'Tüm personel ve abonelik loglarını görüntüleme' }
};

const PERMISSION_KEYS = Object.keys(PERMISSIONS);

// Yetkileri düzenlenebilen roller. SUPERADMIN her yetkiye sahiptir ve düzenlenemez.
const EDITABLE_ROLES = ['ADMIN', 'IT', 'WORKER'];

module.exports = { PERMISSIONS, PERMISSION_KEYS, EDITABLE_ROLES };
