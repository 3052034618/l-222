## 1. 架构设计

```mermaid
graph TD
    A["浏览器/WebView"] --> B["React 前端应用"]
    B --> C["状态管理层 (Zustand)"]
    C --> D["业务逻辑层"]
    D --> E["数据处理层"]
    E --> F["本地存储 (LocalStorage)"]
    E --> G["文件系统 (导入/导出)"]
    D --> H["打印服务层"]
    H --> I["浏览器打印API"]
    B --> J["UI组件层 (Tailwind CSS)"]
```

## 2. 技术描述

- **前端**：React@18 + TypeScript + Vite + TailwindCSS@3
- **状态管理**：Zustand
- **路由**：React Router DOM
- **图标**：Lucide React
- **Excel处理**：xlsx (SheetJS)
- **二维码生成**：qrcode.react
- **打印**：浏览器原生打印API + CSS Print Media Queries
- **数据存储**：LocalStorage（本地持久化）
- **初始化工具**：vite-init

## 3. 路由定义

| 路由 | 页面 | 用途 |
|------|------|------|
| / | 导入清单 | 首页，采购明细导入与数据校验 |
| /template | 标签模板 | 标签尺寸、内容、样式配置 |
| /preview | 批量预览 | 分组预览、批量生成、跳过设置 |
| /print | 打印队列 | 打印任务管理、批次记录 |
| /verify | 结果校验 | 已打印清单、筛选、导出 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    ASSET {
        string id PK "资产唯一标识"
        string assetNumber "资产编号"
        string name "设备名称"
        string category "设备分类"
        string brand "品牌"
        string model "型号"
        string specification "规格"
        string building "楼栋"
        string room "房间号"
        string responsiblePerson "负责人"
        string purchaseDate "采购日期"
        decimal price "价格"
        string status "状态: 待打印/已打印/已跳过"
        string printBatchId "打印批次ID"
        date printDate "打印日期"
        int reprintCount "重打次数"
        string notes "备注"
    }

    LABEL_TEMPLATE {
        string id PK "模板ID"
        string name "模板名称"
        int width "标签宽度(mm)"
        int height "标签高度(mm)"
        string schoolName "学校名称"
        string[] displayFields "显示字段列表"
        string qrCodeContent "二维码内容模板"
        int fontSize "字号"
        string orientation "方向: 横向/纵向"
        int margin "边距(mm)"
        boolean isDefault "是否默认"
    }

    PRINT_BATCH {
        string id PK "批次ID"
        string batchNo "批次编号"
        string printerName "打印机名称"
        int totalCount "打印总数"
        int successCount "成功数量"
        int failCount "失败数量"
        string operator "操作人"
        datetime createdAt "创建时间"
        string status "状态: 待打印/打印中/已完成/已取消"
        string[] assetIds "资产ID列表"
    }

    PRINT_JOB {
        string id PK "任务ID"
        string batchId FK "批次ID"
        string assetId FK "资产ID"
        int copies "打印份数"
        string status "状态: 排队/打印中/已完成/失败"
        datetime createdAt "创建时间"
        datetime completedAt "完成时间"
        string errorMessage "错误信息"
    }

    IMPORT_RECORD {
        string id PK "记录ID"
        string fileName "文件名"
        int totalCount "导入总数"
        int validCount "有效数量"
        int duplicateCount "重复数量"
        int errorCount "错误数量"
        datetime importedAt "导入时间"
        string importedBy "导入人"
    }

    LABEL_TEMPLATE ||--o{ ASSET : "应用于"
    PRINT_BATCH ||--o{ PRINT_JOB : "包含"
    ASSET ||--o{ PRINT_JOB : "对应"
```

### 4.2 TypeScript 类型定义

```typescript
// 资产信息
interface Asset {
  id: string;
  assetNumber: string;
  name: string;
  category: string;
  brand: string;
  model: string;
  specification: string;
  building: string;
  room: string;
  responsiblePerson: string;
  purchaseDate: string;
  price: number;
  status: 'pending' | 'printed' | 'skipped';
  printBatchId?: string;
  printDate?: string;
  reprintCount: number;
  notes: string;
}

// 标签模板
interface LabelTemplate {
  id: string;
  name: string;
  width: number;
  height: number;
  schoolName: string;
  displayFields: string[];
  qrCodeContent: string;
  fontSize: number;
  orientation: 'portrait' | 'landscape';
  margin: number;
  isDefault: boolean;
}

// 打印批次
interface PrintBatch {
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

// 导入结果
interface ImportResult {
  success: boolean;
  assets: Asset[];
  errors: ImportError[];
  duplicates: Asset[];
  totalCount: number;
  validCount: number;
  duplicateCount: number;
  errorCount: number;
}

interface ImportError {
  row: number;
  field: string;
  message: string;
  value: string;
}
```

## 5. 目录结构

```
src/
├── components/          # 通用组件
│   ├── Layout/         # 布局组件
│   ├── AssetTable/     # 资产表格组件
│   ├── LabelPreview/   # 标签预览组件
│   ├── LabelGrid/      # 批量标签网格
│   ├── PrintQueue/     # 打印队列组件
│   └── common/         # 通用UI组件
├── pages/              # 页面组件
│   ├── ImportPage.tsx
│   ├── TemplatePage.tsx
│   ├── PreviewPage.tsx
│   ├── PrintPage.tsx
│   └── VerifyPage.tsx
├── store/              # Zustand状态管理
│   ├── assetStore.ts
│   ├── templateStore.ts
│   └── printStore.ts
├── hooks/              # 自定义Hooks
│   ├── useExcelImport.ts
│   ├── useLabelGenerator.ts
│   └── usePrintService.ts
├── utils/              # 工具函数
│   ├── excel.ts        # Excel处理
│   ├── qrcode.ts       # 二维码生成
│   ├── validation.ts   # 数据校验
│   ├── export.ts       # 导出功能
│   └── print.ts        # 打印工具
├── types/              # TypeScript类型定义
│   ├── asset.ts
│   ├── template.ts
│   └── print.ts
├── mock/               # Mock数据
│   └── sampleData.ts
├── App.tsx
├── main.tsx
└── index.css
```

## 6. 核心功能实现要点

### 6.1 Excel导入
- 使用SheetJS库解析.xlsx和.csv文件
- 支持列名自动映射（资产编号、设备名称等）
- 导入时实时检查资产编号重复
- 提供数据预览和错误标记

### 6.2 标签生成
- 根据模板配置动态生成标签HTML
- 使用CSS精确控制标签尺寸（mm单位）
- 支持二维码内容模板变量替换
- 按楼栋房间分组展示

### 6.3 打印功能
- 使用CSS @page规则控制打印页面
- 支持批量打印时的分页控制
- 打印前移除屏幕显示元素
- 支持指定打印机（通过浏览器打印对话框）

### 6.4 数据持久化
- 使用LocalStorage存储资产数据、模板配置、打印记录
- 支持数据导出为Excel备份
- 提供数据清理功能

### 6.5 打印样式
- 使用@media print媒体查询隐藏非打印区域
- 精确控制标签尺寸、边距、分页
- 确保打印时背景色和边框正常显示
