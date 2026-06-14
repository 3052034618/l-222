import { useState, useEffect } from 'react';
import {
  Printer,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Download,
  Eye,
  Settings,
  AlertCircle,
} from 'lucide-react';
import { PageHeader } from '../components/Layout/PageHeader';
import { Button } from '../components/common/Button';
import { StatsCard } from '../components/common/StatsCard';
import { usePrintStore, useAssetStore, useTemplateStore } from '../store';
import { usePrintService } from '../hooks';
import { exportPrintBatch } from '../utils';
import { MOCK_BATCHES } from '../mock/sampleData';
import type { PrintBatch } from '../types';
import { BATCH_STATUS_LABELS } from '../types';
import { cn } from '@/lib/utils';

export const PrintPage = () => {
  const { batches, settings, setSettings, setActiveBatch, activeBatchId } = usePrintStore();
  const { assets } = useAssetStore();
  const { getActiveTemplate } = useTemplateStore();
  const { reprintLabel, isPrinting } = usePrintService();

  const [filterStatus, setFilterStatus] = useState<'all' | PrintBatch['status']>('all');
  const [selectedBatch, setSelectedBatch] = useState<PrintBatch | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    if (batches.length === 0) {
      MOCK_BATCHES.forEach((batch) => {
        usePrintStore.setState((state) => ({
          batches: [batch, ...state.batches],
        }));
      });
    }
  }, []);

  const filteredBatches = batches.filter(
    (b) => filterStatus === 'all' || b.status === filterStatus
  );

  const template = getActiveTemplate();

  const pendingCount = batches.filter((b) => b.status === 'pending').length;
  const printingCount = batches.filter((b) => b.status === 'printing').length;
  const completedCount = batches.filter((b) => b.status === 'completed').length;
  const totalPrinted = batches.reduce((sum, b) => sum + b.successCount, 0);

  const handleReprintAsset = async (assetId: string) => {
    const asset = assets.find((a) => a.id === assetId);
    if (!asset) return;
    if (confirm(`确定要重新打印 "${asset.name}" 的标签吗？`)) {
      await reprintLabel(asset, template, settings.printerName);
    }
  };

  const handleExportBatch = (batchId: string) => {
    exportPrintBatch(batchId, assets, batches);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: PrintBatch['status']) => {
    const colors = {
      pending: 'bg-amber-100 text-amber-700 border-amber-200',
      printing: 'bg-blue-100 text-blue-700 border-blue-200',
      completed: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
    };
    return colors[status];
  };

  const getStatusIcon = (status: PrintBatch['status']) => {
    const icons = {
      pending: Clock,
      printing: Printer,
      completed: CheckCircle2,
      cancelled: XCircle,
    };
    const Icon = icons[status];
    return <Icon className="w-4 h-4" />;
  };

  return (
    <div>
      <PageHeader
        title="打印队列"
        description="管理打印任务、记录打印批次、重新打印损坏标签"
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              icon={<Settings className="w-4 h-4" />}
              onClick={() => setShowSettings(true)}
            >
              打印设置
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatsCard
          title="待打印批次"
          value={pendingCount}
          icon={<Clock className="w-5 h-5" />}
          description="个批次等待中"
          trend="neutral"
        />
        <StatsCard
          title="打印中"
          value={printingCount}
          icon={<Printer className="w-5 h-5" />}
          description="个批次进行中"
          trend="neutral"
        />
        <StatsCard
          title="已完成批次"
          value={completedCount}
          icon={<CheckCircle2 className="w-5 h-5" />}
          description="个批次已完成"
          trend="up"
        />
        <StatsCard
          title="总打印量"
          value={totalPrinted}
          icon={<Printer className="w-5 h-5" />}
          description="张标签已打印"
          trend="up"
        />
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {(['all', 'pending', 'printing', 'completed', 'cancelled'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={cn(
                'px-4 py-2 text-sm font-medium rounded-lg transition-all',
                filterStatus === status
                  ? 'bg-teal-600 text-white'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              )}
            >
              {status === 'all' ? '全部' : BATCH_STATUS_LABELS[status]}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filteredBatches.map((batch) => {
          const batchAssets = assets.filter((a) => batch.assetIds.includes(a.id));
          const isExpanded = activeBatchId === batch.id;

          return (
            <div
              key={batch.id}
              className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden"
            >
              <div
                className="px-5 py-4 flex items-center justify-between hover:bg-slate-50 cursor-pointer transition-colors"
                onClick={() => setActiveBatch(isExpanded ? null : batch.id)}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={cn(
                      'w-10 h-10 rounded-lg flex items-center justify-center',
                      getStatusColor(batch.status)
                    )}
                  >
                    {getStatusIcon(batch.status)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-800">
                        {batch.batchNo}
                      </span>
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border',
                          getStatusColor(batch.status)
                        )}
                      >
                        {getStatusIcon(batch.status)}
                        {BATCH_STATUS_LABELS[batch.status]}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 mt-0.5">
                      {formatDate(batch.createdAt)} · {batch.printerName} · {batch.operator}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="font-semibold text-slate-800">{batch.totalCount} 张</p>
                    <p className="text-xs text-slate-500">
                      成功 {batch.successCount} · 失败 {batch.failCount}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      icon={<Download className="w-4 h-4" />}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleExportBatch(batch.id);
                      }}
                    >
                      导出
                    </Button>
                  </div>
                </div>
              </div>

              {isExpanded && (
                <div className="border-t border-slate-200 px-5 py-4 bg-slate-50">
                  <h4 className="text-sm font-medium text-slate-700 mb-3">批次详情</h4>
                  <div className="grid grid-cols-6 gap-3">
                    {batchAssets.map((asset) => (
                      <div
                        key={asset.id}
                        className="bg-white rounded-lg border border-slate-200 p-3 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <span className="font-mono text-xs text-slate-500">
                            {asset.assetNumber}
                          </span>
                          {asset.reprintCount > 0 && (
                            <span className="text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded">
                              重打{asset.reprintCount}次
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-medium text-slate-800 truncate mb-1">
                          {asset.name}
                        </p>
                        <p className="text-xs text-slate-500 mb-2">
                          {asset.building} {asset.room}
                        </p>
                        <Button
                          size="sm"
                          variant="secondary"
                          className="w-full"
                          icon={<RefreshCw className="w-3 h-3" />}
                          loading={isPrinting}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReprintAsset(asset.id);
                          }}
                        >
                          重新打印
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filteredBatches.length === 0 && (
        <div className="text-center py-16 bg-white rounded-xl border border-slate-200">
          <Printer className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">暂无打印批次</p>
          <p className="text-sm text-slate-400 mt-1">请在批量预览页面开始打印</p>
        </div>
      )}

      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Settings className="w-5 h-5 text-teal-600" />
              打印设置
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  打印机名称
                </label>
                <input
                  type="text"
                  value={settings.printerName}
                  onChange={(e) => setSettings({ printerName: e.target.value })}
                  placeholder="例如：Brother QL-820NWB"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    纸张尺寸
                  </label>
                  <select
                    value={settings.paperSize}
                    onChange={(e) => setSettings({ paperSize: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  >
                    <option value="A4">A4</option>
                    <option value="A5">A5</option>
                    <option value="Letter">Letter</option>
                    <option value="Legal">Legal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    打印份数
                  </label>
                  <input
                    type="number"
                    value={settings.copies}
                    onChange={(e) => setSettings({ copies: parseInt(e.target.value) || 1 })}
                    min="1"
                    max="10"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.autoCut}
                    onChange={(e) => setSettings({ autoCut: e.target.checked })}
                    className="w-4 h-4 text-teal-600 rounded focus:ring-teal-500"
                  />
                  <span className="text-sm text-slate-700">自动切纸</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.skipBlank}
                    onChange={(e) => setSettings({ skipBlank: e.target.checked })}
                    className="w-4 h-4 text-teal-600 rounded focus:ring-teal-500"
                  />
                  <span className="text-sm text-slate-700">跳过空白页</span>
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <Button variant="secondary" onClick={() => setShowSettings(false)}>
                取消
              </Button>
              <Button variant="primary" onClick={() => setShowSettings(false)}>
                保存设置
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
