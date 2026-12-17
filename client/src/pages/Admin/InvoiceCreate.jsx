import { useState } from 'react';
import { Receipt } from 'lucide-react';
import { createInvoiceApi } from '../../services/api';
import AdminLayout from '../../components/AdminLayout';
import PageHeader from '../../components/ui/PageHeader';
import InvoiceForm from '../../components/InvoiceForm';

export default function InvoiceCreate() {
  const [subscriptionId, setSubscriptionId] = useState('');
  const [usedWater, setUsedWater] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await createInvoiceApi({ subscriptionId, usedWater });
      alert("Fatura başarıyla kesildi! Tutar: " + data.totalPrice + " TL");
      setSubscriptionId('');
      setUsedWater('');
    } catch (err) {
      alert("Hata Detayı: " + err.message);
    }
  };

  return (
    <AdminLayout width="md">
      <PageHeader icon={Receipt} color="amber" title="Sayaç Okuma ve Fatura Kesme" />
      <InvoiceForm
        subscriptionId={subscriptionId}
        setSubscriptionId={setSubscriptionId}
        usedWater={usedWater}
        setUsedWater={setUsedWater}
        onSubmit={handleSubmit}
      />
    </AdminLayout>
  );
}
