import { CheckCircle2, XCircle, AlertTriangle, FileX } from 'lucide-react';
import type { ImportResult } from '../../types';
import { cn } from '@/lib/utils';

interface ImportResultPanelProps {
  result: ImportResult | null;
}

export const ImportResultPanel = ({ result }: ImportResultPanelProps) => {
  if (!result) return null;

  const stats = [
    {
      label: '导入总数',
      value: result.totalCount,
      icon: FileX,
      className: 'bg-slate-50 text-slate-700',
    },
    {
      label: '有效数据',
      value: result.validCount,
      icon: CheckCircle2,
      className: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: '重复编号',
      value: result.duplicateCount,
      icon: AlertTriangle,
      className: cn('bg-amber-50 text-amber-700', result.duplicateCount > 0 && 'animate-pulse'),
    },
    {
      label: '数据错误',
      value: result.errorCount,
      icon: XCircle,
      className: cn('bg-red-50 text-red-700', result.errorCount > 0 && 'animate-pulse'),
    },
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 mb-6">
      <h3 className="font-semibold text-slate-800 mb-4">导入结果</h3>
      <div className="grid grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={cn('rounded-lg p-4 flex items-center gap-3', stat.className)}
          >
            <stat.icon className="w-6 h-6" />
            <div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-sm opacity-80">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {result.errors.length > 0 && (
        <div className="mt-4 p-4 bg-red-50 rounded-lg border border-red-200">
          <h4 className="font-medium text-red-800 mb-2 flex items-center gap-2">
            <XCircle className="w-4 h-4" />
            错误详情
          </h4>
          <ul className="text-sm text-red-700 space-y-1 max-h-32 overflow-y-auto">
            {result.errors.slice(0, 10).map((error, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-red-500">第{error.row}行：</span>
                <span>{error.message}（{error.value || '空'}）</span>
              </li>
            ))}
            {result.errors.length > 10 && (
              <li className="text-red-500">...还有 {result.errors.length - 10} 条错误</li>
            )}
          </ul>
        </div>
      )}

      {result.duplicates.length > 0 && (
        <div className="mt-4 p-4 bg-amber-50 rounded-lg border border-amber-200">
          <h4 className="font-medium text-amber-800 mb-2 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            重复资产编号
          </h4>
          <ul className="text-sm text-amber-700 space-y-1 max-h-32 overflow-y-auto">
            {result.duplicates.slice(0, 10).map((asset, index) => (
              <li key={index} className="font-mono">
                {asset.assetNumber} - {asset.name}
              </li>
            ))}
            {result.duplicates.length > 10 && (
              <li className="text-amber-600">...还有 {result.duplicates.length - 10} 条重复</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
};
