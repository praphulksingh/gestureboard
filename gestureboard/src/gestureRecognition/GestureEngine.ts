import { GestureType } from '../types';

export class GestureEngine {
  private lastGestures: GestureType[] = [];
  private smoothingWindow = 5;

  processLandmarks(landmarksArray: any[][]): GestureType[] {
    if (!landmarksArray || landmarksArray.length === 0) {
      return ['None'];
    }

    const gestures = landmarksArray.map(landmarks => this.detectGesture(landmarks));

    // Apply temporal smoothing for the primary hand (index 0)
    if (gestures.length > 0) {
       this.lastGestures.push(gestures[0]);
       if (this.lastGestures.length > this.smoothingWindow) {
           this.lastGestures.shift();
       }
       // Simple majority vote for smoothing
       gestures[0] = this.getSmoothedGesture();
    }

    return gestures;
  }

  private detectGesture(landmarks: any[]): GestureType {
    // MediaPipe Hand Landmarks:
    // 0: Wrist, 4: Thumb tip, 8: Index tip, 12: Middle tip, 16: Ring tip, 20: Pinky tip
    // 3: Thumb IP, 7: Index DIP, 11: Middle DIP, 15: Ring DIP, 19: Pinky DIP

    if (landmarks.length !== 21) return 'None';

    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];
    const middleTip = landmarks[12];
    const ringTip = landmarks[16];
    const pinkyTip = landmarks[20];

    const thumbMcp = landmarks[2];
    const indexMcp = landmarks[5];
    const middleMcp = landmarks[9];
    const ringMcp = landmarks[13];
    const pinkyMcp = landmarks[17];

    const isThumbUp = thumbTip.y < thumbMcp.y && thumbTip.y < indexTip.y;
    const isIndexUp = indexTip.y < indexMcp.y;
    const isMiddleUp = middleTip.y < middleMcp.y;
    const isRingUp = ringTip.y < ringMcp.y;
    const isPinkyUp = pinkyTip.y < pinkyMcp.y;

    // Distance function
    const dist = (p1: any, p2: any) => Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));

    // Pinch detection (Thumb + Index close together)
    const pinchDist = dist(thumbTip, indexTip);
    const isPinching = pinchDist < 0.05; // Threshold, needs calibration

    // Open Palm (All fingers up)
    if (isThumbUp && isIndexUp && isMiddleUp && isRingUp && isPinkyUp && !isPinching) {
      return 'OpenPalm';
    }

    // Closed Fist (All fingers down)
    if (!isIndexUp && !isMiddleUp && !isRingUp && !isPinkyUp) {
      return 'ClosedFist';
    }

    // Victory (Index and Middle up, others down)
    if (isIndexUp && isMiddleUp && !isRingUp && !isPinkyUp && !isPinching) {
      return 'Victory';
    }

    // Three Fingers (Index, Middle, Ring up)
    if (isIndexUp && isMiddleUp && isRingUp && !isPinkyUp && !isPinching) {
      return 'ThreeFingers';
    }

    // Pinch
    if (isPinching && !isMiddleUp && !isRingUp && !isPinkyUp) {
      return 'Pinch';
    }

    // Cursor Movement (Index up, others down)
    if (isIndexUp && !isMiddleUp && !isRingUp && !isPinkyUp && !isPinching) {
      return 'CursorMovement';
    }

    return 'None';
  }

  private getSmoothedGesture(): GestureType {
    if (this.lastGestures.length === 0) return 'None';

    const counts: Record<string, number> = {};
    let maxCount = 0;
    let mostFrequent: GestureType = 'None';

    for (const gesture of this.lastGestures) {
      counts[gesture] = (counts[gesture] || 0) + 1;
      if (counts[gesture] > maxCount) {
        maxCount = counts[gesture];
        mostFrequent = gesture;
      }
    }

    return mostFrequent;
  }
}
