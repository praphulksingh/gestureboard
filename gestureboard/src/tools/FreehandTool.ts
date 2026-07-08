import { Stroke, Point, BoundingBox } from '../types';

export class FreehandTool {
  private currentStroke: Stroke | null = null;
  private currentPoints: Point[] = [];

  start(point: Point, color: string, width: number, opacity: number, layerId: string): Stroke {
    this.currentPoints = [point];
    this.currentStroke = {
      id: crypto.randomUUID(),
      type: 'stroke',
      timestamp: Date.now(),
      color,
      opacity,
      brushType: 'smooth',
      width,
      points: [...this.currentPoints],
      boundingBox: this.calculateBoundingBox(this.currentPoints),
      layerId,
    };
    return this.currentStroke;
  }

  move(point: Point): Stroke | null {
    if (!this.currentStroke) return null;

    this.currentPoints.push(point);
    this.currentStroke.points = [...this.currentPoints];
    this.currentStroke.boundingBox = this.calculateBoundingBox(this.currentPoints);
    return this.currentStroke;
  }

  end(): Stroke | null {
    const finalStroke = this.currentStroke;
    this.currentStroke = null;
    this.currentPoints = [];
    return finalStroke;
  }

  private calculateBoundingBox(points: Point[]): BoundingBox {
    if (points.length === 0) {
      return { minX: 0, minY: 0, maxX: 0, maxY: 0 };
    }
    let minX = points[0].x;
    let minY = points[0].y;
    let maxX = points[0].x;
    let maxY = points[0].y;

    for (let i = 1; i < points.length; i++) {
      if (points[i].x < minX) minX = points[i].x;
      if (points[i].y < minY) minY = points[i].y;
      if (points[i].x > maxX) maxX = points[i].x;
      if (points[i].y > maxY) maxY = points[i].y;
    }

    return { minX, minY, maxX, maxY };
  }
}
