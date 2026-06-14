import * as XLSX from 'xlsx';
import type { Asset, ImportResult, ImportError, AssetFieldKey } from '../types';
import { COLUMN_MAPPINGS } from '../types';

const generateId = (): string => {
  return `asset_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
};

export const parseExcelFile = async (file: File): Promise<ImportResult> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, {
          defval: '',
          raw: false,
        });

        const result = convertToAssets(jsonData as Record<string, string>[]);
        resolve(result);
      } catch (error) {
        reject(new Error('文件解析失败：' + (error as Error).message));
      }
    };
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsArrayBuffer(file);
  });
};

const convertToAssets = (rows: Record<string, string>[]): ImportResult => {
  const assets: Asset[] = [];
  const errors: ImportError[] = [];
  const seenNumbers = new Set<string>();
  const duplicates: Asset[] = [];

  rows.forEach((row, index) => {
    const rowNum = index + 2;
    const assetData: Partial<Asset> = {
      id: generateId(),
      status: 'pending',
      reprintCount: 0,
      notes: '',
    };

    Object.entries(row).forEach(([key, value]) => {
      const mappedKey = COLUMN_MAPPINGS[key.trim()];
      if (mappedKey) {
        if (mappedKey === 'price') {
          const price = parseFloat(value);
          (assetData as any)[mappedKey] = isNaN(price) ? 0 : price;
        } else {
          (assetData as any)[mappedKey] = value?.toString().trim() || '';
        }
      }
    });

    if (!assetData.assetNumber) {
      errors.push({
        row: rowNum,
        field: 'assetNumber',
        message: '资产编号不能为空',
        value: '',
      });
      return;
    }

    if (seenNumbers.has(assetData.assetNumber)) {
      (assetData as any).isDuplicate = true;
      duplicates.push(assetData as Asset);
    } else {
      seenNumbers.add(assetData.assetNumber);
    }

    if (!assetData.name) {
      errors.push({
        row: rowNum,
        field: 'name',
        message: '设备名称不能为空',
        value: '',
      });
    }

    assets.push(assetData as Asset);
  });

  return {
    success: errors.length === 0,
    assets,
    errors,
    duplicates,
    totalCount: rows.length,
    validCount: assets.length - errors.length - duplicates.length,
    duplicateCount: duplicates.length,
    errorCount: errors.length,
  };
};

export const exportToExcel = (assets: Asset[], filename: string): void => {
  const exportData = assets.map((asset) => ({
    '资产编号': asset.assetNumber,
    '设备名称': asset.name,
    '设备分类': asset.category,
    '品牌': asset.brand,
    '型号': asset.model,
    '规格': asset.specification,
    '楼栋': asset.building,
    '房间号': asset.room,
    '负责人': asset.responsiblePerson,
    '采购日期': asset.purchaseDate,
    '价格': asset.price,
    '状态': getStatusText(asset.status),
    '打印批次': asset.printBatchId || '',
    '打印日期': asset.printDate || '',
    '重打次数': asset.reprintCount,
    '备注': asset.notes,
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, '资产清单');
  XLSX.writeFile(workbook, filename);
};

export const downloadTemplate = (): void => {
  const template = [
    {
      '资产编号': 'AST-001',
      '设备名称': '台式电脑',
      '设备分类': '办公设备',
      '品牌': '联想',
      '型号': 'ThinkStation',
      '规格': 'i7/16G/512G',
      '楼栋': '教学楼A',
      '房间号': '301',
      '负责人': '张三',
      '采购日期': '2024-01-15',
      '价格': 5999,
      '备注': '新采购',
    },
    {
      '资产编号': 'AST-002',
      '设备名称': '激光打印机',
      '设备分类': '办公设备',
      '品牌': '惠普',
      '型号': 'LaserJet Pro',
      '规格': '黑白/A4',
      '楼栋': '行政楼',
      '房间号': '102',
      '负责人': '李四',
      '采购日期': '2024-01-15',
      '价格': 2599,
      '备注': '网络打印',
    },
  ];

  const worksheet = XLSX.utils.json_to_sheet(template);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, '模板');
  XLSX.writeFile(workbook, '资产导入模板.xlsx');
};

const getStatusText = (status: Asset['status']): string => {
  const map: Record<Asset['status'], string> = {
    pending: '待打印',
    printed: '已打印',
    skipped: '已跳过',
  };
  return map[status];
};

export const getColumnHeaders = (): string[] => {
  return Object.keys(COLUMN_MAPPINGS).filter(
    (key, index, self) => self.indexOf(key) === index
  );
};
