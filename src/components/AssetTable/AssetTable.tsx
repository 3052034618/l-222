import { useState } from 'react';
import {
  Pencil,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Save,
  X,
} from 'lucide-react';
import type { Asset } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { Button } from '../common/Button';
import { cn } from '@/lib/utils';
import { validateAsset } from '../../utils';

interface AssetTableProps {
  assets: Asset[];
  onUpdate?: (id: string, updates: Partial<Asset>) => void;
  onDelete?: (id: string) => void;
  selectable?: boolean;
  selectedIds?: string[];
  onSelectChange?: (ids: string[]) => void;
  showActions?: boolean;
}

interface EditingState {
  id: string;
  data: Partial<Asset>;
}

export const AssetTable = ({
  assets,
  onUpdate,
  onDelete,
  selectable = true,
  selectedIds = [],
  onSelectChange,
  showActions = true,
}: AssetTableProps) => {
  const [editing, setEditing] = useState<EditingState | null>(null);

  const handleEdit = (asset: Asset) => {
    setEditing({ id: asset.id, data: { ...asset } });
  };

  const handleSave = () => {
    if (!editing) return;
    const errors = validateAsset(editing.data);
    if (errors.length > 0) {
      alert(errors.map((e) => e.message).join('\n'));
      return;
    }
    onUpdate?.(editing.id, editing.data);
    setEditing(null);
  };

  const handleCancel = () => {
    setEditing(null);
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      onSelectChange?.(assets.map((a) => a.id));
    } else {
      onSelectChange?.([]);
    }
  };

  const handleSelect = (id: string, checked: boolean) => {
    if (checked) {
      onSelectChange?.([...selectedIds, id]);
    } else {
      onSelectChange?.(selectedIds.filter((x) => x !== id));
    }
  };

  const allSelected = assets.length > 0 && selectedIds.length === assets.length;
  const someSelected = selectedIds.length > 0 && selectedIds.length < assets.length;

  const columns = [
    { key: 'assetNumber', label: '资产编号', width: 'w-32' },
    { key: 'name', label: '设备名称', width: 'w-40' },
    { key: 'brand', label: '品牌', width: 'w-24' },
    { key: 'model', label: '型号', width: 'w-32' },
    { key: 'building', label: '楼栋', width: 'w-24' },
    { key: 'room', label: '房间', width: 'w-20' },
    { key: 'responsiblePerson', label: '负责人', width: 'w-24' },
    { key: 'price', label: '价格', width: 'w-24' },
    { key: 'status', label: '状态', width: 'w-24' },
  ];

  const renderCell = (asset: Asset, key: string) => {
    const isEditing = editing?.id === asset.id;
    const value = (asset as unknown as Record<string, string | number>)[key];

    if (isEditing && editing && key !== 'status' && key !== 'price') {
      return (
        <input
          type="text"
          value={(editing.data as Record<string, string | number>)[key] || ''}
          onChange={(e) =>
            setEditing({
              ...editing,
              data: { ...editing.data, [key]: e.target.value },
            })
          }
          className="w-full px-2 py-1 border border-teal-400 rounded focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm"
        />
      );
    }

    if (key === 'price') {
      if (isEditing && editing) {
        return (
          <input
            type="number"
            value={(editing.data as Record<string, number>)[key] || 0}
            onChange={(e) =>
              setEditing({
                ...editing,
                data: { ...editing.data, [key]: parseFloat(e.target.value) || 0 },
              })
            }
            className="w-full px-2 py-1 border border-teal-400 rounded focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm"
          />
        );
      }
      return <span className="font-mono">¥{Number(value).toLocaleString()}</span>;
    }

    if (key === 'status') {
      return <StatusBadge status={asset.status} />;
    }

    if (key === 'assetNumber' && asset.isDuplicate) {
      return (
        <span className="flex items-center gap-1 text-red-600">
          <AlertTriangle className="w-3 h-3" />
          <span className="font-mono">{value}</span>
        </span>
      );
    }

    return <span>{String(value || '-')}</span>;
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              {selectable && (
                <th className="w-12 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    ref={(el) => {
                      if (el) el.indeterminate = someSelected;
                    }}
                    onChange={handleSelectAll}
                    className="w-4 h-4 text-teal-600 border-slate-300 rounded focus:ring-teal-500"
                  />
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn('px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider', col.width)}
                >
                  {col.label}
                </th>
              ))}
              {showActions && <th className="w-28 px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">操作</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {assets.map((asset, index) => (
              <tr
                key={asset.id}
                className={cn(
                  'transition-colors',
                  index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50',
                  asset.isDuplicate && 'bg-red-50/50',
                  editing?.id === asset.id && 'bg-teal-50',
                  'hover:bg-slate-50'
                )}
              >
                {selectable && (
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(asset.id)}
                      onChange={(e) => handleSelect(asset.id, e.target.checked)}
                      className="w-4 h-4 text-teal-600 border-slate-300 rounded focus:ring-teal-500"
                    />
                  </td>
                )}
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3 text-sm text-slate-700">
                    {renderCell(asset, col.key)}
                  </td>
                ))}
                {showActions && (
                  <td className="px-4 py-3">
                    {editing?.id === asset.id ? (
                      <div className="flex items-center gap-1">
                        <Button size="sm" variant="primary" icon={<Save className="w-3 h-3" />} onClick={handleSave}>
                          保存
                        </Button>
                        <Button size="sm" variant="ghost" icon={<X className="w-3 h-3" />} onClick={handleCancel}>
                          取消
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          icon={<Pencil className="w-4 h-4" />}
                          onClick={() => handleEdit(asset)}
                          className="text-slate-500 hover:text-teal-600"
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          icon={<Trash2 className="w-4 h-4" />}
                          onClick={() => onDelete?.(asset.id)}
                          className="text-slate-500 hover:text-red-600"
                        />
                      </div>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {assets.length === 0 && (
        <div className="py-16 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-slate-300" />
          </div>
          <p className="text-slate-500">暂无资产数据</p>
          <p className="text-sm text-slate-400 mt-1">请导入Excel文件或手动添加资产</p>
        </div>
      )}
    </div>
  );
};
