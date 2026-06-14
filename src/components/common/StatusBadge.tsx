import { cn } from '@/lib/utils';
import type { Asset } from '../../types';

interface StatusBadgeProps {
  status: Asset['status'];
}

const statusConfig = {
  pending: { label: '待打印', className: 'bg-amber-100 text-amber-700 border-amber-200' },
  printed: { label: '已打印', className: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
  skipped: { label: '已跳过', className: 'bg-slate-100 text-slate-600 border-slate-200' },
};

export const StatusBadge = ({ status }: StatusBadgeProps) => {
  const config = statusConfig[status];
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
        config.className
      )}
    >
      {config.label}
    </span>
  );
};
