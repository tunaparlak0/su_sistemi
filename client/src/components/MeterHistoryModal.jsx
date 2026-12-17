import { useState } from 'react';
import { Clock, Users } from 'lucide-react';
import { getSubscriptionLogsByIdApi } from '../services/api';
import useFetch from '../hooks/useFetch';
import Modal from './ui/Modal';
import Badge, { SubscriptionStatusBadge } from './ui/Badge';
import { ACTION_LABELS, label, formatDate, formatDateTime } from '../constants/labels';

const personText = (p) => `${p.name} ${p.surname} (TC/Vergi: ${p.idNo || p.taxNo || '-'})`;
const logTime = (log) => new Date(log.changedAt || log.createdAt);

// Sayaca bağlı tüm aboneliklerin loglarını çeker, en yeniden eskiye sıralar
const fetchMeterLogs = async (meter) => {
  const results = await Promise.all((meter.subscriptions || []).map((s) => getSubscriptionLogsByIdApi(s.id)));
  return results.flat().sort((a, b) => logTime(b) - logTime(a));
};

export default function MeterHistoryModal({ meter, onClose }) {
  const { data } = useFetch(() => fetchMeterLogs(meter), [meter]);
  const [showOldOwners, setShowOldOwners] = useState(false);
  const logs = data || [];

  // Bu sayaçta işlem yapmış kişiler (her kişinin en son işlemiyle)
  const pastOwners = [...new Map(logs.filter((l) => l.user).reverse().map((l) => [l.user.id, l])).values()];

  return (
    <Modal title="Sayaç ve Abonelik Geçmişi" subtitle={`Sayaç No: ${meter.meterNo} | ${meter.address}`} size="lg" onClose={onClose}>
      <div className="mb-6">
        <button
          onClick={() => setShowOldOwners(!showOldOwners)}
          className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl border border-slate-200 transition-all"
        >
          <Users size={15} className="text-blue-600" />
          {showOldOwners ? "Eski Aboneleri Gizle" : "Eski Aboneleri Listele (Geçmiş Sahipler)"}
        </button>

        {showOldOwners && (
          <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <p className="text-xs font-bold text-slate-700">Bu Sayaçta Daha Önce İşlem Yapmış/Oturmuş Kişiler:</p>
            {pastOwners.length === 0 ? (
              <p className="text-xs text-slate-400 italic">Geçmiş abone kaydı bulunamadı.</p>
            ) : (
              pastOwners.map((log) => (
                <div key={log.user.id} className="text-xs bg-white p-2.5 rounded-lg border border-slate-200 flex justify-between items-center">
                  <span className="font-semibold text-slate-800">{personText(log.user)}</span>
                  <Badge color="blue">İşlem: {label(ACTION_LABELS, log.action)}</Badge>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <div className="space-y-4">
        {!meter.subscriptions?.length ? (
          <p className="text-center py-8 text-slate-400 text-sm">Bu sayaç için kayıtlı abonelik geçmişi bulunmuyor.</p>
        ) : (
          meter.subscriptions.map((sub) => {
            const subLogs = logs.filter((l) => l.subscriptionId === sub.id);
            const latestLog = subLogs[0];
            const owner = sub.owner || subLogs.find((l) => l.user)?.user;

            return (
              <div key={sub.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-mono text-xs text-blue-600 font-bold">Abonelik ID: {sub.id}</span>
                  <SubscriptionStatusBadge status={sub.status} />
                </div>
                <div className="text-xs text-slate-600">
                  <span className="font-semibold">Başlangıç Tarihi:</span> {formatDate(sub.startDate)}
                </div>
                <div className="text-xs text-slate-600">
                  <span className="font-semibold">Abone:</span> {owner ? personText(owner) : 'Kayıtsız / Eski Abone'}
                </div>

                <div className="mt-3 pt-3 border-t border-slate-200">
                  <p className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1">
                    <Clock size={13} className="text-slate-400" /> Son İşlem Durumu:
                  </p>
                  {!latestLog ? (
                    <p className="text-xs text-slate-400 italic">Bu aboneliğe ait log kaydı bulunmuyor.</p>
                  ) : (
                    <div className="text-xs bg-white p-2.5 rounded-lg border border-slate-200 flex justify-between items-center">
                      <Badge color="blue">{label(ACTION_LABELS, latestLog.action)}</Badge>
                      <span className="text-slate-500 font-medium">{formatDateTime(latestLog.changedAt || latestLog.createdAt)}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="mt-6 flex justify-end">
        <button onClick={onClose} className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-sm transition-colors">
          Kapat
        </button>
      </div>
    </Modal>
  );
}
