import { create } from 'zustand';
import type { Asset, ImportResult, ImportRecord } from '../types';

interface AssetState {
  assets: Asset[];
  importRecords: ImportRecord[];
  selectedAssetIds: string[];
  skippedAssetIds: string[];
  importResult: ImportResult | null;
  isLoading: boolean;
  error: string | null;
}

interface AssetActions {
  setAssets: (assets: Asset[]) => void;
  addAssets: (assets: Asset[]) => void;
  updateAsset: (id: string, updates: Partial<Asset>) => void;
  deleteAsset: (id: string) => void;
  toggleSelectAsset: (id: string) => void;
  selectAll: () => void;
  deselectAll: () => void;
  setSelectedAssetIds: (ids: string[]) => void;
  toggleSkipAsset: (id: string) => void;
  batchSkip: (ids: string[]) => void;
  batchUnskip: (ids: string[]) => void;
  setImportResult: (result: ImportResult | null) => void;
  markAsPrinted: (ids: string[], batchId: string) => void;
  markForReprint: (id: string) => void;
  clearAll: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  addImportRecord: (record: ImportRecord) => void;
  getDuplicates: () => Asset[];
  getPendingAssets: () => Asset[];
  getPrintedAssets: () => Asset[];
  getAssetsByResponsible: (person: string) => Asset[];
  getGroupedByBuilding: () => Record<string, Record<string, Asset[]>>;
}

export const useAssetStore = create<AssetState & AssetActions>((set, get) => ({
  assets: [],
  importRecords: [],
  selectedAssetIds: [],
  skippedAssetIds: [],
  importResult: null,
  isLoading: false,
  error: null,

  setAssets: (assets) => set({ assets }),
  addAssets: (newAssets) => {
    const existingNumbers = new Set(get().assets.map((a) => a.assetNumber));
    const withDuplicateFlag = newAssets.map((asset) => ({
      ...asset,
      isDuplicate: existingNumbers.has(asset.assetNumber),
    }));
    set((state) => ({ assets: [...state.assets, ...withDuplicateFlag] }));
  },
  updateAsset: (id, updates) =>
    set((state) => ({
      assets: state.assets.map((a) => (a.id === id ? { ...a, ...updates } : a)),
    })),
  deleteAsset: (id) =>
    set((state) => ({
      assets: state.assets.filter((a) => a.id !== id),
      selectedAssetIds: state.selectedAssetIds.filter((x) => x !== id),
      skippedAssetIds: state.skippedAssetIds.filter((x) => x !== id),
    })),
  toggleSelectAsset: (id) =>
    set((state) => ({
      selectedAssetIds: state.selectedAssetIds.includes(id)
        ? state.selectedAssetIds.filter((x) => x !== id)
        : [...state.selectedAssetIds, id],
    })),
  selectAll: () =>
    set((state) => ({
      selectedAssetIds: state.assets
        .filter((a) => a.status !== 'skipped')
        .map((a) => a.id),
    })),
  deselectAll: () => set({ selectedAssetIds: [] }),
  setSelectedAssetIds: (ids) => set({ selectedAssetIds: ids }),
  toggleSkipAsset: (id) =>
    set((state) => {
      const isSkipped = state.skippedAssetIds.includes(id);
      return {
        skippedAssetIds: isSkipped
          ? state.skippedAssetIds.filter((x) => x !== id)
          : [...state.skippedAssetIds, id],
        assets: state.assets.map((a) =>
          a.id === id ? { ...a, status: isSkipped ? 'pending' : 'skipped' } : a
        ),
      };
    }),
  batchSkip: (ids) =>
    set((state) => ({
      skippedAssetIds: [...new Set([...state.skippedAssetIds, ...ids])],
      assets: state.assets.map((a) =>
        ids.includes(a.id) ? { ...a, status: 'skipped' } : a
      ),
    })),
  batchUnskip: (ids) =>
    set((state) => ({
      skippedAssetIds: state.skippedAssetIds.filter((x) => !ids.includes(x)),
      assets: state.assets.map((a) =>
        ids.includes(a.id) ? { ...a, status: 'pending' } : a
      ),
    })),
  setImportResult: (result) => set({ importResult: result }),
  markAsPrinted: (ids, batchId) => {
    const now = new Date().toISOString();
    set((state) => ({
      assets: state.assets.map((a) =>
        ids.includes(a.id)
          ? { ...a, status: 'printed', printBatchId: batchId, printDate: now }
          : a
      ),
    }));
  },
  markForReprint: (id) =>
    set((state) => ({
      assets: state.assets.map((a) =>
        a.id === id
          ? { ...a, status: 'pending', reprintCount: (a.reprintCount || 0) + 1 }
          : a
      ),
    })),
  clearAll: () =>
    set({
      assets: [],
      selectedAssetIds: [],
      skippedAssetIds: [],
      importResult: null,
    }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  addImportRecord: (record) =>
    set((state) => ({ importRecords: [record, ...state.importRecords] })),

  getDuplicates: () => get().assets.filter((a) => a.isDuplicate),
  getPendingAssets: () => get().assets.filter((a) => a.status === 'pending'),
  getPrintedAssets: () => get().assets.filter((a) => a.status === 'printed'),
  getAssetsByResponsible: (person) =>
    get().assets.filter((a) => a.responsiblePerson === person),
  getGroupedByBuilding: () => {
    const grouped: Record<string, Record<string, Asset[]>> = {};
    get()
      .assets.filter((a) => a.status !== 'skipped')
      .forEach((asset) => {
        const building = asset.building || '未分配';
        const room = asset.room || '未分配';
        if (!grouped[building]) grouped[building] = {};
        if (!grouped[building][room]) grouped[building][room] = [];
        grouped[building][room].push(asset);
      });
    return grouped;
  },
}));
