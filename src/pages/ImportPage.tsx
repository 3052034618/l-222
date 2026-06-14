import { useEffect, useRef } from 'react';
import {
  Upload,
  Download,
  Trash2,
  FileSpreadsheet,
  Database,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import { PageHeader } from '../components/Layout/PageHeader';
import { Button } from '../components/common/Button';
import { StatsCard } from '../components/common/StatsCard';
import { AssetTable } from '../components/AssetTable/AssetTable';
import { ImportResultPanel } from '../components/AssetTable/ImportResultPanel';
import { useExcelImport } from '../hooks';
import { useAssetStore, useTemplateStore } from '../store';
import { downloadTemplate } from '../utils';
import { MOCK_ASSETS, MOCK_SCHOOL_NAME } from '../mock/sampleData';
import { cn } from '@/lib/utils';

export const ImportPage = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const {
    isDragging,
    isLoading,
    error,
    lastResult,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleFileSelect,
    clearResult,
  } = useExcelImport();

  const {
    assets,
    selectedAssetIds,
    importResult,
    setAssets,
    updateAsset,
    deleteAsset,
    selectAll,
    deselectAll,
    clearAll,
    setSelectedAssetIds,
  } = useAssetStore();

  const { updateActiveTemplate } = useTemplateStore();

  useEffect(() => {
    if (assets.length === 0) {
      setAssets(MOCK_ASSETS);
      updateActiveTemplate({ schoolName: MOCK_SCHOOL_NAME });
    }
  }, []);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleDownloadTemplate = () => {
    downloadTemplate();
  };

  const handleClearAll = () => {
    if (confirm('确定要清空所有资产数据吗？此操作不可撤销。')) {
      clearAll();
      clearResult();
    }
  };

  const pendingCount = assets.filter((a) => a.status === 'pending').length;
  const printedCount = assets.filter((a) => a.status === 'printed').length;
  const skippedCount = assets.filter((a) => a.status === 'skipped').length;
  const duplicateCount = assets.filter((a) => a.isDuplicate).length;
  const totalValue = assets.reduce((sum, a) => sum + (a.price || 0), 0);

  return (
    <div>
      <PageHeader
        title="导入清单"
        description="导入采购明细，检查资产编号重复，管理资产清单"
        action={
          <div className="flex items-center gap-3">
            {selectedAssetIds.length > 0 && (
              <span className="text-sm text-slate-500">
                已选择 {selectedAssetIds.length} 项
              </span>
            )}
            <Button
              variant="secondary"
              icon={<Download className="w-4 h-4" />}
              onClick={handleDownloadTemplate}
            >
              下载模板
            </Button>
            <Button
              variant="danger"
              icon={<Trash2 className="w-4 h-4" />}
              onClick={handleClearAll}
              disabled={assets.length === 0}
            >
              清空数据
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-5 gap-4 mb-6">
        <StatsCard
          title="资产总数"
          value={assets.length}
          icon={<Database className="w-5 h-5" />}
          description="条资产记录"
        />
        <StatsCard
          title="待打印"
          value={pendingCount}
          icon={<FileSpreadsheet className="w-5 h-5" />}
          description="条待处理"
          trend="neutral"
        />
        <StatsCard
          title="已打印"
          value={printedCount}
          icon={<FileSpreadsheet className="w-5 h-5" />}
          description="条已完成"
          trend="up"
        />
        <StatsCard
          title="已跳过"
          value={skippedCount}
          icon={<AlertTriangle className="w-5 h-5" />}
          description="条暂不处理"
          trend="neutral"
        />
        <StatsCard
          title="资产总值"
          value={`¥${(totalValue / 10000).toFixed(1)}万`}
          icon={<Database className="w-5 h-5" />}
          description="采购总金额"
          className="col-span-1"
        />
      </div>

      {duplicateCount > 0 && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <p className="text-amber-800">
            检测到 <span className="font-bold">{duplicateCount}</span> 个重复资产编号，请检查并处理后再继续。
          </p>
        </div>
      )}

      {(importResult || lastResult) && (
        <ImportResultPanel result={importResult || lastResult} />
      )}

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      <div
        className={cn(
          'mb-6 border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-200',
          isDragging
            ? 'border-teal-500 bg-teal-50'
            : 'border-slate-300 bg-white hover:border-teal-400 hover:bg-slate-50'
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleFileSelect}
          className="hidden"
        />
        {isLoading ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-12 h-12 text-teal-600 animate-spin" />
            <p className="text-lg font-medium text-slate-700">正在解析文件...</p>
            <p className="text-sm text-slate-500">请稍候，正在处理数据</p>
          </div>
        ) : (
          <>
            <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Upload className="w-8 h-8 text-teal-600" />
            </div>
            <p className="text-lg font-medium text-slate-700 mb-2">
              拖拽Excel文件到此处，或
              <button
                onClick={handleUploadClick}
                className="text-teal-600 hover:text-teal-700 font-semibold mx-1"
              >
                点击选择文件
              </button>
            </p>
            <p className="text-sm text-slate-500">
              支持 .xlsx, .xls, .csv 格式，文件大小不超过 10MB
            </p>
          </>
        )}
      </div>

      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-800">资产清单</h3>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={selectAll}>
            全选
          </Button>
          <Button size="sm" variant="secondary" onClick={deselectAll}>
            取消全选
          </Button>
        </div>
      </div>

      <AssetTable
        assets={assets}
        onUpdate={updateAsset}
        onDelete={deleteAsset}
        selectedIds={selectedAssetIds}
        onSelectChange={setSelectedAssetIds}
      />
    </div>
  );
};
