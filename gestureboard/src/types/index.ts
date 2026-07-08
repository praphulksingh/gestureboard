// src/types/index.ts

export type Point = {
  x: number;
  y: number;
  pressure?: number;
  timestamp?: number;
};

export type BoundingBox = {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
};

export type ToolType =
  | 'select'
  | 'freehand'
  | 'eraser'
  | 'shape'
  | 'text'
  | 'image'
  | 'pan';

export type BrushType =
  | 'smooth'
  | 'pencil'
  | 'marker'
  | 'highlighter'
  | 'calligraphy'
  | 'airbrush';

export type ShapeType =
  | 'rectangle'
  | 'rounded_rectangle'
  | 'circle'
  | 'ellipse'
  | 'triangle'
  | 'diamond'
  | 'polygon'
  | 'star'
  | 'arrow'
  | 'line'
  | 'bezier';

export type LineStyle = 'solid' | 'dashed' | 'dotted';

export interface Stroke {
  id: string;
  type: 'stroke';
  timestamp: number;
  color: string;
  opacity: number;
  brushType: BrushType;
  width: number;
  points: Point[];
  boundingBox: BoundingBox;
  layerId: string;
}

export interface Shape {
  id: string;
  type: 'shape';
  shapeType: ShapeType;
  timestamp: number;
  color: string;
  fillColor?: string;
  opacity: number;
  width: number;
  lineStyle: LineStyle;
  points: Point[]; // Represents defining points (e.g. top-left, bottom-right for rect)
  boundingBox: BoundingBox;
  layerId: string;
}

export type BoardElement = Stroke | Shape; // Can be extended with Text, Image

export interface Layer {
  id: string;
  name: string;
  visible: boolean;
  locked: boolean;
  opacity: number;
  zIndex: number;
}

export type GestureType =
  | 'CursorMovement'
  | 'Pinch'
  | 'DoublePinch'
  | 'OpenPalm'
  | 'ClosedFist'
  | 'Victory'
  | 'ThreeFingers'
  | 'FourFingers'
  | 'ThumbsUp'
  | 'OKSign'
  | 'SwipeLeft'
  | 'SwipeRight'
  | 'SwipeUp'
  | 'SwipeDown'
  | 'TwoHandPinch'
  | 'HandRotation'
  | 'FingerRotation'
  | 'None';

export interface GestureState {
  currentGesture: GestureType;
  confidence: number;
  landmarks: any[]; // Adjust type based on MediaPipe
}

export interface AppState {
  // Tools
  currentTool: ToolType;
  currentBrush: BrushType;
  currentShape: ShapeType;
  currentColor: string;
  currentFillColor: string;
  strokeWidth: number;
  opacity: number;
  lineStyle: LineStyle;

  // Board
  elements: BoardElement[];
  layers: Layer[];
  activeLayerId: string;
  selectedElementIds: string[];

  // View
  zoom: number;
  panX: number;
  panY: number;

  // Gestures
  gestureState: GestureState;

  // App Settings
  smartShapesEnabled: boolean;
  predictionEnabled: boolean;
  gestureEnabled: boolean;
  darkMode: boolean;

  // Performance stats
  fps: {
    camera: number;
    tracking: number;
    render: number;
  };
  trackingConfidence: number;
}

// Action Types for Zustand
export interface AppActions {
  setTool: (tool: ToolType) => void;
  setBrush: (brush: BrushType) => void;
  setColor: (color: string) => void;
  setStrokeWidth: (width: number) => void;
  addElement: (element: BoardElement) => void;
  updateElement: (id: string, element: Partial<BoardElement>) => void;
  removeElement: (id: string) => void;
  clearBoard: () => void;
  setZoom: (zoom: number) => void;
  setPan: (x: number, y: number) => void;
  setGestureState: (state: GestureState) => void;
  toggleGestureEnabled: () => void;
}
