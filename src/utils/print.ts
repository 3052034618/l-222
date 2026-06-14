import type { Asset, LabelTemplate, PrintSettings } from '../types';
import { generateQRContent } from './qrcode';

export const mmToPx = (mm: number, dpi: number = 96): number => {
  return (mm * dpi) / 25.4;
};

export const pxToMm = (px: number, dpi: number = 96): number => {
  return (px * 25.4) / dpi;
};

export const calculateLabelsPerPage = (
  template: LabelTemplate,
  pageWidth: number = 210,
  pageHeight: number = 297
): { cols: number; rows: number } => {
  const { width, height, margin } = template;
  const labelWidth = width + margin * 2;
  const labelHeight = height + margin * 2;

  const cols = Math.floor(pageWidth / labelWidth);
  const rows = Math.floor(pageHeight / labelHeight);

  return {
    cols: Math.max(cols, 1),
    rows: Math.max(rows, 1),
  };
};

export const generatePrintHTML = (
  assets: Asset[],
  template: LabelTemplate,
  settings: PrintSettings
): string => {
  const labels = assets.map((asset) => generateLabelHTML(asset, template));
  const { width, height, margin } = template;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>资产标签打印</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Microsoft YaHei', 'SimHei', sans-serif; }
    @page {
      size: ${settings.paperSize};
      margin: 5mm;
    }
    @media print {
      body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    }
    .label-page {
      display: grid;
      grid-template-columns: repeat(auto-fill, ${width + margin * 2}mm);
      gap: 0;
      padding: 5mm;
      page-break-after: always;
    }
    .label-page:last-child { page-break-after: avoid; }
    .label-wrapper {
      width: ${width + margin * 2}mm;
      height: ${height + margin * 2}mm;
      padding: ${margin}mm;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    ${getLabelCSS(template)}
  </style>
</head>
<body>
  ${labels.join('')}
</body>
</html>
  `;
};

const getLabelCSS = (template: LabelTemplate): string => {
  const { fontSize } = template;
  return `
    .asset-label {
      width: 100%;
      height: 100%;
      border: 1px solid #333;
      border-radius: 2mm;
      padding: 2mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: #fff;
      overflow: hidden;
    }
    .label-header {
      font-size: ${fontSize * 0.9}px;
      font-weight: bold;
      text-align: center;
      color: #1e3a5f;
      border-bottom: 1px solid #e5e7eb;
      padding-bottom: 1mm;
      margin-bottom: 1mm;
    }
    .label-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.5mm;
      font-size: ${fontSize * 0.7}px;
    }
    .label-field {
      display: flex;
      justify-content: space-between;
      line-height: 1.3;
    }
    .label-field .label {
      color: #6b7280;
      margin-right: 2mm;
    }
    .label-field .value {
      font-weight: 500;
      text-align: right;
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .label-footer {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-top: 1mm;
    }
    .label-asset-no {
      font-size: ${fontSize * 0.8}px;
      font-weight: bold;
      font-family: 'Consolas', 'Courier New', monospace;
      color: #1e3a5f;
    }
    .label-qrcode {
      width: 15mm;
      height: 15mm;
    }
    .label-qrcode img {
      width: 100%;
      height: 100%;
      display: block;
    }
  `;
};

const generateLabelHTML = (asset: Asset, template: LabelTemplate): string => {
  const qrContent = generateQRContent(template.qrCodeContent, asset);
  const fields = template.displayFields
    .filter((f) => f !== 'assetNumber')
    .map((field) => {
      const labels: Record<string, string> = {
        name: '设备名称',
        category: '分类',
        brand: '品牌',
        model: '型号',
        specification: '规格',
        building: '楼栋',
        room: '房间',
        responsiblePerson: '负责人',
        purchaseDate: '采购日期',
        price: '价格',
      };
      const value = (asset as any)[field] || '-';
      return `<div class="label-field"><span class="label">${labels[field] || field}</span><span class="value">${value}</span></div>`;
    })
    .join('');

  return `
<div class="label-wrapper">
  <div class="asset-label">
    <div class="label-header">${template.schoolName || '固定资产标签'}</div>
    <div class="label-body">
      ${fields}
    </div>
    <div class="label-footer">
      <div class="label-asset-no">${asset.assetNumber}</div>
      <div class="label-qrcode">
        <img src="https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(qrContent)}" alt="QR">
      </div>
    </div>
  </div>
</div>
  `;
};

export const openPrintWindow = (html: string): Window | null => {
  const printWindow = window.open('', '_blank', 'width=800,height=600');
  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    return printWindow;
  }
  return null;
};

export const triggerPrint = (printWindow: Window): Promise<void> => {
  return new Promise((resolve, reject) => {
    try {
      printWindow.onload = () => {
        setTimeout(() => {
          printWindow.print();
          resolve();
        }, 500);
      };
      if (printWindow.document.readyState === 'complete') {
        setTimeout(() => {
          printWindow.print();
          resolve();
        }, 500);
      }
    } catch (error) {
      reject(error);
    }
  });
};
