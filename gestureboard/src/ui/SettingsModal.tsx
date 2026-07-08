import React from 'react';
import { useStore } from '../store/useStore';
import { X } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const {
    smartShapesEnabled,
    predictionEnabled,
    gestureEnabled,
    darkMode
  } = useStore(state => state);

  // Example toggles, in real app you'd add setters in Zustand

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[100] flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">

        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-xl font-semibold text-gray-800">Settings</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <div className="p-6 space-y-6">

          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Features</h3>

            <Toggle label="Smart Shape Recognition" enabled={smartShapesEnabled} onChange={() => {}} />
            <Toggle label="Stroke Prediction" enabled={predictionEnabled} onChange={() => {}} />
            <Toggle label="Gesture Controls" enabled={gestureEnabled} onChange={() => {}} />
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Appearance</h3>

            <Toggle label="Dark Mode" enabled={darkMode} onChange={() => {}} />
          </div>

        </div>

      </div>
    </div>
  );
};

const Toggle = ({ label, enabled, onChange }: { label: string, enabled: boolean, onChange: () => void }) => (
  <div className="flex items-center justify-between">
    <span className="text-gray-700 font-medium">{label}</span>
    <button
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${enabled ? 'bg-blue-500' : 'bg-gray-200'}`}
    >
      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${enabled ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  </div>
);
