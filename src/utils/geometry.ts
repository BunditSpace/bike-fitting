import { Point2D, CalibrationScale } from '../types/bikeFitting';

/**
 * Calculate the interior angle at point B formed by segments BA and BC in degrees (0 - 180)
 */
export function calculateAngle(pointA: Point2D, pointB: Point2D, pointC: Point2D): number {
  const v1 = { x: pointA.x - pointB.x, y: pointA.y - pointB.y };
  const v2 = { x: pointC.x - pointB.x, y: pointC.y - pointB.y };

  const dot = v1.x * v2.x + v1.y * v2.y;
  const mag1 = Math.sqrt(v1.x * v1.x + v1.y * v1.y);
  const mag2 = Math.sqrt(v2.x * v2.x + v2.y * v2.y);

  if (mag1 === 0 || mag2 === 0) return 0;

  let cosAngle = dot / (mag1 * mag2);
  cosAngle = Math.max(-1, Math.min(1, cosAngle));

  const radians = Math.acos(cosAngle);
  return Math.round((radians * 180 / Math.PI) * 10) / 10;
}

/**
 * Calculate angle of line relative to horizontal plane (ground) in degrees
 */
export function calculateAngleToHorizontal(pStart: Point2D, pEnd: Point2D): number {
  const dx = Math.abs(pEnd.x - pStart.x);
  const dy = Math.abs(pEnd.y - pStart.y);
  const rad = Math.atan2(dy, dx);
  return Math.round((rad * 180 / Math.PI) * 10) / 10;
}

/**
 * Euclidean distance between two points in pixels
 */
export function distance(p1: Point2D, p2: Point2D): number {
  const dx = p1.x - p2.x;
  const dy = p1.y - p2.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Convert pixel distance to millimeters using calibration scale
 */
export function pixelsToMm(pixelDist: number, scale?: CalibrationScale): number | null {
  if (!scale || !scale.isCalibrated || scale.pixelsPerMm <= 0) return null;
  return Math.round(pixelDist / scale.pixelsPerMm);
}

/**
 * Distance between two points in millimeters (if calibrated)
 */
export function distanceInMm(p1: Point2D, p2: Point2D, scale?: CalibrationScale): number | null {
  const px = distance(p1, p2);
  return pixelsToMm(px, scale);
}

/**
 * Interpolate point along segment
 */
export function lerp(p1: Point2D, p2: Point2D, t: number): Point2D {
  return {
    x: p1.x + (p2.x - p1.x) * t,
    y: p1.y + (p2.y - p1.y) * t,
  };
}

/**
 * Get arc angles (startAngle, endAngle) for canvas arc drawing between vector B->A and B->C
 */
export function getArcAngles(pointA: Point2D, pointB: Point2D, pointC: Point2D): {
  startAngle: number;
  endAngle: number;
  counterClockwise: boolean;
  midAngle: number;
} {
  const angleA = Math.atan2(pointA.y - pointB.y, pointA.x - pointB.x);
  const angleC = Math.atan2(pointC.y - pointB.y, pointC.x - pointB.x);

  let diff = angleC - angleA;
  while (diff < -Math.PI) diff += 2 * Math.PI;
  while (diff > Math.PI) diff -= 2 * Math.PI;

  const counterClockwise = diff < 0;
  const midAngle = angleA + diff / 2;

  return {
    startAngle: angleA,
    endAngle: angleC,
    counterClockwise,
    midAngle
  };
}
