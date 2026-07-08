import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { CanvasLayer } from '../canvas/CanvasLayer';
import { Toolbar } from '../toolbar/Toolbar';
import { StatusBar } from '../ui/StatusBar';
import '../index.css';

const App = () => {
  const [isInteractive, setIsInteractive] = useState(true);

  // When interactive state changes, notify the parent window's injector script to update pointer-events
  useEffect(() => {
    // Send message to parent window (the content script)
    // Actually, we can use chrome.tabs.sendMessage or window.parent.postMessage, but the easiest
    // way since we are an extension page iframe is to use chrome.tabs.query or just postMessage
    // Content script runs in main world/isolated world, iframe is extension world.
    // window.parent.postMessage works across origins if we know what we are doing, but
    // chrome.runtime.sendMessage -> background -> chrome.tabs.sendMessage is safer.

    // Actually, just sending a message to the content script in the active tab works if we get the active tab
    const notifyParent = async () => {
      try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab && tab.id) {
           chrome.tabs.sendMessage(tab.id, { action: 'setPointerEvents', value: isInteractive ? 'auto' : 'none' });
        }
      } catch (e) {
        console.error("Could not notify parent of pointer events change", e);
      }
    };

    notifyParent();
  }, [isInteractive]);

  return (
    <div className={`relative w-full h-full bg-transparent ${isInteractive ? 'pointer-events-auto' : 'pointer-events-none'}`}>
      <div className="absolute top-4 right-4 z-50 pointer-events-auto flex gap-2">
         <button
           onClick={() => setIsInteractive(!isInteractive)}
           className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-xl shadow-md text-sm font-semibold text-gray-700 hover:bg-gray-100 transition-colors"
           title={isInteractive ? "Disable Drawing (Allow interacting with page)" : "Enable Drawing"}
         >
           {isInteractive ? 'Unlock Page' : 'Lock Page & Draw'}
         </button>
         <button
           onClick={() => {
              // Hide iframe
              const notifyParent = async () => {
                const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
                if (tab && tab.id) {
                   chrome.tabs.sendMessage(tab.id, { action: 'toggle' });
                }
              };
              notifyParent();
           }}
           className="bg-red-500/90 backdrop-blur-sm px-4 py-2 rounded-xl shadow-md text-sm font-semibold text-white hover:bg-red-600 transition-colors"
           title="Close GestureBoard"
         >
           Close
         </button>
      </div>
      <div className={isInteractive ? 'pointer-events-auto' : 'pointer-events-none'}>
          <CanvasLayer />
      </div>
      <div className="pointer-events-auto">
          <Toolbar />
          <StatusBar />
      </div>
    </div>
  );
};

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<App />);
}
