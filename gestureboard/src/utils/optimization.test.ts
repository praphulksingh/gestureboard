import { describe, it, expect } from 'vitest';
import { optimizePoints, SpatialHash, OneEuroFilter } from './optimization';

describe('optimization utilities', () => {
  describe('optimizePoints', () => {
    it('should reduce points based on tolerance', () => {
      const points = [
        { x: 0, y: 0 },
        { x: 1, y: 1 }, // Too close
        { x: 5, y: 5 }, // Far enough from 0,0
        { x: 10, y: 10 }
      ];

      const optimized = optimizePoints(points, 2.0);
      expect(optimized.length).toBeLessThan(points.length);
      expect(optimized[0]).toEqual({ x: 0, y: 0 });
      expect(optimized[optimized.length - 1]).toEqual({ x: 10, y: 10 });
    });
  });

  describe('SpatialHash', () => {
    it('should insert and query elements', () => {
      const hash = new SpatialHash(10);
      const el: any = {
        id: '1',
        type: 'stroke',
        boundingBox: { minX: 0, minY: 0, maxX: 5, maxY: 5 }
      };
      hash.insert(el);

      const results = hash.query({ minX: 1, minY: 1, maxX: 4, maxY: 4 });
      expect(results).toContain(el);
    });
  });

  describe('OneEuroFilter', () => {
    it('should smooth values over time', () => {
      const filter = new OneEuroFilter();
      const val1 = filter.filter(10, 0.1);
      const val2 = filter.filter(20, 0.2);

      expect(val1).toBe(10);
      expect(val2).toBeGreaterThan(10);
      expect(val2).toBeLessThan(20);
    });
  });
});
