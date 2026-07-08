import { Point, BoardElement, BoundingBox } from '../types';

export const optimizePoints = (points: Point[], tolerance = 2.0): Point[] => {
  if (points.length <= 2) return points;

  // Simple Douglas-Peucker point reduction could be implemented here
  // For now, simple distance-based filtering
  const optimized: Point[] = [points[0]];
  let lastPoint = points[0];

  for (let i = 1; i < points.length - 1; i++) {
    const point = points[i];
    const dx = point.x - lastPoint.x;
    const dy = point.y - lastPoint.y;
    const distSq = dx * dx + dy * dy;

    if (distSq > tolerance * tolerance) {
      optimized.push(point);
      lastPoint = point;
    }
  }

  optimized.push(points[points.length - 1]);
  return optimized;
};

// Simple 1D spatial hash for optimization
export class SpatialHash {
  private cellSize: number;
  private cells: Map<string, BoardElement[]>;

  constructor(cellSize = 100) {
    this.cellSize = cellSize;
    this.cells = new Map();
  }

  clear() {
    this.cells.clear();
  }

  private getHash(x: number, y: number): string {
    return `${Math.floor(x / this.cellSize)},${Math.floor(y / this.cellSize)}`;
  }

  insert(element: BoardElement) {
    const { minX, minY, maxX, maxY } = element.boundingBox;

    const startX = Math.floor(minX / this.cellSize);
    const endX = Math.floor(maxX / this.cellSize);
    const startY = Math.floor(minY / this.cellSize);
    const endY = Math.floor(maxY / this.cellSize);

    for (let x = startX; x <= endX; x++) {
      for (let y = startY; y <= endY; y++) {
        const hash = `${x},${y}`;
        if (!this.cells.has(hash)) {
          this.cells.set(hash, []);
        }
        this.cells.get(hash)!.push(element);
      }
    }
  }

  query(box: BoundingBox): BoardElement[] {
    const startX = Math.floor(box.minX / this.cellSize);
    const endX = Math.floor(box.maxX / this.cellSize);
    const startY = Math.floor(box.minY / this.cellSize);
    const endY = Math.floor(box.maxY / this.cellSize);

    const result = new Set<BoardElement>();

    for (let x = startX; x <= endX; x++) {
      for (let y = startY; y <= endY; y++) {
        const hash = `${x},${y}`;
        const cell = this.cells.get(hash);
        if (cell) {
          cell.forEach(el => result.add(el));
        }
      }
    }

    return Array.from(result);
  }
}

// 1 Euro Filter for gesture smoothing
export class OneEuroFilter {
  private minCutoff: number;
  private beta: number;
  private dCutoff: number;
  private xPrev: number | null = null;
  private dxPrev: number | null = null;
  private tPrev: number | null = null;

  constructor(minCutoff = 1.0, beta = 0.0, dCutoff = 1.0) {
    this.minCutoff = minCutoff;
    this.beta = beta;
    this.dCutoff = dCutoff;
  }

  private smoothingFactor(te: number, cutoff: number) {
    const r = 2 * Math.PI * cutoff * te;
    return r / (r + 1);
  }

  filter(x: number, t: number): number {
    if (this.tPrev === null || this.xPrev === null || this.dxPrev === null) {
      this.xPrev = x;
      this.dxPrev = 0;
      this.tPrev = t;
      return x;
    }

    const te = t - this.tPrev;
    if (te <= 0) return x;

    const adelta = this.smoothingFactor(te, this.dCutoff);
    const dx = (x - this.xPrev) / te;
    const dxHats = (adelta * dx) + ((1 - adelta) * this.dxPrev);

    const cutoff = this.minCutoff + (this.beta * Math.abs(dxHats));
    const alpha = this.smoothingFactor(te, cutoff);
    const xHats = (alpha * x) + ((1 - alpha) * this.xPrev);

    this.xPrev = xHats;
    this.dxPrev = dxHats;
    this.tPrev = t;

    return xHats;
  }
}
