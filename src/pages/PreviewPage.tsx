import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Grid3X3,
  ChevronDown,
  ChevronRight,
  Printer,
  SkipForward,
  CheckSquare,
  Square,
  Filter,
  Search,
  Building,
} from 'lucide-react';
import { PageHeader } from '../components/Layout/PageHeader';
import { Button } from '../components/common/Button';
import { LabelPreviewCard } from '../components/LabelPreview/LabelPreviewCard';
import { LabelModal } from '../components/LabelPreview/LabelModal';
import { useAssetStore, useTemplateStore, usePrintStore } from '../store';
import { usePrintService } from '../hooks';
import type { Asset } from '../types';
import { cn } from '@/lib/utils';

export const PreviewPage = () => {
  const navigate = useNavigate();
  const { assets, selectedAssetIds, skippedAssetIds, getGroupedByBuilding, toggleSelectAsset, selectAll, deselectAll, toggleSkipAsset, batchSkip, batchUnskip, setSelectedAssetIds } =
    useAssetStore();
  const { getActiveTemplate } = useTemplateStore();
  const { settings } = usePrintStore();
  const { printLabels, isPrinting, printProgress } = usePrintService();

  const [expandedBuildings, setExpandedBuildings] = useState<Set<string>>(new Set());
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'printed' | 'skipped'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const template = getActiveTemplate();
  const grouped = getGroupedByBuilding();

  const toggleBuilding = (building: string) => {
    setExpandedBuildings((prev) => {
      const next = new Set(prev);
      if (next.has(building)) {
        next.delete(building);
      } else {
        next.add(building);
      }
      return next;
    });
  };

  const filteredAssets = useMemo(() => {
    return assets.filter((asset) => {
      if (filterStatus !== 'all' && asset.status !== filterStatus) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return (
          asset.assetNumber.toLowerCase().includes(query) ||
          asset.name.toLowerCase().includes(query) ||
          asset.responsiblePerson.toLowerCase().includes(query)
        );
      }
      return true;
    });
  }, [assets, filterStatus, searchQuery]);

  const pendingCount = filteredAssets.filter((a) => a.status === 'pending').length;
  const selectedCount = selectedAssetIds.filter((id) =>
    filteredAssets.some((a) => a.id === id)
  ).length;

  const handlePrintSelected = async () => {
    const selectedAssets = assets.filter((a) => selectedAssetIds.includes(a.id) && a.status !== 'skipped');
    if (selectedAssets.length === 0) {
      alert('请选择要打印的资产');
      return;
    }
    const success = await printLabels(selectedAssets, template, settings.printerName);
    if (success) {
      alert(`成功发送 ${selectedAssets.length} 个标签到打印队列`);
      navigate('/print');
    }
  };

  const handlePrintAll = async () => {
    const toPrint = filteredAssets.filter((a) => a.status !== 'skipped');
    if (toPrint.length === 0) {
      alert('没有可打印的资产');
      return;
    }
    if (confirm(`确定要打印 ${toPrint.length} 个标签吗？`)) {
      const success = await printLabels(toPrint, template, settings.printerName);
      if (success) {
        navigate('/print');
      }
    }
  };

  const handleSkipSelected = () => {
    if (selectedAssetIds.length === 0) return;
    batchSkip(selectedAssetIds);
    setSelectedAssetIds([]);
  };

  const handleUnskipSelected = () => {
    const skippedSelected = selectedAssetIds.filter((id) =>
      skippedAssetIds.includes(id)
    );
    if (skippedSelected.length === 0) return;
    batchUnskip(skippedSelected);
  };

  return (
    <div>
      <PageHeader
        title="批量预览"
        description="按楼栋房间分组预览，批量生成标签，跳过暂不入库设备"
        action={
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-500">
              已选择 {selectedCount} / {pendingCount} 项待打印
            </span>
            <Button
              variant="secondary"
              icon={<SkipForward className="w-4 h-4" />}
              onClick={handleSkipSelected}
              disabled={selectedCount === 0}
            >
              批量跳过
            </Button>
            <Button
              variant="secondary"
              icon={<CheckSquare className="w-4 h-4" />}
              onClick={handleUnskipSelected}
              disabled={selectedCount === 0}
            >
              取消跳过
            </Button>
            <Button
              variant="primary"
              icon={<Printer className="w-4 h-4" />}
              onClick={handlePrintSelected}
              loading={isPrinting}
              disabled={selectedCount === 0}
            >
              打印选中
            </Button>
            <Button
              variant="primary"
              icon={<Printer className="w-4 h-4" />}
              onClick={handlePrintAll}
              loading={isPrinting}
            >
              全部打印
            </Button>
          </div>
        }
      />

      {isPrinting && (
        <div className="mb-6 bg-teal-50 border border-teal-200 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-teal-800 font-medium">正在生成打印数据...</span>
            <span className="text-teal-600">{printProgress}%</span>
          </div>
          <div className="w-full bg-teal-100 rounded-full h-2">
            <div
              className="bg-teal-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${printProgress}%` }}
            />
          </div>
        </div>
      )}

      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="col-span-1">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="搜索资产编号、名称、负责人..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
            />
          </div>
        </div>
        <div className="col-span-1">
          <div className="relative">
            <Filter className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as typeof filterStatus)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 appearance-none bg-white"
            >
              <option value="all">全部状态</option>
              <option value="pending">待打印</option>
              <option value="printed">已打印</option>
              <option value="skipped">已跳过</option>
            </select>
          </div>
        </div>
        <div className="col-span-2 flex items-center justify-end gap-2">
          <Button size="sm" variant="secondary" icon={<CheckSquare className="w-4 h-4" />} onClick={selectAll}>
            全选当前筛选
          </Button>
          <Button size="sm" variant="secondary" icon={<Square className="w-4 h-4" />} onClick={deselectAll}>
            取消全选
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        {Object.entries(grouped).map(([building, rooms]) => {
          const buildingAssets = Object.values(rooms).flat();
          const filteredBuildingAssets = buildingAssets.filter((a) =>
            filteredAssets.some((fa) => fa.id === a.id)
          );
          if (filteredBuildingAssets.length === 0) return null;

          const isExpanded = expandedBuildings.has(building);
          const pendingInBuilding = filteredBuildingAssets.filter(
            (a) => a.status === 'pending'
          ).length;

          return (
            <div key={building} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <button
                onClick={() => toggleBuilding(building)}
                className="w-full px-5 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Building className="w-5 h-5 text-teal-600" />
                  <span className="font-semibold text-slate-800">{building}</span>
                  <span className="text-sm text-slate-500">
                    {Object.keys(rooms).length} 个房间 · {filteredBuildingAssets.length} 台设备 · {pendingInBuilding} 待打印
                  </span>
                </div>
                {isExpanded ? (
                  <ChevronDown className="w-5 h-5 text-slate-400" />
                ) : (
                  <ChevronRight className="w-5 h-5 text-slate-400" />
                )}
              </button>

              {isExpanded && (
                <div className="px-5 pb-5 space-y-6">
                  {Object.entries(rooms).map(([room, roomAssets]) => {
                    const filteredRoomAssets = roomAssets.filter((a) =>
                      filteredAssets.some((fa) => fa.id === a.id)
                    );
                    if (filteredRoomAssets.length === 0) return null;

                    return (
                      <div key={room} className="space-y-3">
                        <h4 className="text-sm font-medium text-slate-600 flex items-center gap-2">
                          <span className="w-1.5 h-1.5 bg-teal-500 rounded-full" />
                          {room}
                          <span className="text-xs text-slate-400 font-normal">
                            ({filteredRoomAssets.length}台)
                          </span>
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                          {filteredRoomAssets.map((asset) => (
                            <LabelPreviewCard
                              key={asset.id}
                              asset={asset}
                              template={template}
                              selected={selectedAssetIds.includes(asset.id)}
                              onSelect={() => toggleSelectAsset(asset.id)}
                              onSkip={() => toggleSkipAsset(asset.id)}
                              onPreview={() => {
                                setSelectedAsset(asset);
                                setShowModal(true);
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filteredAssets.length === 0 && (
        <div className="text-center py-16 bg-white rounded-xl border border-slate-200">
          <Grid3X3 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">没有符合条件的资产</p>
          <p className="text-sm text-slate-400 mt-1">请先导入资产数据或调整筛选条件</p>
        </div>
      )}

      <LabelModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        asset={selectedAsset}
        template={template}
      />
    </div>
  );
};
