import React from 'react';
import { createRoot } from 'react-dom/client';
import { CanvasLayer } from '../canvas/CanvasLayer';
import { Toolbar } from '../toolbar/Toolbar';
import { StatusBar } from '../ui/StatusBar';
import '../index.css';

function init() {
  const containerId = 'gestureboard-root';
  let container = document.getElementById(containerId);

  if (!container) {
    container = document.createElement('div');
    container.id = containerId;
    container.style.position = 'fixed';
    container.style.top = '0';
    container.style.left = '0';
    container.style.width = '100vw';
    container.style.height = '100vh';
    container.style.zIndex = '2147483647'; // Max z-index
    container.style.pointerEvents = 'auto'; // allow interaction
    document.body.appendChild(container);
  }

  const root = createRoot(container);

  const App = () => (
    <div className="relative w-full h-full bg-transparent">
      <CanvasLayer />
      <Toolbar />
      <StatusBar />
    </div>
  );

  root.render(<App />);
}

init();
