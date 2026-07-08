import { Shape, ShapeType, Point, BoundingBox } from '../types';

export class ShapeTool {
  private currentShape: Shape | null = null;
  private startPoint: Point | null = null;

  start(point: Point, shapeType: ShapeType, color: string, fillColor: string, width: number, opacity: number, layerId: string): Shape {
    this.startPoint = point;
    this.currentShape = {
      id: crypto.randomUUID(),
      type: 'shape',
      shapeType,
      timestamp: Date.now(),
      color,
      fillColor,
      opacity,
      width,
      lineStyle: 'solid',
      points: [point, point], // Start and current end
      boundingBox: this.calculateBoundingBox([point, point]),
      layerId,
    };
    return this.currentShape;
  }

  move(point: Point): Shape | null {
    if (!this.currentShape || !this.startPoint) return null;

    this.currentShape.points = [this.startPoint, point];
    this.currentShape.boundingBox = this.calculateBoundingBox(this.currentShape.points);
    return this.currentShape;
  }

  end(): Shape | null {
    const finalShape = this.currentShape;
    this.currentShape = null;
    this.startPoint = null;
    return finalShape;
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
