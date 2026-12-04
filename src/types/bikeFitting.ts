export interface Point2D {
  x: number;
  y: number;
}

export type JointName = 
  | 'shoulder'
  | 'elbow'
  | 'wrist'
  | 'hip'
  | 'knee'
  | 'ankle'
  | 'heel'
  | 'toe'
  | 'ear';

export interface LandmarkPoints {
  shoulder: Point2D;
  elbow: Point2D;
  wrist: Point2D;
  hip: Point2D;
  knee: Point2D;
  ankle: Point2D;
  heel?: Point2D;
  toe: Point2D;
  ear?: Point2D;
}

export type Side = 'left' | 'right';

export type CrankPosition = '6_oclock' | '3_oclock' | '12_oclock';

export type DisciplineType = 'road_endurance' | 'road_race' | 'triathlon_tt' | 'gravel_commute';

export interface AngleTargetRange {
  min: number;
  max: number;
  optimalMin: number;
  optimalMax: number;
  nameTh: string;
  nameEn: string;
  descriptionTh: string;
  descriptionEn: string;
}

export interface DisciplineConfig {
  id: DisciplineType;
  nameTh: string;
  nameEn: string;
  descTh: string;
  descEn: string;
  kneeAngle: AngleTargetRange;
  hipAngle: AngleTargetRange;
  backAngle: AngleTargetRange;
  elbowAngle: AngleTargetRange;
  shoulderAngle: AngleTargetRange;
  ankleAngle: AngleTargetRange;
}

export type AngleStatus = 'optimal' | 'warning' | 'danger';

export interface AngleCalculationResult {
  angle: number;
  targetRange: AngleTargetRange;
  status: AngleStatus;
  difference: number; // positive = too open/large, negative = too closed/small
  adviceTh: string[];
  adviceEn: string[];
  symptomTh: string[];
  symptomEn: string[];
}

export interface BikeFitResults {
  side: Side;
  crankPosition: CrankPosition;
  kneeAngle: AngleCalculationResult;       // Hip -> Knee -> Ankle
  hipAngle: AngleCalculationResult;        // Shoulder -> Hip -> Knee
  backAngle: AngleCalculationResult;       // Hip -> Shoulder relative to horizontal
  elbowAngle: AngleCalculationResult;      // Shoulder -> Elbow -> Wrist
  shoulderAngle: AngleCalculationResult;   // Hip -> Shoulder -> Elbow
  ankleAngle: AngleCalculationResult;      // Knee -> Ankle -> Toe
  kopsOffsetMm?: number;                  // Plumb line offset in estimated mm
}

export interface FitChecklistItem {
  id: string;
  titleTh: string;
  titleEn: string;
  category: 'saddle' | 'cockpit' | 'crank_cleat' | 'posture';
  status: 'good' | 'adjust' | 'check';
  recommendationTh: string;
  recommendationEn: string;
}

// ----------------------------------------------------
// Video & Dynamic Tracking Types
// ----------------------------------------------------
export interface VideoFrameData {
  timestamp: number; // in seconds
  kneeAngle: number;
  hipAngle: number;
  backAngle: number;
  elbowAngle: number;
  ankleAngle: number;
  landmarks: LandmarkPoints;
}

export interface DynamicPedalMetrics {
  cadenceRpm: number;
  maxKneeAngle: number;
  minKneeAngle: number;
  kneeRom: number;
  maxHipAngle: number;
  minHipAngle: number;
  bdcTimestamp: number; // Bottom dead center time
  tdcTimestamp: number; // Top dead center time
}

// ----------------------------------------------------
// Millimeter / Calibration Ruler Types
// ----------------------------------------------------
export interface CalibrationScale {
  isCalibrated: boolean;
  pointA: Point2D;
  pointB: Point2D;
  realMm: number;
  pixelsPerMm: number;
  referenceName: string;
}
