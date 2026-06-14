import { create } from 'zustand';
import type { PrintBatch, PrintJob, PrintSettings } from '../types';
import { DEFAULT_PRINT_SETTINGS } from '../types';
import { MOCK_BATCHES } from '../mock/sampleData';

interface PrintState {
  batches: PrintBatch[];
  jobs: PrintJob[];
  settings: PrintSettings;
  activeBatchId: string | null;
  isPrinting: boolean;
}

interface PrintActions {
  setSettings: (settings: Partial<PrintSettings>) => void;
  createBatch: (assetIds: string[], printerName: string, operator: string) => PrintBatch;
  startPrinting: (batchId: string) => void;
  completeBatch: (batchId: string, successCount: number, failCount: number) => void;
  cancelBatch: (batchId: string) => void;
  addJob: (job: PrintJob) => void;
  updateJobStatus: (jobId: string, status: PrintJob['status'], errorMessage?: string) => void;
  setActiveBatch: (batchId: string | null) => void;
  setIsPrinting: (printing: boolean) => void;
  getBatchById: (id: string) => PrintBatch | undefined;
  getJobsByBatch: (batchId: string) => PrintJob[];
  getBatchesByDateRange: (startDate: string, endDate: string) => PrintBatch[];
  clearOldBatches: () => void;
}

const BATCHES_KEY = 'print_batches';
const SETTINGS_KEY = 'print_settings';

const loadBatches = (): PrintBatch[] => {
  try {
    const stored = localStorage.getItem(BATCHES_KEY);
    if (stored) return JSON.parse(stored);
  } catch {
    // ignore
  }
  return MOCK_BATCHES.length > 0 ? MOCK_BATCHES : [];
};

const loadSettings = (): PrintSettings => {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    if (stored) return JSON.parse(stored);
  } catch {
    // ignore
  }
  return { ...DEFAULT_PRINT_SETTINGS };
};

const saveBatches = (batches: PrintBatch[]) => {
  try {
    localStorage.setItem(BATCHES_KEY, JSON.stringify(batches));
  } catch {
    // ignore
  }
};

const saveSettings = (settings: PrintSettings) => {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
};

const generateBatchNo = (): string => {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `P${dateStr}${random}`;
};

export const usePrintStore = create<PrintState & PrintActions>((set, get) => ({
  batches: loadBatches(),
  jobs: [],
  settings: loadSettings(),
  activeBatchId: null,
  isPrinting: false,

  setSettings: (settings) =>
    set((state) => {
      const updated = { ...state.settings, ...settings };
      saveSettings(updated);
      return { settings: updated };
    }),
  createBatch: (assetIds, printerName, operator) => {
    const batch: PrintBatch = {
      id: `batch_${Date.now()}`,
      batchNo: generateBatchNo(),
      printerName,
      totalCount: assetIds.length,
      successCount: 0,
      failCount: 0,
      operator,
      createdAt: new Date().toISOString(),
      status: 'pending',
      assetIds,
    };
    set((state) => {
      const updated = [batch, ...state.batches];
      saveBatches(updated);
      return { batches: updated };
    });
    return batch;
  },
  startPrinting: (batchId) =>
    set((state) => {
      const updated = state.batches.map((b) =>
        b.id === batchId ? { ...b, status: 'printing' as const } : b
      );
      saveBatches(updated);
      return { batches: updated, isPrinting: true, activeBatchId: batchId };
    }),
  completeBatch: (batchId, successCount, failCount) =>
    set((state) => {
      const updated = state.batches.map((b) =>
        b.id === batchId
          ? { ...b, status: 'completed' as const, successCount, failCount }
          : b
      );
      saveBatches(updated);
      return { batches: updated, isPrinting: false, activeBatchId: null };
    }),
  cancelBatch: (batchId) =>
    set((state) => {
      const updated = state.batches.map((b) =>
        b.id === batchId ? { ...b, status: 'cancelled' as const } : b
      );
      saveBatches(updated);
      return { batches: updated, isPrinting: false, activeBatchId: null };
    }),
  addJob: (job) =>
    set((state) => ({ jobs: [...state.jobs, job] })),
  updateJobStatus: (jobId, status, errorMessage) =>
    set((state) => ({
      jobs: state.jobs.map((j) =>
        j.id === jobId
          ? {
              ...j,
              status,
              errorMessage: errorMessage || j.errorMessage,
              completedAt: status === 'completed' || status === 'failed'
                ? new Date().toISOString()
                : j.completedAt,
            }
          : j
      ),
    })),
  setActiveBatch: (batchId) => set({ activeBatchId: batchId }),
  setIsPrinting: (printing) => set({ isPrinting: printing }),
  getBatchById: (id) => get().batches.find((b) => b.id === id),
  getJobsByBatch: (batchId) => get().jobs.filter((j) => j.batchId === batchId),
  getBatchesByDateRange: (startDate, endDate) =>
    get().batches.filter(
      (b) => b.createdAt >= startDate && b.createdAt <= endDate
    ),
  clearOldBatches: () =>
    set({ batches: [], jobs: [] }),
}));
