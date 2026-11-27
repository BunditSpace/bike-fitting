import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision';
import { LandmarkPoints, Point2D, Side } from '../types/bikeFitting';

let poseLandmarkerInstance: PoseLandmarker | null = null;
let isInitializing = false;

/**
 * Initialize MediaPipe Pose Landmarker
 */
export async function initPoseLandmarker(): Promise<PoseLandmarker> {
  if (poseLandmarkerInstance) return poseLandmarkerInstance;
  if (isInitializing) {
    while (isInitializing) {
      await new Promise(r => setTimeout(r, 100));
    }
    if (poseLandmarkerInstance) return poseLandmarkerInstance;
  }

  isInitializing = true;
  try {
    // Try local wasm first, fallback to CDN
    let vision;
    try {
      vision = await FilesetResolver.forVisionTasks('/wasm');
    } catch (e) {
      console.warn('Local WASM failed, falling back to CDN:', e);
      vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
      );
    }

    poseLandmarkerInstance = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: '/models/pose_landmarker_lite.task',
        delegate: 'GPU'
      },
      runningMode: 'IMAGE',
      numPoses: 1,
      minPoseDetectionConfidence: 0.4,
      minPosePresenceConfidence: 0.4,
      minTrackingConfidence: 0.4
    });

    return poseLandmarkerInstance;
  } catch (err) {
    console.warn('GPU delegate failed or local model error, trying CPU/CDN fallback:', err);
    const vision = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
    );
    poseLandmarkerInstance = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task',
        delegate: 'CPU'
      },
      runningMode: 'IMAGE',
      numPoses: 1
    });
    return poseLandmarkerInstance;
  } finally {
    isInitializing = false;
  }
}

export interface DetectionResult {
  landmarks: LandmarkPoints;
  side: Side;
  rawConfidence: number;
}

/**
 * Detect rider landmarks on an image/canvas element
 */
export async function detectPose(
  imageElement: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement,
  imageWidth: number,
  imageHeight: number
): Promise<DetectionResult | null> {
  const landmarker = await initPoseLandmarker();
  const results = landmarker.detect(imageElement);

  if (!results.landmarks || results.landmarks.length === 0) {
    return null;
  }

  const rawLandmarks = results.landmarks[0];

  // Compare Left vs Right visibility / confidence to auto-detect side
  // Left: 11, 13, 15, 23, 25, 27, 31
  // Right: 12, 14, 16, 24, 26, 28, 32
  const leftScore = (
    (rawLandmarks[11]?.visibility ?? 0) +
    (rawLandmarks[13]?.visibility ?? 0) +
    (rawLandmarks[23]?.visibility ?? 0) +
    (rawLandmarks[25]?.visibility ?? 0) +
    (rawLandmarks[27]?.visibility ?? 0)
  ) / 5;

  const rightScore = (
    (rawLandmarks[12]?.visibility ?? 0) +
    (rawLandmarks[14]?.visibility ?? 0) +
    (rawLandmarks[24]?.visibility ?? 0) +
    (rawLandmarks[26]?.visibility ?? 0) +
    (rawLandmarks[28]?.visibility ?? 0)
  ) / 5;

  const side: Side = rightScore > leftScore ? 'right' : 'left';

  const mapPoint = (idx: number): Point2D => {
    const pt = rawLandmarks[idx];
    if (!pt) return { x: imageWidth * 0.5, y: imageHeight * 0.5 };
    return {
      x: pt.x * imageWidth,
      y: pt.y * imageHeight
    };
  };

  const isLeft = side === 'left';

  const landmarks: LandmarkPoints = {
    shoulder: mapPoint(isLeft ? 11 : 12),
    elbow: mapPoint(isLeft ? 13 : 14),
    wrist: mapPoint(isLeft ? 15 : 16),
    hip: mapPoint(isLeft ? 23 : 24),
    knee: mapPoint(isLeft ? 25 : 26),
    ankle: mapPoint(isLeft ? 27 : 28),
    heel: mapPoint(isLeft ? 29 : 30),
    toe: mapPoint(isLeft ? 31 : 32),
    ear: mapPoint(isLeft ? 7 : 8)
  };

  return {
    landmarks,
    side,
    rawConfidence: Math.max(leftScore, rightScore)
  };
}

/**
 * Default fallback landmarks in case auto-detection fails or user wants instant baseline
 */
export function getDefaultLandmarks(
  width: number,
  height: number,
  side: Side = 'right'
): LandmarkPoints {
  if (side === 'right') {
    // Rider facing right
    return {
      ear: { x: width * 0.53, y: height * 0.12 },
      shoulder: { x: width * 0.47, y: height * 0.19 },
      elbow: { x: width * 0.55, y: height * 0.35 },
      wrist: { x: width * 0.65, y: height * 0.45 },
      hip: { x: width * 0.34, y: height * 0.38 },
      knee: { x: width * 0.40, y: height * 0.60 },
      ankle: { x: width * 0.39, y: height * 0.85 },
      heel: { x: width * 0.35, y: height * 0.84 },
      toe: { x: width * 0.44, y: height * 0.90 }
    };
  } else {
    // Rider facing left
    return {
      ear: { x: width * 0.47, y: height * 0.12 },
      shoulder: { x: width * 0.53, y: height * 0.19 },
      elbow: { x: width * 0.45, y: height * 0.35 },
      wrist: { x: width * 0.35, y: height * 0.45 },
      hip: { x: width * 0.66, y: height * 0.38 },
      knee: { x: width * 0.60, y: height * 0.60 },
      ankle: { x: width * 0.61, y: height * 0.85 },
      heel: { x: width * 0.65, y: height * 0.84 },
      toe: { x: width * 0.56, y: height * 0.90 }
    };
  }
}

