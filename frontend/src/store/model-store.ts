import { create } from 'zustand';
import { Model, Stage, Factor, Flow } from '@/types/model';

interface ModelState {
  model: Model;
  addStage: (name: string, num: number) => void;
  removeStage: (name: string) => void;
  updateStage: (name: string, updates: Partial<Pick<Stage, 'num'>>) => void;
  addFactor: (factor: Omit<Factor, 'value'> & { value?: number }) => void;
  removeFactor: (name: string) => void;
  updateFactor: (name: string, updates: Partial<Factor>) => void;
  addFlow: (flow: Omit<Flow, 'start' | 'factor' | 'end' | 'inducing'> & Partial<Flow>) => void;
  removeFlow: (index: number) => void;
  updateFlow: (index: number, updates: Partial<Flow>) => void;
  setMetadata: (meta: Partial<Pick<Model, 'name' | 'description' | 'duration' | 'timeUnit'>>) => void;
  markDirty: () => void;
  markClean: () => void;
  isDirty: boolean;
}

export const useModelStore = create<ModelState>()((set) => ({
  model: {
    name: 'Новая модель',
    description: '',
    stages: [],
    factors: [],
    flows: [],
    duration: 100,
    timeUnit: 'условные единицы',
  },
  isDirty: false,

  addStage: (name, num) =>
    set((state) => ({
      model: {
        ...state.model,
        stages: [...state.model.stages, { name, num }],
      },
    })),

  removeStage: (name) =>
    set((state) => ({
      model: {
        ...state.model,
        stages: state.model.stages.filter((s) => s.name !== name),
      },
    })),

  updateStage: (name, updates) =>
    set((state) => ({
      model: {
        ...state.model,
        stages: state.model.stages.map((s) =>
          s.name === name ? { ...s, ...updates } : s
        ),
      },
    })),

  addFactor: (factor) =>
    set((state) => {
      const newFactor: Factor = {
        name: factor.name,
        value: factor.value ?? 1.0,
        latex: factor.latex.startsWith('\\') ? factor.latex : `\\${factor.latex}`,
      };
      return {
        model: {
          ...state.model,
          factors: [...state.model.factors, newFactor],
        },
      };
    }),

  removeFactor: (name) =>
    set((state) => ({
      model: {
        ...state.model,
        factors: state.model.factors.filter((f) => f.name !== name),
      },
    })),

  updateFactor: (name, updates) =>
    set((state) => ({
      model: {
        ...state.model,
        factors: state.model.factors.map((f) =>
          f.name === name ? { ...f, ...updates } : f
        ),
      },
    })),

  addFlow: (flow) =>
    set((state) => ({
      model: {
        ...state.model,
        flows: [
          ...state.model.flows,
          {
            start: flow.start || '',
            factor: flow.factor || '1',
            end: flow.end || {},
            inducing: flow.inducing || {},
          },
        ],
      },
    })),

  removeFlow: (index) =>
    set((state) => ({
      model: {
        ...state.model,
        flows: state.model.flows.filter((_, i) => i !== index),
      },
    })),

  updateFlow: (index, updates) =>
    set((state) => ({
      model: {
        ...state.model,
        flows: state.model.flows.map((f, i) =>
          i === index ? { ...f, ...updates } : f
        ),
      },
    })),

  setMetadata: (meta) =>
    set((state) => ({
      model: { ...state.model, ...meta },
    })),

  markDirty: () => set({ isDirty: true }),
  markClean: () => set({ isDirty: false }),
}));
