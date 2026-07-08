import { BoardElement, Point } from '../types';

export interface CanvasLayers {
  bgCanvas: HTMLCanvasElement;
  strokeCanvas: HTMLCanvasElement;
  previewCanvas: HTMLCanvasElement;
  cursorCanvas: HTMLCanvasElement;
}

export class DrawingEngine {
  private canvases: CanvasLayers;
  private ctx: {
    bg: CanvasRenderingContext2D;
    stroke: CanvasRenderingContext2D;
    preview: CanvasRenderingContext2D;
    cursor: CanvasRenderingContext2D;
  };

  private width = 0;
  private height = 0;

  private zoom = 1;
  private panX = 0;
  private panY = 0;

  constructor(canvases: CanvasLayers) {
    this.canvases = canvases;
    this.ctx = {
      bg: canvases.bgCanvas.getContext('2d')!,
      stroke: canvases.strokeCanvas.getContext('2d')!,
      preview: canvases.previewCanvas.getContext('2d')!,
      cursor: canvases.cursorCanvas.getContext('2d')!
    };
  }

  resize(width: number, height: number) {
    this.width = width;
    this.height = height;

    Object.values(this.canvases).forEach(canvas => {
      canvas.width = width * window.devicePixelRatio;
      canvas.height = height * window.devicePixelRatio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    });

    Object.values(this.ctx).forEach(context => {
      context.scale(window.devicePixelRatio, window.devicePixelRatio);
    });
  }

  setView(zoom: number, panX: number, panY: number) {
    this.zoom = zoom;
    this.panX = panX;
    this.panY = panY;
  }

  clear(contextType: keyof CanvasLayers) {
    const context = this.ctx[contextType === 'bgCanvas' ? 'bg' : contextType === 'strokeCanvas' ? 'stroke' : contextType === 'previewCanvas' ? 'preview' : 'cursor'];
    context.clearRect(0, 0, this.width, this.height);
  }

  renderElements(elements: BoardElement[]) {
    this.clear('strokeCanvas');
    const ctx = this.ctx.stroke;

    ctx.save();
    ctx.translate(this.panX, this.panY);
    ctx.scale(this.zoom, this.zoom);

    elements.forEach(el => {
      if (el.type === 'stroke') {
        this.renderStroke(ctx, el);
      } else if (el.type === 'shape') {
        this.renderShape(ctx, el);
      }
    });

    ctx.restore();
  }

  renderPreview(element: BoardElement) {
    const ctx = this.ctx.preview;
    ctx.save();
    ctx.translate(this.panX, this.panY);
    ctx.scale(this.zoom, this.zoom);

    if (element.type === 'stroke') {
      this.renderStroke(ctx, element);
    } else if (element.type === 'shape') {
      this.renderShape(ctx, element);
    }

    ctx.restore();
  }

  private renderStroke(ctx: CanvasRenderingContext2D, stroke: any) {
    if (stroke.points.length < 2) return;

    ctx.beginPath();
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = stroke.width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = stroke.opacity;

    // Simplistic rendering (could use bezier curves for smoothing)
    ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
    for (let i = 1; i < stroke.points.length; i++) {
        ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
    }
    ctx.stroke();
  }

  private renderShape(ctx: CanvasRenderingContext2D, shape: any) {
     if (shape.points.length < 2) return;

     ctx.beginPath();
     ctx.strokeStyle = shape.color;
     ctx.lineWidth = shape.width;
     ctx.globalAlpha = shape.opacity;
     if (shape.fillColor && shape.fillColor !== 'transparent') {
         ctx.fillStyle = shape.fillColor;
     }

     const start = shape.points[0];
     const end = shape.points[shape.points.length - 1];

     if (shape.shapeType === 'rectangle') {
         const width = end.x - start.x;
         const height = end.y - start.y;
         ctx.rect(start.x, start.y, width, height);
     } else if (shape.shapeType === 'circle') {
         const radius = Math.sqrt(Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2));
         ctx.arc(start.x, start.y, radius, 0, Math.PI * 2);
     }

     if (shape.fillColor && shape.fillColor !== 'transparent') {
         ctx.fill();
     }
     ctx.stroke();
  }

  renderCursor(x: number, y: number, state: 'normal' | 'drawing' | 'erasing') {
    this.clear('cursorCanvas');
    const ctx = this.ctx.cursor;

    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fillStyle = state === 'drawing' ? 'rgba(0, 0, 255, 0.5)' : state === 'erasing' ? 'rgba(255, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.5)';
    ctx.fill();
  }
}
