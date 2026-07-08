import { create } from 'zustand';
import { AppState, AppActions, GestureState, BoardElement, ToolType, BrushType, ShapeType, Stroke, Shape } from '../types';

export const useStore = create<AppState & AppActions>((set) => ({
  // Tools initial state
  currentTool: 'freehand',
  currentBrush: 'smooth',
  currentShape: 'rectangle',
  currentColor: '#000000',
  currentFillColor: 'transparent',
  strokeWidth: 5,
  opacity: 1,
  lineStyle: 'solid',

  // Board initial state
  elements: [],
  layers: [
    { id: 'layer-1', name: 'Background', visible: true, locked: false, opacity: 1, zIndex: 0 },
    { id: 'layer-2', name: 'Drawings', visible: true, locked: false, opacity: 1, zIndex: 1 }
  ],
  activeLayerId: 'layer-2',
  selectedElementIds: [],

  // View initial state
  zoom: 1,
  panX: 0,
  panY: 0,

  // Gestures initial state
  gestureState: {
    currentGesture: 'None',
    confidence: 0,
    landmarks: []
  },

  // App Settings initial state
  smartShapesEnabled: true,
  predictionEnabled: true,
  gestureEnabled: true,
  darkMode: false,

  // Performance stats initial state
  fps: {
    camera: 0,
    tracking: 0,
    render: 0
  },
  trackingConfidence: 0,

  // Actions
  setTool: (tool) => set({ currentTool: tool }),
  setBrush: (brush) => set({ currentBrush: brush }),
  setColor: (color) => set({ currentColor: color }),
  setStrokeWidth: (width) => set({ strokeWidth: width }),

  addElement: (element) => set((state) => ({ elements: [...state.elements, element] })),
  updateElement: (id, elementUpdate) => set((state) => {
    return {
      elements: state.elements.map(el => {
        if (el.id === id) {
          return { ...el, ...elementUpdate } as BoardElement;
        }
        return el;
      })
    };
  }),
  removeElement: (id) => set((state) => ({
    elements: state.elements.filter(el => el.id !== id)
  })),
  clearBoard: () => set({ elements: [] }),

  setZoom: (zoom) => set({ zoom }),
  setPan: (panX, panY) => set({ panX, panY }),

  setGestureState: (gestureState) => set({ gestureState }),
  toggleGestureEnabled: () => set((state) => ({ gestureEnabled: !state.gestureEnabled }))
}));
