import { useState, useCallback } from 'react';
import type { Asset, LabelTemplate, PrintSettings } from '../types';
import { generatePrintHTML, openPrintWindow, triggerPrint } from '../utils';
import { useAssetStore, usePrintStore } from '../store';

export const usePrintService = () => {
  const [isPrinting, setIsPrinting] = useState(false);
  const [printProgress, setPrintProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const { markAsPrinted, markForReprint } = useAssetStore();
  const { createBatch, startPrinting, completeBatch, cancelBatch, settings } =
    usePrintStore();

  const printLabels = useCallback(
    async (
      assets: Asset[],
      template: LabelTemplate,
      printerName: string = settings.printerName,
      operator: string = '系统管理员'
    ): Promise<boolean> => {
      if (assets.length === 0) {
        setError('没有可打印的资产');
        return false;
      }

      setIsPrinting(true);
      setError(null);
      setPrintProgress(0);

      try {
        const batch = createBatch(
          assets.map((a) => a.id),
          printerName,
          operator
        );

        startPrinting(batch.id);

        const validAssets = assets.filter((a) => a.status !== 'skipped');

        const html = generatePrintHTML(validAssets, template, {
          ...settings,
          printerName,
        });

        setPrintProgress(30);

        const printWindow = openPrintWindow(html);
        if (!printWindow) {
          throw new Error('无法打开打印窗口，请检查浏览器弹窗设置');
        }

        setPrintProgress(60);

        await triggerPrint(printWindow);

        setPrintProgress(90);

        const successCount = validAssets.length;
        completeBatch(batch.id, successCount, 0);
        markAsPrinted(
          validAssets.map((a) => a.id),
          batch.id
        );

        setPrintProgress(100);

        setTimeout(() => {
          setIsPrinting(false);
          setPrintProgress(0);
        }, 500);

        return true;
      } catch (err) {
        const message = err instanceof Error ? err.message : '打印失败';
        setError(message);
        setIsPrinting(false);
        setPrintProgress(0);
        return false;
      }
    },
    [createBatch, startPrinting, completeBatch, settings, markAsPrinted]
  );

  const reprintLabel = useCallback(
    async (
      asset: Asset,
      template: LabelTemplate,
      printerName: string = settings.printerName
    ): Promise<boolean> => {
      setIsPrinting(true);
      setError(null);

      try {
        markForReprint(asset.id);

        const html = generatePrintHTML([asset], template, {
          ...settings,
          printerName,
        });

        const printWindow = openPrintWindow(html);
        if (!printWindow) {
          throw new Error('无法打开打印窗口');
        }

        await triggerPrint(printWindow);

        const batch = createBatch([asset.id], printerName, '系统管理员');
        startPrinting(batch.id);
        completeBatch(batch.id, 1, 0);
        markAsPrinted([asset.id], batch.id);

        setIsPrinting(false);
        return true;
      } catch (err) {
        const message = err instanceof Error ? err.message : '重打失败';
        setError(message);
        setIsPrinting(false);
        return false;
      }
    },
    [settings, markForReprint, createBatch, startPrinting, completeBatch, markAsPrinted]
  );

  const cancelPrinting = useCallback(
    (batchId: string) => {
      cancelBatch(batchId);
      setIsPrinting(false);
      setPrintProgress(0);
    },
    [cancelBatch]
  );

  const updatePrintSettings = useCallback(
    (newSettings: Partial<PrintSettings>) => {
      usePrintStore.getState().setSettings(newSettings);
    },
    []
  );

  return {
    isPrinting,
    printProgress,
    error,
    printLabels,
    reprintLabel,
    cancelPrinting,
    updatePrintSettings,
  };
};
