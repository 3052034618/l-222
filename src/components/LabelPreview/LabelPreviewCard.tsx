import { useState } from 'react';
import { Eye, SkipForward, Check, Printer } from 'lucide-react';
import type { Asset, LabelTemplate } from '../../types';
import { AssetLabel } from './AssetLabel';
import { Button } from '../common/Button';
import { cn } from '@/lib/utils';

interface LabelPreviewCardProps {
  asset: Asset;
  template: LabelTemplate;
  selected?: boolean;
  onSelect?: () => void;
  onSkip?: () => void;
  onReprint?: () => void;
  onPreview?: () => void;
}

export const LabelPreviewCard = ({
  asset,
  template,
  selected,
  onSelect,
  onSkip,
  onReprint,
  onPreview,
}: LabelPreviewCardProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const isSkipped = asset.status === 'skipped';

  return (
    <div
      className={cn(
        'relative group rounded-xl p-4 bg-white border-2 transition-all duration-200',
        selected && !isSkipped
          ? 'border-teal-500 bg-teal-50'
          : 'border-slate-200 hover:border-slate-300',
        isSkipped && 'opacity-50',
        isHovered && !isSkipped && 'shadow-lg'
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {onSelect && (
        <div className="absolute top-2 left-2 z-10">
          <input
            type="checkbox"
            checked={selected}
            onChange={onSelect}
            disabled={isSkipped}
            className="w-4 h-4 text-teal-600 border-slate-300 rounded focus:ring-teal-500"
          />
        </div>
      )}

      {isSkipped && (
        <div className="absolute top-2 right-2 z-10">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-xs font-medium">
            <SkipForward className="w-3 h-3" />
            已跳过
          </span>
        </div>
      )}

      <div className="flex justify-center mb-3">
        <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
          <AssetLabel asset={asset} template={template} showBorder={false} />
        </div>
      </div>

      <div className="text-center space-y-1">
        <p className="font-medium text-slate-800 truncate">{asset.name}</p>
        <p className="text-xs text-slate-500 font-mono">{asset.assetNumber}</p>
        <p className="text-xs text-slate-400">
          {asset.building} {asset.room}
        </p>
      </div>

      <div
        className={cn(
          'absolute inset-0 bg-black/5 backdrop-blur-sm rounded-xl flex items-center justify-center gap-2 opacity-0 transition-opacity duration-200',
          isHovered && !isSkipped && 'opacity-100'
        )}
      >
        {onPreview && (
          <Button size="sm" variant="secondary" icon={<Eye className="w-4 h-4" />} onClick={onPreview}>
            预览
          </Button>
        )}
        {onSkip && !isSkipped && (
          <Button size="sm" variant="secondary" icon={<SkipForward className="w-4 h-4" />} onClick={onSkip}>
            跳过
          </Button>
        )}
        {onReprint && asset.status === 'printed' && (
          <Button size="sm" variant="primary" icon={<Printer className="w-4 h-4" />} onClick={onReprint}>
            重打
          </Button>
        )}
        {isSkipped && onSkip && (
          <Button size="sm" variant="primary" icon={<Check className="w-4 h-4" />} onClick={onSkip}>
            取消跳过
          </Button>
        )}
      </div>
    </div>
  );
};
