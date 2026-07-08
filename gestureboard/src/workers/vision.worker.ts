import { HandTracker } from '../handTracking/HandTracker';
import { GestureEngine } from '../gestureRecognition/GestureEngine';

const handTracker = new HandTracker();
const gestureEngine = new GestureEngine();

let isTracking = false;
let lastVideoTime = -1;
let offscreenCanvas: OffscreenCanvas | null = null;
let ctx: OffscreenCanvasRenderingContext2D | null = null;

self.onmessage = async (e) => {
  const { type, payload } = e.data;

  if (type === 'INIT') {
    await handTracker.initialize();

    if (payload.canvas) {
      offscreenCanvas = payload.canvas;
      ctx = offscreenCanvas!.getContext('2d', { willReadFrequently: true });
    }

    self.postMessage({ type: 'INITIALIZED' });
  } else if (type === 'START') {
    isTracking = true;
  } else if (type === 'STOP') {
    isTracking = false;
  } else if (type === 'PROCESS_FRAME') {
    if (!isTracking || !handTracker) return;

    const { imageBitmap, timestamp } = payload;

    // Create an offscreen canvas to process the imageBitmap as MediaPipe requires an image/video source
    // In workers, imageBitmap is usually enough if we pass it correctly. Let's assume we use ImageBitmap.

    // Actually, detectForVideo expects HTMLVideoElement, HTMLImageElement, or HTMLCanvasElement.
    // In a worker, we might need to use an OffscreenCanvas if MediaPipe accepts it, or just use the bitmap.
    // MediaPipe Web API support in workers can be tricky. Let's draw to offscreen canvas.
    if (offscreenCanvas && ctx && imageBitmap) {
        ctx.drawImage(imageBitmap, 0, 0, offscreenCanvas.width, offscreenCanvas.height);

        try {
            // Note: MediaPipe might not support OffscreenCanvas out of the box in all versions.
            // If we hit issues, we might need to move this back to the main thread or use an ImageBitmap directly if supported.
            // We cast to any here to bypass strict typing if needed, assuming the lib handles it.
            const results = handTracker.detect(offscreenCanvas as any, timestamp);

            if (results && results.landmarks) {
               const gestures = gestureEngine.processLandmarks(results.landmarks);
               self.postMessage({ type: 'RESULTS', payload: { landmarks: results.landmarks, gestures, timestamp } });
            }
        } catch (err) {
            console.error("Worker detection error:", err);
        }
    }

    // Close the bitmap to free memory
    if (imageBitmap) {
      imageBitmap.close();
    }
  }
};
