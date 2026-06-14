export interface Asset {
  id: string;
  assetNumber: string;
  name: string;
  category: string;
  brand: string;
  model: string;
  specification: string;
  building: string;
  room: string;
  responsiblePerson: string;
  purchaseDate: string;
  price: number;
  status: 'pending' | 'printed' | 'skipped';
  printBatchId?: string;
  printDate?: string;
  reprintCount: number;
  notes: string;
  isDuplicate?: boolean;
}

export interface ImportError {
  row: number;
  field: string;
  message: string;
  value: string;
}

export interface ImportResult {
  success: boolean;
  assets: Asset[];
  errors: ImportError[];
  duplicates: Asset[];
  totalCount: number;
  validCount: number;
  duplicateCount: number;
  errorCount: number;
}

export interface ImportRecord {
  id: string;
  fileName: string;
  totalCount: number;
  validCount: number;
  duplicateCount: number;
  errorCount: number;
  importedAt: string;
  importedBy: string;
}

export const ASSET_FIELDS = {
  assetNumber: '资产编号',
  name: '设备名称',
  category: '设备分类',
  brand: '品牌',
  model: '型号',
  specification: '规格',
  building: '楼栋',
  room: '房间号',
  responsiblePerson: '负责人',
  purchaseDate: '采购日期',
  price: '价格',
  notes: '备注',
} as const;

export type AssetFieldKey = keyof typeof ASSET_FIELDS;

export const COLUMN_MAPPINGS: Record<string, AssetFieldKey> = {
  '资产编号': 'assetNumber',
  '设备编号': 'assetNumber',
  '编号': 'assetNumber',
  '设备名称': 'name',
  '名称': 'name',
  '设备分类': 'category',
  '分类': 'category',
  '品牌': 'brand',
  '型号': 'model',
  '规格': 'specification',
  '规格型号': 'specification',
  '楼栋': 'building',
  '楼号': 'building',
  '建筑': 'building',
  '房间号': 'room',
  '房间': 'room',
  '室': 'room',
  '负责人': 'responsiblePerson',
  '保管人': 'responsiblePerson',
  '使用人': 'responsiblePerson',
  '采购日期': 'purchaseDate',
  '购买日期': 'purchaseDate',
  '入库日期': 'purchaseDate',
  '价格': 'price',
  '单价': 'price',
  '金额': 'price',
  '备注': 'notes',
  '说明': 'notes',
};
