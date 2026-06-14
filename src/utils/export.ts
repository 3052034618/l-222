import type { Asset, PrintBatch } from '../types';
import { exportToExcel } from './excel';

export const exportPrintedAssets = (
  assets: Asset[],
  batches: PrintBatch[],
  startDate?: string,
  endDate?: string,
  responsiblePerson?: string
): void => {
  let filtered = assets.filter((a) => a.status === 'printed');

  if (startDate) {
    filtered = filtered.filter((a) => (a.printDate || '') >= startDate);
  }
  if (endDate) {
    filtered = filtered.filter((a) => (a.printDate || '') <= endDate);
  }
  if (responsiblePerson) {
    filtered = filtered.filter((a) => a.responsiblePerson === responsiblePerson);
  }

  const exportData = filtered.map((asset) => {
    const batch = batches.find((b) => b.id === asset.printBatchId);
    return {
      ...asset,
      batchNo: batch?.batchNo || '',
      printerName: batch?.printerName || '',
      operator: batch?.operator || '',
    };
  });

  const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  exportToExcel(exportData, `已打印资产清单_${timestamp}.xlsx`);
};

export const exportPrintBatch = (
  batchId: string,
  assets: Asset[],
  batches: PrintBatch[]
): void => {
  const batch = batches.find((b) => b.id === batchId);
  if (!batch) return;

  const batchAssets = assets.filter((a) => batch.assetIds.includes(a.id));
  const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  exportToExcel(batchAssets, `打印批次_${batch.batchNo}_${timestamp}.xlsx`);
};

export const getResponsiblePersons = (assets: Asset[]): string[] => {
  const persons = new Set(assets.map((a) => a.responsiblePerson).filter(Boolean));
  return Array.from(persons).sort();
};

export const getPrintStatistics = (
  assets: Asset[],
  batches: PrintBatch[]
) => {
  const totalAssets = assets.length;
  const printedCount = assets.filter((a) => a.status === 'printed').length;
  const pendingCount = assets.filter((a) => a.status === 'pending').length;
  const skippedCount = assets.filter((a) => a.status === 'skipped').length;
  const reprintCount = assets.filter((a) => a.reprintCount > 0).length;
  const totalValue = assets.reduce((sum, a) => sum + (a.price || 0), 0);
  const printedValue = assets
    .filter((a) => a.status === 'printed')
    .reduce((sum, a) => sum + (a.price || 0), 0);

  const completedBatches = batches.filter((b) => b.status === 'completed').length;
  const totalLabelsPrinted = batches.reduce(
    (sum, b) => sum + (b.successCount || 0),
    0
  );

  return {
    totalAssets,
    printedCount,
    pendingCount,
    skippedCount,
    reprintCount,
    totalValue,
    printedValue,
    completedBatches,
    totalLabelsPrinted,
    printProgress: totalAssets > 0 ? (printedCount / totalAssets) * 100 : 0,
  };
};
