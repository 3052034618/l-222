import { useState, useCallback } from 'react';
import type { ImportResult, ImportRecord } from '../types';
import { parseExcelFile } from '../utils';
import { useAssetStore } from '../store';

export const useExcelImport = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<ImportResult | null>(null);

  const { addAssets, setImportResult, addImportRecord } = useAssetStore();

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = e.dataTransfer.files;
      if (files.length === 0) return;

      const file = files[0];
      await importFile(file);
    },
    []
  );

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files || files.length === 0) return;

      const file = files[0];
      await importFile(file);
      e.target.value = '';
    },
    []
  );

  const importFile = async (file: File) => {
    setIsLoading(true);
    setError(null);

    try {
      const isValidFile =
        file.name.endsWith('.xlsx') ||
        file.name.endsWith('.xls') ||
        file.name.endsWith('.csv');

      if (!isValidFile) {
        throw new Error('请选择Excel文件（.xlsx, .xls, .csv）');
      }

      const result = await parseExcelFile(file);
      setLastResult(result);
      setImportResult(result);

      if (result.assets.length > 0) {
        addAssets(result.assets);
      }

      const record: ImportRecord = {
        id: `import_${Date.now()}`,
        fileName: file.name,
        totalCount: result.totalCount,
        validCount: result.validCount,
        duplicateCount: result.duplicateCount,
        errorCount: result.errorCount,
        importedAt: new Date().toISOString(),
        importedBy: '系统管理员',
      };
      addImportRecord(record);

      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : '导入失败';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const clearResult = useCallback(() => {
    setLastResult(null);
    setError(null);
    setImportResult(null);
  }, [setImportResult]);

  return {
    isDragging,
    isLoading,
    error,
    lastResult,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleFileSelect,
    importFile,
    clearResult,
  };
};
