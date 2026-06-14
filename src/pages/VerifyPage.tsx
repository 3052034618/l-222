import { useState, useMemo } from 'react';
import {
  CheckCircle2,
  Filter,
  Search,
  Download,
  User,
  Calendar,
  BarChart3,
  FileText,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';
import { PageHeader } from '../components/Layout/PageHeader';
import { Button } from '../components/common/Button';
import { StatsCard } from '../components/common/StatsCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { useAssetStore, usePrintStore } from '../store';
import { exportPrintedAssets, getResponsiblePersons, getPrintStatistics } from '../utils';
import type { Asset } from '../types';

export const VerifyPage = () => {
  const { assets } = useAssetStore();
  const { batches } = usePrintStore();

  const [filterResponsible, setFilterResponsible] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<'all' | Asset['status']>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const responsiblePersons = getResponsiblePersons(assets);
  const stats = getPrintStatistics(assets, batches);

  const filteredAssets = useMemo(() => {
    return assets.filter((asset) => {
      if (filterStatus !== 'all' && asset.status !== filterStatus) return false;
      if (filterResponsible && asset.responsiblePerson !== filterResponsible) return false;
      if (startDate && (asset.printDate || '') < startDate) return false;
      if (endDate && (asset.printDate || '') > endDate + 'T23:59:59') return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          asset.assetNumber.toLowerCase().includes(query) ||
          asset.name.toLowerCase().includes(query) ||
          asset.responsiblePerson.toLowerCase().includes(query) ||
          asset.building.toLowerCase().includes(query) ||
          asset.room.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [assets, filterStatus, filterResponsible, startDate, endDate, searchQuery]);

  const handleExport = () => {
    exportPrintedAssets(
      assets,
      batches,
      startDate || undefined,
      endDate || undefined,
      filterResponsible || undefined
    );
  };

  const handleExportFiltered = () => {
    const exportData = filteredAssets;
    exportPrintedAssets(
      exportData,
      batches,
      startDate || undefined,
      endDate || undefined,
      filterResponsible || undefined
    );
  };

  const formatCurrency = (value: number) => {
    return `¥${value.toLocaleString()}`;
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('zh-CN');
  };

  return (
    <div>
      <PageHeader
        title="结果校验"
        description="导出已打印清单、按负责人筛选、查看打印统计"
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              icon={<Download className="w-4 h-4" />}
              onClick={handleExport}
            >
              导出全部
            </Button>
            <Button
              variant="primary"
              icon={<Download className="w-4 h-4" />}
              onClick={handleExportFiltered}
              disabled={filteredAssets.length === 0}
            >
              导出筛选结果
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-5 gap-4 mb-6">
        <StatsCard
          title="资产总数"
          value={stats.totalAssets}
          icon={<FileText className="w-5 h-5" />}
          description="条记录"
        />
        <StatsCard
          title="已打印"
          value={stats.printedCount}
          icon={<CheckCircle2 className="w-5 h-5" />}
          description={`${stats.printProgress.toFixed(1)}% 完成率`}
          trend="up"
        />
        <StatsCard
          title="待打印"
          value={stats.pendingCount}
          icon={<FileText className="w-5 h-5" />}
          description="条待处理"
          trend="neutral"
        />
        <StatsCard
          title="已跳过"
          value={stats.skippedCount}
          icon={<AlertTriangle className="w-5 h-5" />}
          description="条暂不处理"
          trend="neutral"
        />
        <StatsCard
          title="已打印总值"
          value={formatCurrency(stats.printedValue)}
          icon={<BarChart3 className="w-5 h-5" />}
          description={`占总值 ${((stats.printedValue / (stats.totalValue || 1)) * 100).toFixed(1)}%`}
          trend="up"
        />
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 mb-6">
        <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
          <Filter className="w-5 h-5 text-teal-600" />
          筛选条件
        </h3>
        <div className="grid grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-1">
              <Search className="w-4 h-4" />
              关键词
            </label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="编号、名称、位置..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-1">
              <User className="w-4 h-4" />
              负责人
            </label>
            <select
              value={filterResponsible}
              onChange={(e) => setFilterResponsible(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-sm"
            >
              <option value="">全部负责人</option>
              {responsiblePersons.map((person) => (
                <option key={person} value={person}>
                  {person}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              状态
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as typeof filterStatus)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-sm"
            >
              <option value="all">全部状态</option>
              <option value="printed">已打印</option>
              <option value="pending">待打印</option>
              <option value="skipped">已跳过</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              开始日期
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              结束日期
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-sm"
            />
          </div>
        </div>
        <div className="mt-4 text-sm text-slate-500">
          共筛选出 <span className="font-semibold text-slate-800">{filteredAssets.length}</span> 条记录
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider w-32">
                  资产编号
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider w-40">
                  设备名称
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider w-24">
                  品牌
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider w-32">
                  型号
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider w-28">
                  位置
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider w-24">
                  负责人
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider w-24">
                  价格
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider w-24">
                  状态
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider w-24">
                  重打次数
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider w-28">
                  打印日期
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAssets.map((asset, index) => (
                <tr
                  key={asset.id}
                  className={index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}
                >
                  <td className="px-4 py-3 text-sm">
                    <span className="font-mono text-slate-700">{asset.assetNumber}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700 font-medium">
                    {asset.name}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">{asset.brand}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">{asset.model}</td>
                  <td className="px-4 py-3 text-sm text-slate-600">
                    {asset.building} {asset.room}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">
                    {asset.responsiblePerson}
                  </td>
                  <td className="px-4 py-3 text-sm text-right font-mono text-slate-700">
                    {formatCurrency(asset.price)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <StatusBadge status={asset.status} />
                  </td>
                  <td className="px-4 py-3 text-center">
                    {asset.reprintCount > 0 ? (
                      <span className="inline-flex items-center gap-1 text-amber-600 text-sm">
                        <RefreshCw className="w-3 h-3" />
                        {asset.reprintCount}
                      </span>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center text-sm text-slate-500">
                    {formatDate(asset.printDate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredAssets.length === 0 && (
          <div className="py-16 text-center">
            <CheckCircle2 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">没有符合条件的记录</p>
            <p className="text-sm text-slate-400 mt-1">请调整筛选条件</p>
          </div>
        )}
      </div>

      {filteredAssets.length > 0 && (
        <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
          <span>
            显示 {filteredAssets.length} 条记录
          </span>
          <span>
            筛选结果总值: {formatCurrency(filteredAssets.reduce((sum, a) => sum + a.price, 0))}
          </span>
        </div>
      )}
    </div>
  );
};
