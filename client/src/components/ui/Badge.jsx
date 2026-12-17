import { Shield, ShieldCheck, UserCheck, Crown } from 'lucide-react';
import { BADGE_COLORS } from './colors';
import { ROLE_LABELS, SUBSCRIPTION_STATUS_LABELS, label } from '../../constants/labels';

export default function Badge({ color = 'slate', icon: Icon, children }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border w-fit ${BADGE_COLORS[color]}`}>
      {Icon && <Icon size={12} />}
      {children}
    </span>
  );
}

const ROLE_STYLES = {
  SUPERADMIN: { color: 'rose', icon: Crown },
  ADMIN: { color: 'purple', icon: Shield },
  IT: { color: 'emerald', icon: ShieldCheck },
  WORKER: { color: 'blue', icon: UserCheck }
};

export function RoleBadge({ role }) {
  const style = ROLE_STYLES[role] || {};
  return <Badge color={style.color} icon={style.icon}>{label(ROLE_LABELS, role)}</Badge>;
}

const STATUS_COLORS = { ACTIVE: 'green', PENDING: 'amber' };

export function SubscriptionStatusBadge({ status }) {
  return <Badge color={STATUS_COLORS[status] || 'slate'}>{label(SUBSCRIPTION_STATUS_LABELS, status)}</Badge>;
}

export function WorkerStatusBadge({ status }) {
  return <Badge color={status === 'ACTIVE' ? 'green' : 'amber'}>{status}</Badge>;
}
