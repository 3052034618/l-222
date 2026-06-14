import type { Asset } from '../types';

export const generateQRContent = (template: string, asset: Asset): string => {
  let content = template;

  content = content.replace(/\{assetNumber\}/g, asset.assetNumber);
  content = content.replace(/\{name\}/g, asset.name);
  content = content.replace(/\{brand\}/g, asset.brand);
  content = content.replace(/\{model\}/g, asset.model);
  content = content.replace(/\{category\}/g, asset.category);
  content = content.replace(/\{specification\}/g, asset.specification);
  content = content.replace(/\{building\}/g, asset.building);
  content = content.replace(/\{room\}/g, asset.room);
  content = content.replace(/\{responsiblePerson\}/g, asset.responsiblePerson);
  content = content.replace(/\{purchaseDate\}/g, asset.purchaseDate);
  content = content.replace(/\{price\}/g, String(asset.price));
  content = content.replace(/\{notes\}/g, asset.notes);

  return content;
};

export const getQRCodeSize = (labelWidth: number, scale: number = 0.35): number => {
  const qrSize = Math.min(labelWidth * scale, 80);
  return Math.max(qrSize, 20);
};

export const validateQRContent = (content: string): boolean => {
  if (!content || content.trim() === '') return false;
  const maxLength = 200;
  return content.length <= maxLength;
};
