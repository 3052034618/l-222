import type { Asset, ImportError } from '../types';

export const validateAsset = (asset: Partial<Asset>): ImportError[] => {
  const errors: ImportError[] = [];

  if (!asset.assetNumber || asset.assetNumber.trim() === '') {
    errors.push({
      row: 0,
      field: 'assetNumber',
      message: '资产编号不能为空',
      value: asset.assetNumber || '',
    });
  }

  if (!asset.name || asset.name.trim() === '') {
    errors.push({
      row: 0,
      field: 'name',
      message: '设备名称不能为空',
      value: asset.name || '',
    });
  }

  if (asset.price !== undefined && asset.price !== null) {
    if (isNaN(Number(asset.price)) || Number(asset.price) < 0) {
      errors.push({
        row: 0,
        field: 'price',
        message: '价格必须是非负数字',
        value: String(asset.price),
      });
    }
  }

  if (asset.purchaseDate && !isValidDate(asset.purchaseDate)) {
    errors.push({
      row: 0,
      field: 'purchaseDate',
      message: '采购日期格式不正确',
      value: asset.purchaseDate,
    });
  }

  return errors;
};

export const checkDuplicates = (assets: Asset[]): Map<string, Asset[]> => {
  const map = new Map<string, Asset[]>();

  assets.forEach((asset) => {
    const key = asset.assetNumber;
    if (!map.has(key)) {
      map.set(key, []);
    }
    map.get(key)!.push(asset);
  });

  const duplicates = new Map<string, Asset[]>();
  map.forEach((list, key) => {
    if (list.length > 1) {
      duplicates.set(key, list);
    }
  });

  return duplicates;
};

export const findDuplicates = (
  newAssets: Asset[],
  existingAssets: Asset[]
): Asset[] => {
  const existingNumbers = new Set(existingAssets.map((a) => a.assetNumber));
  return newAssets.filter((a) => existingNumbers.has(a.assetNumber));
};

export const isValidDate = (dateStr: string): boolean => {
  if (!dateStr) return true;
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateStr)) return false;
  const date = new Date(dateStr);
  return date instanceof Date && !isNaN(date.getTime());
};

export const isValidAssetNumber = (assetNumber: string): boolean => {
  if (!assetNumber || assetNumber.trim() === '') return false;
  return /^[A-Za-z0-9\-_]+$/.test(assetNumber.trim());
};

export const getFieldErrorMessage = (errors: ImportError[], field: string): string | null => {
  const error = errors.find((e) => e.field === field);
  return error ? error.message : null;
};
