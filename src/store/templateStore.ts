import { create } from 'zustand';
import type { LabelTemplate } from '../types';
import { DEFAULT_TEMPLATE } from '../types';
import { MOCK_TEMPLATES } from '../mock/sampleData';

interface TemplateState {
  templates: LabelTemplate[];
  activeTemplateId: string;
}

interface TemplateActions {
  setActiveTemplate: (id: string) => void;
  updateActiveTemplate: (updates: Partial<LabelTemplate>) => void;
  saveTemplate: (template: LabelTemplate) => void;
  deleteTemplate: (id: string) => void;
  duplicateTemplate: (id: string, newName: string) => void;
  resetToDefault: () => void;
  getActiveTemplate: () => LabelTemplate;
}

const STORAGE_KEY = 'label_templates';
const ACTIVE_KEY = 'active_template_id';

const loadTemplates = (): LabelTemplate[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    // ignore
  }
  return MOCK_TEMPLATES.length > 0 ? MOCK_TEMPLATES : [{ ...DEFAULT_TEMPLATE }];
};

const loadActiveId = (): string => {
  try {
    const stored = localStorage.getItem(ACTIVE_KEY);
    if (stored) return stored;
  } catch {
    // ignore
  }
  return 'default';
};

const saveTemplates = (templates: LabelTemplate[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
  } catch {
    // ignore
  }
};

const saveActiveId = (id: string) => {
  try {
    localStorage.setItem(ACTIVE_KEY, id);
  } catch {
    // ignore
  }
};

export const useTemplateStore = create<TemplateState & TemplateActions>(
  (set, get) => ({
    templates: loadTemplates(),
    activeTemplateId: loadActiveId(),

    setActiveTemplate: (id) => {
      saveActiveId(id);
      set({ activeTemplateId: id });
    },
    updateActiveTemplate: (updates) =>
      set((state) => {
        const updated = state.templates.map((t) =>
          t.id === state.activeTemplateId ? { ...t, ...updates } : t
        );
        saveTemplates(updated);
        return { templates: updated };
      }),
    saveTemplate: (template) =>
      set((state) => {
        const exists = state.templates.some((t) => t.id === template.id);
        const updated = exists
          ? state.templates.map((t) => (t.id === template.id ? template : t))
          : [...state.templates, template];
        saveTemplates(updated);
        return { templates: updated };
      }),
    deleteTemplate: (id) =>
      set((state) => {
        const updated = state.templates.filter((t) => t.id !== id);
        saveTemplates(updated);
        const newActiveId =
          state.activeTemplateId === id
            ? updated[0]?.id || 'default'
            : state.activeTemplateId;
        saveActiveId(newActiveId);
        return { templates: updated, activeTemplateId: newActiveId };
      }),
    duplicateTemplate: (id, newName) =>
      set((state) => {
        const original = state.templates.find((t) => t.id === id);
        if (!original) return state;
        const newTemplate: LabelTemplate = {
          ...original,
          id: `${id}_${Date.now()}`,
          name: newName,
          isDefault: false,
        };
        const updated = [...state.templates, newTemplate];
        saveTemplates(updated);
        return { templates: updated };
      }),
    resetToDefault: () => {
      const defaultTemplate = [{ ...DEFAULT_TEMPLATE, id: 'default' }];
      saveTemplates(defaultTemplate);
      saveActiveId('default');
      set({ templates: defaultTemplate, activeTemplateId: 'default' });
    },
    getActiveTemplate: () => {
      const { templates, activeTemplateId } = get();
      return (
        templates.find((t) => t.id === activeTemplateId) || templates[0] || DEFAULT_TEMPLATE
      );
    },
  })
);
