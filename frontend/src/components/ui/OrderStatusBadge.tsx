import { CheckCircle2, Clock, Flame, PackageCheck, XCircle } from 'lucide-react';
import type { ComponentType } from 'react';
import { es } from '../../i18n/es';
import type { OrderStatus } from '../../types/storefront';

interface StatusVisual {
  classes: string;
  Icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;
}

const STATUS_VISUALS: Record<OrderStatus, StatusVisual> = {
  pending_whatsapp: {
    classes: 'border-[#92400E] bg-[#FFFBEB] text-[#78350F]',
    Icon: Clock,
  },
  confirmed: {
    classes: 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1E3A8A]',
    Icon: CheckCircle2,
  },
  preparing: {
    classes: 'border-[#6D28D9] bg-[#F5F3FF] text-[#4C1D95]',
    Icon: Flame,
  },
  completed: {
    classes: 'border-[#047857] bg-[#ECFDF5] text-[#064E3B]',
    Icon: PackageCheck,
  },
  cancelled: {
    classes: 'border-[#991B1B] bg-[#FEF2F2] text-[#7F1D1D]',
    Icon: XCircle,
  },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { classes, Icon } = STATUS_VISUALS[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-bold ${classes}`}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden={true} />
      <span>{es.orderStatus[status]}</span>
    </span>
  );
}
