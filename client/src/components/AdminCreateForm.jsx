import CustomInput from './CustomInput';

const FIELDS = [
  { name: 'name', placeholder: 'Ad' },
  { name: 'surname', placeholder: 'Soyad' },
  { name: 'mail', placeholder: 'E-posta', type: 'email' },
  { name: 'telephone', placeholder: 'Telefon (05XXXXXXXXX)', maxLength: 11 },
  { name: 'idNo', placeholder: 'TC Kimlik Numarası (11 hane)', maxLength: 11 }
];

export default function AdminCreateForm({ formData, setFormData, onSubmit, message }) {
  return (
    <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
      <h2 className="text-2xl font-bold text-slate-900 mb-6 border-b pb-4">Yeni Personel Ekle</h2>

      {message && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm font-medium border border-red-200">
          {message}
        </div>
      )}

      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        {FIELDS.map(({ name, ...props }) => (
          <CustomInput
            key={name}
            {...props}
            value={formData[name]}
            onChange={(e) => setFormData({ ...formData, [name]: e.target.value })}
            required
          />
        ))}

        <button type="submit" className="w-full mt-4 p-4 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors shadow-md">
          Oluştur
        </button>
      </form>
    </div>
  );
}
