import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createWorkerApi } from '../../services/api';
import AdminLayout from '../../components/AdminLayout';
import AdminCreateForm from '../../components/AdminCreateForm';
import { ROLE_LABELS, label } from '../../constants/labels';

const EMPTY_FORM = { name: '', surname: '', mail: '', telephone: '', idNo: '' };

// Hata mesajı döner, form geçerliyse null
const validate = ({ idNo, telephone, mail }) => {
  if (idNo && !/^\d{11}$/.test(idNo)) return "TC Kimlik Numarası tam 11 haneli ve rakamlardan oluşmalıdır.";
  if (telephone && !/^05\d{9}$/.test(telephone)) return "Geçerli bir Türkiye telefon numarası giriniz (Örn: 05540232457).";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return "Lütfen geçerli bir e-posta adresi giriniz.";
  return null;
};

export default function AdminCreate() {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleCreateWorker = async (e) => {
    e.preventDefault();

    const error = validate(formData);
    setMessage(error || '');
    if (error) return;

    try {
      const { data } = await createWorkerApi(formData);
      const { workerId, password } = data.generatedCredentials;

      alert(`Personel başarıyla oluşturuldu!\n\nID: ${workerId}\nŞifre: ${password}\nRol: ${label(ROLE_LABELS, data.worker?.role)}`);
      navigate('/admin-panel');
    } catch (err) {
      setMessage(err.message || "Sunucuya bağlanılamadı.");
    }
  };

  return (
    <AdminLayout width="sm">
      <AdminCreateForm
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleCreateWorker}
        message={message}
      />
    </AdminLayout>
  );
}
