import { useState } from 'react';
import {
  Ruler,
  Type,
  QrCode,
  Palette,
  Save,
  RotateCcw,
  Plus,
  Trash2,
  Copy,
} from 'lucide-react';
import { PageHeader } from '../components/Layout/PageHeader';
import { Button } from '../components/common/Button';
import { AssetLabel } from '../components/LabelPreview/AssetLabel';
import { useTemplateStore } from '../store';
import { useAssetStore } from '../store';
import {
  LABEL_SIZE_PRESETS,
  QR_CODE_TEMPLATES,
  ASSET_FIELDS,
} from '../types';
import type { AssetFieldKey } from '../types';
import { cn } from '@/lib/utils';

export const TemplatePage = () => {
  const { templates, activeTemplateId, getActiveTemplate, setActiveTemplate, updateActiveTemplate, saveTemplate, deleteTemplate, duplicateTemplate, resetToDefault } =
    useTemplateStore();
  const { assets } = useAssetStore();

  const [newTemplateName, setNewTemplateName] = useState('');
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);

  const activeTemplate = getActiveTemplate();
  const previewAsset = assets[0] || {
    id: 'preview',
    assetNumber: 'YG-2024-0001',
    name: '台式电脑',
    category: '办公设备',
    brand: '联想',
    model: 'ThinkStation P350',
    specification: 'i7/16G/512G',
    building: '教学楼A',
    room: '301',
    responsiblePerson: '张老师',
    purchaseDate: '2024-01-15',
    price: 5999,
    status: 'pending' as const,
    reprintCount: 0,
    notes: '',
  };

  const handleSizeSelect = (width: number, height: number) => {
    updateActiveTemplate({ width, height });
  };

  const handleFieldToggle = (field: string) => {
    const currentFields = activeTemplate.displayFields;
    const newFields = currentFields.includes(field)
      ? currentFields.filter((f) => f !== field)
      : [...currentFields, field];
    updateActiveTemplate({ displayFields: newFields });
  };

  const handleSaveAsTemplate = () => {
    if (!newTemplateName.trim()) {
      alert('请输入模板名称');
      return;
    }
    const newTemplate = {
      ...activeTemplate,
      id: `template_${Date.now()}`,
      name: newTemplateName.trim(),
      isDefault: false,
    };
    saveTemplate(newTemplate);
    setActiveTemplate(newTemplate.id);
    setNewTemplateName('');
  };

  const handleDuplicate = () => {
    if (!newTemplateName.trim()) {
      alert('请输入新模板名称');
      return;
    }
    duplicateTemplate(activeTemplateId, newTemplateName.trim());
    setNewTemplateName('');
    setShowDuplicateModal(false);
  };

  const handleDeleteTemplate = () => {
    if (templates.length <= 1) {
      alert('至少需要保留一个模板');
      return;
    }
    if (confirm(`确定要删除模板"${activeTemplate.name}"吗？`)) {
      deleteTemplate(activeTemplateId);
    }
  };

  return (
    <div>
      <PageHeader
        title="标签模板"
        description="配置标签尺寸、学校名称、显示字段和二维码内容"
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              icon={<Save className="w-4 h-4" />}
              onClick={() => setShowDuplicateModal(true)}
            >
              另存为
            </Button>
            <Button
              variant="danger"
              icon={<Trash2 className="w-4 h-4" />}
              onClick={handleDeleteTemplate}
              disabled={activeTemplate.isDefault}
            >
              删除模板
            </Button>
            <Button
              variant="secondary"
              icon={<RotateCcw className="w-4 h-4" />}
              onClick={resetToDefault}
            >
              重置默认
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Ruler className="w-5 h-5 text-teal-600" />
              标签尺寸
            </h3>
            <div className="grid grid-cols-3 gap-3 mb-4">
              {LABEL_SIZE_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => handleSizeSelect(preset.width, preset.height)}
                  className={cn(
                    'p-3 rounded-lg border-2 text-left transition-all',
                    activeTemplate.width === preset.width && activeTemplate.height === preset.height
                      ? 'border-teal-500 bg-teal-50'
                      : 'border-slate-200 hover:border-slate-300'
                  )}
                >
                  <p className="font-semibold text-slate-800">{preset.name}</p>
                  <p className="text-xs text-slate-500">{preset.description}</p>
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  宽度 (mm)
                </label>
                <input
                  type="number"
                  value={activeTemplate.width}
                  onChange={(e) =>
                    updateActiveTemplate({ width: parseInt(e.target.value) || 40 })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  min="20"
                  max="200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  高度 (mm)
                </label>
                <input
                  type="number"
                  value={activeTemplate.height}
                  onChange={(e) =>
                    updateActiveTemplate({ height: parseInt(e.target.value) || 30 })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  min="15"
                  max="150"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Type className="w-5 h-5 text-teal-600" />
              内容配置
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  学校名称
                </label>
                <input
                  type="text"
                  value={activeTemplate.schoolName}
                  onChange={(e) =>
                    updateActiveTemplate({ schoolName: e.target.value })
                  }
                  placeholder="请输入学校名称"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  显示字段
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {Object.entries(ASSET_FIELDS).map(([key, label]) => (
                    <label
                      key={key}
                      className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={activeTemplate.displayFields.includes(key)}
                        onChange={() => handleFieldToggle(key)}
                        className="w-4 h-4 text-teal-600 rounded focus:ring-teal-500"
                      />
                      <span className="text-sm text-slate-700">{label}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    字体大小 (px)
                  </label>
                  <input
                    type="number"
                    value={activeTemplate.fontSize}
                    onChange={(e) =>
                      updateActiveTemplate({
                        fontSize: parseInt(e.target.value) || 10,
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                    min="6"
                    max="24"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    边距 (mm)
                  </label>
                  <input
                    type="number"
                    value={activeTemplate.margin}
                    onChange={(e) =>
                      updateActiveTemplate({
                        margin: parseInt(e.target.value) || 3,
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                    min="0"
                    max="10"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <QrCode className="w-5 h-5 text-teal-600" />
              二维码配置
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  二维码内容模板
                </label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {QR_CODE_TEMPLATES.map((template) => (
                    <button
                      key={template.value}
                      onClick={() =>
                        updateActiveTemplate({ qrCodeContent: template.value })
                      }
                      className={cn(
                        'px-3 py-1.5 text-sm rounded-lg border transition-all',
                        activeTemplate.qrCodeContent === template.value
                          ? 'border-teal-500 bg-teal-50 text-teal-700'
                          : 'border-slate-200 hover:border-slate-300'
                      )}
                    >
                      {template.name}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={activeTemplate.qrCodeContent}
                  onChange={(e) =>
                    updateActiveTemplate({ qrCodeContent: e.target.value })
                  }
                  placeholder="使用 {字段名} 作为变量，如 {assetNumber}|{name}"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 font-mono text-sm"
                />
                <p className="text-xs text-slate-500 mt-1">
                  可用变量: {Object.keys(ASSET_FIELDS).map((f) => `{${f}}`).join(', ')}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <Palette className="w-5 h-5 text-teal-600" />
              模板列表
            </h3>
            <div className="space-y-2">
              {templates.map((template) => (
                <button
                  key={template.id}
                  onClick={() => setActiveTemplate(template.id)}
                  className={cn(
                    'w-full p-3 rounded-lg text-left transition-all',
                    template.id === activeTemplateId
                      ? 'bg-teal-50 border-2 border-teal-500'
                      : 'bg-slate-50 border-2 border-transparent hover:bg-slate-100'
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-slate-800">
                      {template.name}
                    </span>
                    {template.isDefault && (
                      <span className="text-xs bg-teal-100 text-teal-700 px-2 py-0.5 rounded">
                        默认
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {template.width}×{template.height}mm · {template.displayFields.length}个字段
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <h3 className="font-semibold text-slate-800 mb-4">实时预览</h3>
            <div className="flex justify-center items-center min-h-[300px] bg-slate-50 rounded-lg p-6">
              <div className="bg-white p-4 rounded-lg shadow-inner border border-slate-200">
                <AssetLabel asset={previewAsset} template={activeTemplate} />
              </div>
            </div>
            <div className="mt-4 text-center text-sm text-slate-500">
              <p>标签尺寸: {activeTemplate.width}×{activeTemplate.height}mm</p>
              <p>显示字段: {activeTemplate.displayFields.length}个</p>
            </div>
          </div>
        </div>
      </div>

      {showDuplicateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-4">保存为新模板</h3>
            <input
              type="text"
              value={newTemplateName}
              onChange={(e) => setNewTemplateName(e.target.value)}
              placeholder="请输入新模板名称"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 mb-4"
              autoFocus
            />
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setShowDuplicateModal(false)}>
                取消
              </Button>
              <Button variant="primary" onClick={handleDuplicate} icon={<Save className="w-4 h-4" />}>
                保存
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
