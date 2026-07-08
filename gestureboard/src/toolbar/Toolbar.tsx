import React, { ReactElement } from 'react';
import { useStore } from '../store/useStore';
import { Pen, Square, Circle, Hand, Eraser, Settings, MousePointer2 } from 'lucide-react';
import { ToolType, ShapeType } from '../types';

export const Toolbar: React.FC = () => {
  const { currentTool, setTool, currentColor, setColor, strokeWidth, setStrokeWidth } = useStore();

  const handleToolClick = (tool: ToolType) => {
    setTool(tool);
  };

  return (
    <div className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-sm p-2 rounded-2xl shadow-lg border border-gray-200 flex flex-col gap-2 z-50">
      <ToolButton icon={<MousePointer2 size={20} />} active={currentTool === 'select'} onClick={() => handleToolClick('select')} title="Select" />
      <ToolButton icon={<Pen size={20} />} active={currentTool === 'freehand'} onClick={() => handleToolClick('freehand')} title="Draw" />
      <ToolButton icon={<Square size={20} />} active={currentTool === 'shape'} onClick={() => handleToolClick('shape')} title="Shapes" />
      <ToolButton icon={<Eraser size={20} />} active={currentTool === 'eraser'} onClick={() => handleToolClick('eraser')} title="Erase" />
      <ToolButton icon={<Hand size={20} />} active={currentTool === 'pan'} onClick={() => handleToolClick('pan')} title="Pan" />

      <div className="w-full h-px bg-gray-200 my-1" />

      <input
        type="color"
        value={currentColor}
        onChange={(e) => setColor(e.target.value)}
        className="w-10 h-10 rounded cursor-pointer border-none p-0 overflow-hidden"
        title="Color"
      />

      <input
        type="range"
        min="1"
        max="50"
        value={strokeWidth}
        onChange={(e) => setStrokeWidth(Number(e.target.value))}
        className="w-10 h-2 mt-2 cursor-pointer accent-blue-500"
        title="Stroke Width"
      />

      <div className="w-full h-px bg-gray-200 my-1" />

      <button className="p-2 rounded-xl hover:bg-gray-100 text-gray-700 transition-colors" title="Settings">
        <Settings size={20} />
      </button>
    </div>
  );
};

const ToolButton = ({ icon, active, onClick, title }: { icon: ReactElement, active: boolean, onClick: () => void, title: string }) => (
  <button
    onClick={onClick}
    title={title}
    className={`p-3 rounded-xl transition-all duration-200 ${
      active
        ? 'bg-blue-500 text-white shadow-md'
        : 'hover:bg-gray-100 text-gray-700'
    }`}
  >
    {icon}
  </button>
);
