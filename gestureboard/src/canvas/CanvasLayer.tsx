import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useStore } from '../store/useStore';
import { DrawingEngine } from '../rendering/DrawingEngine';
import { FreehandTool } from '../tools/FreehandTool';
import { ShapeTool } from '../tools/ShapeTool';
import { Point } from '../types';

export const CanvasLayer: React.FC = () => {
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const strokeCanvasRef = useRef<HTMLCanvasElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const cursorCanvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const drawingEngine = useRef<DrawingEngine | null>(null);
  const freehandTool = useRef(new FreehandTool());
  const shapeTool = useRef(new ShapeTool());
  const isDrawing = useRef(false);
  const workerRef = useRef<Worker | null>(null);
  const animationFrameId = useRef<number | null>(null);

  const { elements, addElement, zoom, panX, panY, currentTool, currentColor, currentFillColor, strokeWidth, opacity, activeLayerId, currentShape } = useStore();

  useEffect(() => {
    if (bgCanvasRef.current && strokeCanvasRef.current && previewCanvasRef.current && cursorCanvasRef.current) {
      drawingEngine.current = new DrawingEngine({
        bgCanvas: bgCanvasRef.current,
        strokeCanvas: strokeCanvasRef.current,
        previewCanvas: previewCanvasRef.current,
        cursorCanvas: cursorCanvasRef.current
      });

      const resize = () => {
         if (containerRef.current && drawingEngine.current) {
             const { clientWidth, clientHeight } = containerRef.current;
             drawingEngine.current.resize(clientWidth, clientHeight);
             drawingEngine.current.renderElements(useStore.getState().elements);
         }
      };

      window.addEventListener('resize', resize);
      resize();

      // Setup Worker
      workerRef.current = new Worker(new URL('../workers/vision.worker.ts', import.meta.url), { type: 'module' });
      workerRef.current.onmessage = (e) => {
        if (e.data.type === 'INITIALIZED') {
          console.log("Vision Worker initialized");
          // start sending frames
          startCamera();
        } else if (e.data.type === 'RESULTS') {
          const { gestures } = e.data.payload;
          if (gestures && gestures.length > 0) {
             useStore.getState().setGestureState({ currentGesture: gestures[0], confidence: 1, landmarks: e.data.payload.landmarks });
          }
        }
      };

      workerRef.current.postMessage({ type: 'INIT', payload: {} });

      const renderLoop = () => {
        if (drawingEngine.current) {
          // Render updates
          // Full render only on state change, but cursor updates might be per frame
        }
        animationFrameId.current = requestAnimationFrame(renderLoop);
      };
      renderLoop();

      return () => {
        window.removeEventListener('resize', resize);
        workerRef.current?.terminate();
        if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
      };
    }
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: false });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

      // Start sending frames to worker
      workerRef.current?.postMessage({ type: 'START' });

      const sendFrame = () => {
        if (videoRef.current && videoRef.current.readyState >= 2) {
           createImageBitmap(videoRef.current).then(imageBitmap => {
              workerRef.current?.postMessage({ type: 'PROCESS_FRAME', payload: { imageBitmap, timestamp: performance.now() } }, [imageBitmap]);
           }).catch(console.error);
        }
        requestAnimationFrame(sendFrame);
      };
      sendFrame();

    } catch (err) {
      console.error("Camera access denied or failed", err);
    }
  };

  useEffect(() => {
    if (drawingEngine.current) {
      drawingEngine.current.setView(zoom, panX, panY);
      drawingEngine.current.renderElements(elements);
    }
  }, [elements, zoom, panX, panY]);

  const getCanvasPoint = (e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent): Point => {
    if (!containerRef.current) return { x: 0, y: 0 };
    const rect = containerRef.current.getBoundingClientRect();
    let clientX, clientY;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    // Apply inverse transform for pan/zoom
    const state = useStore.getState();
    const z = state.zoom;
    const px = state.panX;
    const py = state.panY;

    return {
      x: (clientX - rect.left - px) / z,
      y: (clientY - rect.top - py) / z
    };
  };

  const handlePointerDown = (e: React.MouseEvent | React.TouchEvent) => {
    isDrawing.current = true;
    const pt = getCanvasPoint(e);

    if (currentTool === 'freehand') {
       freehandTool.current.start(pt, currentColor, strokeWidth, opacity, activeLayerId);
    } else if (currentTool === 'shape') {
       shapeTool.current.start(pt, currentShape, currentColor, currentFillColor, strokeWidth, opacity, activeLayerId);
    }
  };

  const handlePointerMove = (e: React.MouseEvent | React.TouchEvent) => {
    const pt = getCanvasPoint(e);
    drawingEngine.current?.renderCursor(pt.x, pt.y, isDrawing.current ? 'drawing' : 'normal');

    if (!isDrawing.current) return;

    if (currentTool === 'freehand') {
      const stroke = freehandTool.current.move(pt);
      if (stroke && drawingEngine.current) {
        drawingEngine.current.clear('previewCanvas');
        drawingEngine.current.renderPreview(stroke);
      }
    } else if (currentTool === 'shape') {
      const shape = shapeTool.current.move(pt);
      if (shape && drawingEngine.current) {
         drawingEngine.current.clear('previewCanvas');
         drawingEngine.current.renderPreview(shape);
      }
    }
  };

  const handlePointerUp = () => {
    if (!isDrawing.current) return;
    isDrawing.current = false;

    drawingEngine.current?.clear('previewCanvas');

    if (currentTool === 'freehand') {
      const finalStroke = freehandTool.current.end();
      if (finalStroke) addElement(finalStroke);
    } else if (currentTool === 'shape') {
      const finalShape = shapeTool.current.end();
      if (finalShape) addElement(finalShape);
    }
  };

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full overflow-hidden touch-none"
      onMouseDown={handlePointerDown}
      onMouseMove={handlePointerMove}
      onMouseUp={handlePointerUp}
      onMouseLeave={handlePointerUp}
      onTouchStart={handlePointerDown}
      onTouchMove={handlePointerMove}
      onTouchEnd={handlePointerUp}
    >
      <canvas ref={bgCanvasRef} className="absolute inset-0 z-0 pointer-events-none" />
      <canvas ref={strokeCanvasRef} className="absolute inset-0 z-10 pointer-events-none" />
      <canvas ref={previewCanvasRef} className="absolute inset-0 z-20 pointer-events-none" />
      <canvas ref={cursorCanvasRef} className="absolute inset-0 z-30 pointer-events-none" />
      <video ref={videoRef} className="hidden" playsInline muted />
    </div>
  );
};
