export interface PrintBatch {
  id: string;
  batchNo: string;
  printerName: string;
  totalCount: number;
  successCount: number;
  failCount: number;
  operator: string;
  createdAt: string;
  status: 'pending' | 'printing' | 'completed' | 'cancelled';
  assetIds: string[];
}

export interface PrintJob {
  id: string;
  batchId: string;
  assetId: string;
  copies: number;
  status: 'queued' | 'printing' | 'completed' | 'failed';
  createdAt: string;
  completedAt?: string;
  errorMessage?: string;
}

export interface PrintSettings {
  printerName: string;
  copies: number;
  paperSize: string;
  orientation: 'portrait' | 'landscape';
  autoCut: boolean;
  skipBlank: boolean;
}

export interface GroupedAssets {
  [building: string]: {
    [room: string]: string[];
  };
}

export interface ReprintRequest {
  assetId: string;
  reason: string;
  operator: string;
}

export const BATCH_STATUS_LABELS: Record<PrintBatch['status'], string> = {
  pending: '待打印',
  printing: '打印中',
  completed: '已完成',
  cancelled: '已取消',
};

export const JOB_STATUS_LABELS: Record<PrintJob['status'], string> = {
  queued: '排队中',
  printing: '打印中',
  completed: '已完成',
  failed: '失败',
};

export const DEFAULT_PRINT_SETTINGS: PrintSettings = {
  printerName: '',
  copies: 1,
  paperSize: 'A4',
  orientation: 'portrait',
  autoCut: false,
  skipBlank: true,
};
