import { X } from 'lucide-react';
import type { Asset, LabelTemplate } from '../../types';
import { AssetLabel } from './AssetLabel';
import { Button } from '../common/Button';

interface LabelModalProps {
  isOpen: boolean;
  onClose: () => void;
  asset: Asset | null;
  template: LabelTemplate;
}

export const LabelModal = ({ isOpen, onClose, asset, template }: LabelModalProps) => {
  if (!isOpen || !asset) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full mx-4 animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between p-5 border-b border-slate-200">
          <div>
            <h3 className="text-lg font-bold text-slate-800">标签详情预览</h3>
            <p className="text-sm text-slate-500">{asset.name}</p>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} icon={<X className="w-4 h-4" />}>
            关闭
          </Button>
        </div>

        <div className="p-8">
          <div className="flex justify-center mb-6">
            <div className="bg-slate-100 p-8 rounded-xl border border-slate-200 shadow-inner">
              <AssetLabel asset={asset} template={template} showBorder />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-slate-50 p-3 rounded-lg">
              <p className="text-slate-500 text-xs mb-1">资产编号</p>
              <p className="font-mono font-medium text-slate-800">{asset.assetNumber}</p>
            </div>
            <div className="bg-slate-50 p-3 rounded-lg">
              <p className="text-slate-500 text-xs mb-1">设备名称</p>
              <p className="font-medium text-slate-800">{asset.name}</p>
            </div>
            <div className="bg-slate-50 p-3 rounded-lg">
              <p className="text-slate-500 text-xs mb-1">放置位置</p>
              <p className="font-medium text-slate-800">{asset.building} {asset.room}</p>
            </div>
            <div className="bg-slate-50 p-3 rounded-lg">
              <p className="text-slate-500 text-xs mb-1">负责人</p>
              <p className="font-medium text-slate-800">{asset.responsiblePerson}</p>
            </div>
            <div className="bg-slate-50 p-3 rounded-lg">
              <p className="text-slate-500 text-xs mb-1">品牌型号</p>
              <p className="font-medium text-slate-800">{asset.brand} {asset.model}</p>
            </div>
            <div className="bg-slate-50 p-3 rounded-lg">
              <p className="text-slate-500 text-xs mb-1">采购价格</p>
              <p className="font-medium text-slate-800">¥{asset.price?.toLocaleString() || '0'}</p>
            </div>
          </div>

          {asset.notes && (
            <div className="mt-4 bg-amber-50 p-3 rounded-lg border border-amber-200">
              <p className="text-amber-700 text-xs font-medium mb-1">备注</p>
              <p className="text-amber-900 text-sm">{asset.notes}</p>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 p-5 border-t border-slate-200 bg-slate-50 rounded-b-2xl">
          <Button variant="secondary" onClick={onClose}>
            关闭
          </Button>
        </div>
      </div>
    </div>
  );
};
