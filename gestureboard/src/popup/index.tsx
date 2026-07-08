import React from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';

const Popup = () => {
  return (
    <div className="p-4 w-64 bg-white shadow-lg rounded-xl">
      <h1 className="text-xl font-bold text-gray-800 mb-2">GestureBoard</h1>
      <p className="text-sm text-gray-600 mb-4">Click the extension icon on any page to open the whiteboard.</p>

      <button
        className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 rounded-lg transition-colors"
        onClick={() => {
           // In manifest V3, background script or clicking the action button directly injects.
           // This button could just close the popup.
           window.close();
        }}
      >
        Close
      </button>
    </div>
  );
};

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<Popup />);
}
