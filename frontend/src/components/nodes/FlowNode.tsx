import { memo, useCallback } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { FlowNodeData } from '@/types/flow';
import { useFlowStore } from '@/store/flow-store';

export interface FlowNodeProps extends Omit<NodeProps, 'data'> {
  data: FlowNodeData;
}

const FlowNode = memo(({ data, id, selected }: FlowNodeProps) => {
  const updateNodeData = useFlowStore((s) => s.updateNodeData);

  const handleWeightChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      updateNodeData(id, { weight: e.target.value });
    },
    [id, updateNodeData]
  );

  const handleInducibilityChange = useCallback(
    (checked: boolean) => {
      updateNodeData(id, { inducibility: checked });
    },
    [id, updateNodeData]
  );

  const handleAddOutputPort = useCallback(() => {
    const currentCount = (data as any).outputPortCount || 1;
    const currentShares = [...(data as any).outputShares || ['1']];
    currentShares.push('1');
    updateNodeData(id, {
      outputShares: currentShares,
      outputPortCount: currentCount + 1,
    });
  }, [id, updateNodeData, data]);

  const handleRemoveOutputPort = useCallback(() => {
    const currentShares = [...(data as any).outputShares || ['1']];
    if (currentShares.length <= 1) return;
    currentShares.pop();
    const currentCount = (data as any).outputPortCount || 1;
    updateNodeData(id, {
      outputShares: currentShares,
      outputPortCount: currentCount - 1,
    });
  }, [id, updateNodeData, data]);

  const handleShareChange = useCallback(
    (index: number, value: string) => {
      const currentShares = [...(data as any).outputShares || []];
      currentShares[index] = value;
      updateNodeData(id, { outputShares: currentShares });
    },
    [id, updateNodeData, data]
  );

  const outputShares = data.outputShares || ['1'];
  const outputPortCount = (data as any).outputPortCount || outputShares.length || 1;
  const inducibility = data.inducibility || false;

  // Высота зависит от количества портов
  const bodyHeight = 80 + outputPortCount * 32;

  return (
    <div
      className={`rounded-lg shadow-md overflow-hidden border-2 transition-all ${
        selected
          ? 'border-pink-500 ring-2 ring-pink-200'
          : 'border-pink-300'
      }`}
      style={{ width: 240 }}
    >
      {/* Шапка */}
      <div className="bg-pink-500 px-3 py-2">
        <span className="text-white font-semibold text-sm">Поток</span>
      </div>

      {/* Тело */}
      <div className="bg-pink-50 px-3 py-3" style={{ minHeight: bodyHeight }}>
        {/* Вес */}
        <label className="text-xs text-gray-600 block mb-1">
          Вес (0–1)
        </label>
        <input
          type="text"
          value={String(data.weight)}
          onChange={handleWeightChange}
          className="w-full border border-gray-300 rounded px-2 py-1 text-sm mb-3"
          placeholder="Число или имя коэффициента"
        />

        {/* Индуцированность */}
        <label className="flex items-center gap-2 text-sm text-gray-700 mb-3">
          <input
            type="checkbox"
            checked={inducibility}
            onChange={(e) => handleInducibilityChange(e.target.checked)}
            className="rounded"
          />
          Индуцированность
        </label>

        {/* Доли выходов */}
        <label className="text-xs text-gray-600 block mb-1">
          Доли выходов
        </label>
        <div className="space-y-1 mb-2">
          {outputShares.map((share, index) => (
            <input
              key={index}
              type="text"
              value={share}
              onChange={(e) => handleShareChange(index, e.target.value)}
              className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
              placeholder={`Доля ${index + 1}`}
            />
          ))}
        </div>

        {/* Кнопки добавления/удаления портов */}
        <div className="flex gap-1 mt-2">
          <button
            onClick={handleAddOutputPort}
            className="flex-1 px-2 py-1 text-xs text-gray-500 bg-white border border-gray-200 rounded hover:bg-gray-50"
          >
            +
          </button>
          <button
            onClick={handleRemoveOutputPort}
            disabled={outputPortCount <= 1}
            className={`flex-1 px-2 py-1 text-xs rounded border ${
              outputPortCount <= 1
                ? 'text-gray-300 border-gray-200 bg-gray-50 cursor-not-allowed'
                : 'text-gray-500 bg-white border-gray-200 hover:bg-gray-50'
            }`}
          >
            −
          </button>
        </div>
      </div>

      {/* Порты — рендерим ВСЕГДА, скрываем через CSS для корректной работы React Flow */}

      {/* Верхний центр — красный (индуцированность) */}
      <Handle
        type="target"
        position={Position.Top}
        id="inducibility"
        style={{
          background: '#ef4444',
          top: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          opacity: inducibility ? 1 : 0,
          pointerEvents: inducibility ? 'auto' : 'none',
        }}
        isConnectable={inducibility}
      />

      {/* Левый центр — зелёный (вход от стадии) */}
      <Handle
        type="target"
        position={Position.Left}
        id="input"
        style={{
          background: '#22c55e',
          top: '50%',
        }}
        isConnectable={true}
      />

      {/* Правая сторона — жёлтые выходные порты */}
      {outputShares.map((_, index) => (
        <Handle
          key={index}
          type="source"
          position={Position.Right}
          id={`output-${index}`}
          style={{
            background: '#eab308',
            top: `${25 + index * 30}%`,
          }}
          isConnectable={true}
        />
      ))}
    </div>
  );
});

export default FlowNode;
