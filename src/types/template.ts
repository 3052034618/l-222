export interface LabelTemplate {
  id: string;
  name: string;
  width: number;
  height: number;
  schoolName: string;
  displayFields: string[];
  qrCodeContent: string;
  fontSize: number;
  orientation: 'portrait' | 'landscape';
  margin: number;
  isDefault: boolean;
}

export interface LabelSizePreset {
  name: string;
  width: number;
  height: number;
  description: string;
}

export const LABEL_SIZE_PRESETS: LabelSizePreset[] = [
  { name: '40×30mm', width: 40, height: 30, description: '小型设备标签' },
  { name: '50×30mm', width: 50, height: 30, description: '标准设备标签' },
  { name: '60×40mm', width: 60, height: 40, description: '中型设备标签' },
  { name: '70×50mm', width: 70, height: 50, description: '大型设备标签' },
  { name: '80×60mm', width: 80, height: 60, description: '资产标牌' },
  { name: '100×70mm', width: 100, height: 70, description: '大型标牌' },
];

export const QR_CODE_TEMPLATES = [
  { name: '资产编号', value: '{assetNumber}' },
  { name: '资产编号+名称', value: '{assetNumber}|{name}' },
  { name: '完整信息', value: '{assetNumber}|{name}|{brand}|{model}' },
  { name: '资产URL', value: 'https://asset.example.com/{assetNumber}' },
];

export const DEFAULT_TEMPLATE: LabelTemplate = {
  id: 'default',
  name: '默认模板',
  width: 60,
  height: 40,
  schoolName: '',
  displayFields: ['assetNumber', 'name', 'brand', 'model', 'responsiblePerson'],
  qrCodeContent: '{assetNumber}',
  fontSize: 10,
  orientation: 'portrait',
  margin: 3,
  isDefault: true,
};
