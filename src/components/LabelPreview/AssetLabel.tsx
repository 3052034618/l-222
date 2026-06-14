import { QRCodeSVG } from 'qrcode.react';
import type { Asset, LabelTemplate } from '../../types';
import { generateQRContent, getQRCodeSize } from '../../utils';
import { ASSET_FIELDS } from '../../types';

interface AssetLabelProps {
  asset: Asset;
  template: LabelTemplate;
  showBorder?: boolean;
  scale?: number;
}

export const AssetLabel = ({
  asset,
  template,
  showBorder = true,
  scale = 1,
}: AssetLabelProps) => {
  const { width, height, schoolName, displayFields, qrCodeContent, fontSize, margin } =
    template;

  const qrContent = generateQRContent(qrCodeContent, asset);
  const qrSize = getQRCodeSize(width);

  const labelStyle: React.CSSProperties = {
    width: `${width}mm`,
    height: `${height}mm`,
    padding: `${margin}mm`,
    transform: `scale(${scale})`,
    transformOrigin: 'top left',
  };

  const fieldLabels = ASSET_FIELDS as Record<string, string>;

  return (
    <div
      className={`asset-label bg-white ${showBorder ? 'border border-slate-300 rounded-lg shadow-sm' : ''}`}
      style={labelStyle}
    >
      <div className="h-full flex flex-col justify-between overflow-hidden">
        <div
          className="text-center font-bold text-slate-800 border-b border-slate-200 pb-1 mb-1 truncate"
          style={{ fontSize: `${fontSize * 0.9}px` }}
        >
          {schoolName || '固定资产标签'}
        </div>

        <div className="flex-1 flex flex-col justify-center gap-0.5 overflow-hidden">
          {displayFields.map((field) => {
            if (field === 'assetNumber') return null;
            const value = (asset as unknown as Record<string, string | number>)[field] || '-';
            return (
              <div key={field} className="flex justify-between items-baseline gap-2">
                <span className="text-slate-500 shrink-0" style={{ fontSize: `${fontSize * 0.6}px` }}>
                  {fieldLabels[field] || field}
                </span>
                <span
                  className="font-medium text-slate-800 text-right truncate"
                  style={{ fontSize: `${fontSize * 0.65}px` }}
                >
                  {String(value)}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex items-end justify-between mt-1">
          <div
            className="font-bold text-slate-800 font-mono"
            style={{ fontSize: `${fontSize * 0.8}px` }}
          >
            {asset.assetNumber}
          </div>
          <div style={{ width: `${qrSize}px`, height: `${qrSize}px` }}>
            <QRCodeSVG
              value={qrContent}
              size={qrSize}
              level="M"
              includeMargin={false}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
