import { Model, Stage, Flow, Factor } from '@/types/model';
import { ModelNode, StageNodeData, FlowNodeData } from '@/types/flow';
import { generateStageId, generateFlowId } from './node-utils';
import { Node, Edge } from 'reactflow';

// Полное состояние проекта для сохранения/загрузки
export interface ProjectData {
  version: string;
  model: Model;
  nodes: Node<StageNodeData | FlowNodeData, 'stage' | 'flow'>[];
  edges: Edge[];
}

// Преобразование React Flow узлов/рёбер в домашнюю модель
export function flowToModel(nodes: ModelNode[], edges: any[]): Model {
  const stages: Stage[] = [];
  const flows: Flow[] = [];

  for (const node of nodes) {
    if (node.type === 'stage') {
      const data = node.data as StageNodeData;
      stages.push({
        name: data.label,
        num: Number(data.startingNum) || 0,
      });
    } else if (node.type === 'flow') {
      const data = node.data as FlowNodeData;
      // Для заглушки создаём базовый поток
      const end: Record<string, string> = {};
      const inducing: Record<string, string> = {};

      // Собираем output connections
      const outputEdges = edges.filter(
        (e: any) => e.source === node.id && e.sourceHandle !== 'inducibility'
      );
      outputEdges.forEach((e: any) => {
        const targetNode = nodes.find((n) => n.id === e.target);
        if (targetNode && targetNode.type === 'stage') {
          const stageData = targetNode.data as StageNodeData;
          end[stageData.label] = `end[${stageData.label}]-Flow`;
        }
      });

      // Собираем inducibility connections
      const inducibilityEdges = edges.filter(
        (e: any) => e.sourceHandle === 'inducibility' && e.source === node.id
      );
      inducibilityEdges.forEach((e: any) => {
        const targetNode = nodes.find((n) => n.id === e.target);
        if (targetNode && targetNode.type === 'stage') {
          const stageData = targetNode.data as StageNodeData;
          inducing[stageData.label] = `ind[${stageData.label}]-Flow`;
        }
      });

      flows.push({
        start: '',
        factor: String(data.weight),
        end,
        inducing,
      });
    }
  }

  return {
    name: 'Модель',
    stages,
    factors: [],
    flows,
    duration: 100,
  };
}

// Преобразование домашней модели в React Flow узлы
export function modelToFlow(model: Model): { nodes: ModelNode[]; edges: any[] } {
  const nodes: ModelNode[] = [];
  const edges: any[] = [];

  let stageIndex = 0;
  let flowIndex = 0;

  // Создаём узлы стадий
  for (const stage of model.stages) {
    nodes.push({
      id: generateStageId(),
      type: 'stage',
      position: {
        x: 100 + (stageIndex % 3) * 300,
        y: 100 + Math.floor(stageIndex / 3) * 200,
      },
      data: {
        label: stage.name,
        startingNum: stage.num,
      },
    });
    stageIndex++;
  }

  // Создаём узлы потоков
  for (const flow of model.flows) {
    nodes.push({
      id: generateFlowId(),
      type: 'flow',
      position: {
        x: 100 + (flowIndex % 3) * 300,
        y: 400 + Math.floor(flowIndex / 3) * 250,
      },
      data: {
        weight: flow.factor,
        inducibility: Object.keys(flow.inducing).length > 0,
        outputShares: Object.keys(flow.end).map(() => '1'),
        outputPortCount: Object.keys(flow.end).length || 1,
        inducingStages: Object.entries(flow.inducing).map(([stageName, coefficient]) => ({
          stageName,
          coefficient,
        })),
      },
    });
    flowIndex++;
  }

  return { nodes, edges };
}

// Сохранение полного проекта (nodes + edges + model metadata)
export function saveProject(
  nodes: Node[],
  edges: Edge[],
  modelName: string,
  modelDuration: number,
  modelDescription: string,
  modelTimeUnit: string | undefined,
  modelFactors: Factor[]
): ProjectData {
  return {
    version: '1.0',
    model: {
      name: modelName,
      description: modelDescription,
      duration: modelDuration,
      timeUnit: modelTimeUnit,
      stages: nodes
        .filter((n): n is Node<StageNodeData, 'stage'> => n.type === 'stage')
        .map((n) => ({
          name: n.data.label,
          num: Number(n.data.startingNum) || 0,
        })),
      factors: modelFactors,
      flows: nodes
        .filter((n): n is Node<FlowNodeData, 'flow'> => n.type === 'flow')
        .map((n) => ({
          start: '',
          factor: String(n.data.weight),
          end: {},
          inducing: {},
        })),
    },
    nodes: nodes as Node<StageNodeData | FlowNodeData, 'stage' | 'flow'>[],
    edges,
  };
}

// Загрузка проекта из JSON
export function loadProject(json: string): ProjectData | null {
  try {
    const data = JSON.parse(json) as ProjectData;
    if (!data.nodes || !data.edges) return null;
    return data;
  } catch {
    return null;
  }
}
