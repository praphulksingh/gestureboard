import React from 'react';
import { useStore } from '../store/useStore';
import { Activity, Camera, Layers, Cpu } from 'lucide-react';

export const StatusBar: React.FC = () => {
  const { fps, trackingConfidence, gestureState, currentTool, activeLayerId } = useStore();

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg border border-gray-200 flex items-center gap-6 text-xs text-gray-600 z-50 font-medium">

      <div className="flex items-center gap-1.5" title="Camera FPS">
        <Camera size={14} className="text-gray-400" />
        <span className="w-8">{fps.camera}</span>
      </div>

      <div className="flex items-center gap-1.5" title="Tracking FPS">
        <Activity size={14} className={trackingConfidence > 0.5 ? 'text-green-500' : 'text-orange-500'} />
        <span className="w-8">{fps.tracking}</span>
      </div>

      <div className="flex items-center gap-1.5" title="Render FPS">
        <Cpu size={14} className="text-blue-500" />
        <span className="w-8">{fps.render}</span>
      </div>

      <div className="w-px h-4 bg-gray-300" />

      <div className="flex items-center gap-2" title="Current Gesture">
        <span className="text-gray-400">Gesture:</span>
        <span className="font-semibold text-gray-800 w-24 truncate">{gestureState.currentGesture}</span>
      </div>

      <div className="flex items-center gap-2" title="Current Tool">
        <span className="text-gray-400">Tool:</span>
        <span className="font-semibold text-gray-800 capitalize">{currentTool}</span>
      </div>

      <div className="flex items-center gap-1.5" title="Active Layer">
        <Layers size={14} className="text-gray-400" />
        <span className="font-semibold text-gray-800">{activeLayerId}</span>
      </div>

    </div>
  );
};
