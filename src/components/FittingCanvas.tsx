import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  LandmarkPoints,
  Point2D,
  JointName,
  BikeFitResults,
  Side,
  CrankPosition,
  CalibrationScale,
  DisciplineType
} from '../types/bikeFitting';
import { distance, getArcAngles } from '../utils/geometry';
import { computeOptimalTargetLandmarks } from '../utils/bikeFitting';
import { computeAdjustments } from './SaddleAdjustmentVisualizer';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Download,
  Layers,
  Ruler,
  Lock,
  Unlock,
  Compass,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Hand,
  FileDown
} from 'lucide-react';

interface FittingCanvasProps {
  image: HTMLImageElement | null;
  landmarks: LandmarkPoints;
  results: BikeFitResults;
  side: Side;
  crankPosition: CrankPosition;
  discipline: DisciplineType;
  scale: CalibrationScale;
  onLandmarksChange: (updated: LandmarkPoints) => void;
  onSideChange: (side: Side) => void;
  onCrankPositionChange: (pos: CrankPosition) => void;
  onScaleChange: (scale: CalibrationScale) => void;
  onOpenCalibrationModal: () => void;
  onExportData?: (imageDataUrl: string) => void;
}

export interface CanvasLayerOptions {
  showSkeleton: boolean;
  showTargetGuide: boolean;
  showAngleArcs: boolean;
  showAngleLabels: boolean;
  showPlumbLine: boolean;
  showGuidelinesOverlay: boolean;
  showMagnifier: boolean;
  showRuler: boolean;
  showHudOverlay: boolean;
}

export const FittingCanvas: React.FC<FittingCanvasProps> = ({
  image,
  landmarks,
  results,
  side,
  crankPosition,
  discipline,
  scale,
  onLandmarksChange,
  onSideChange,
  onCrankPositionChange,
  onScaleChange,
  onOpenCalibrationModal,
  onExportData
}) => {
  const { t, i18n } = useTranslation();
  const isThai = i18n.language.startsWith('th');
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Layer toggles
  const [layers, setLayers] = useState<CanvasLayerOptions>({
    showSkeleton: true,
    showTargetGuide: true,
    showAngleArcs: true,
    showAngleLabels: true,
    showPlumbLine: true,
    showGuidelinesOverlay: false,
    showMagnifier: true,
    showRuler: true,
    showHudOverlay: false
  });
  const [showLayerMenu, setShowLayerMenu] = useState(false);

  // Steady View Lock: Defaults to TRUE so the canvas/image never slips or scrolls when dragging points on mobile
  const [isLocked, setIsLocked] = useState<boolean>(true);

  // Zoom & Pan
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<Point2D>({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);

  // Dragging & Selection state for UI feedback
  const [activeJoint, setActiveJoint] = useState<JointName | null>(null);
  const [selectedJoint, setSelectedJoint] = useState<JointName>('knee');
  const [activeCaliber, setActiveCaliber] = useState<'A' | 'B' | null>(null);
  const [hoveredJoint, setHoveredJoint] = useState<JointName | null>(null);
  const [hoveredCaliber, setHoveredCaliber] = useState<'A' | 'B' | null>(null);

  // Synchronous refs for zero-latency mobile touch & pointer tracking (avoids React state closure delay)
  const activeJointRef = useRef<JointName | null>(null);
  const activeCaliberRef = useRef<'A' | 'B' | null>(null);
  const isPanningRef = useRef<boolean>(false);
  const panStartRef = useRef<Point2D>({ x: 0, y: 0 });
  const landmarksRef = useRef<LandmarkPoints>(landmarks);
  landmarksRef.current = landmarks;
  const scaleRef = useRef<CalibrationScale>(scale);
  scaleRef.current = scale;

  const mousePosRef = useRef<Point2D>({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);

  // Joint definitions for interaction
  const jointList: { key: JointName; labelKey: string; shortTh: string; shortEn: string; color: string }[] = [
    { key: 'shoulder', labelKey: 'canvas.joints.shoulder', shortTh: 'ไหล่', shortEn: 'Shoulder', color: '#38bdf8' },
    { key: 'elbow', labelKey: 'canvas.joints.elbow', shortTh: 'ศอก', shortEn: 'Elbow', color: '#06b6d4' },
    { key: 'wrist', labelKey: 'canvas.joints.wrist', shortTh: 'ข้อมือ', shortEn: 'Wrist', color: '#14b8a6' },
    { key: 'hip', labelKey: 'canvas.joints.hip', shortTh: 'สะโพก', shortEn: 'Hip', color: '#f59e0b' },
    { key: 'knee', labelKey: 'canvas.joints.knee', shortTh: 'หัวเข่า', shortEn: 'Knee', color: '#22c55e' },
    { key: 'ankle', labelKey: 'canvas.joints.ankle', shortTh: 'ข้อเท้า', shortEn: 'Ankle', color: '#10b981' },
    { key: 'toe', labelKey: 'canvas.joints.toe', shortTh: 'บันได', shortEn: 'Pedal', color: '#eab308' }
  ];

  // Compute centered pan offset so zooming in/out keeps the image centered in the canvas
  const getEffectivePan = useCallback((canvasW: number, canvasH: number): Point2D => {
    const centerOffsetX = (canvasW * (1 - zoom)) / 2;
    const centerOffsetY = (canvasH * (1 - zoom)) / 2;
    return {
      x: pan.x + centerOffsetX,
      y: pan.y + centerOffsetY
    };
  }, [pan, zoom]);

  // Stabilize canvas resolution based on container & image aspect ratio
  const updateCanvasDimensions = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || !image) return;

    const containerWidth = Math.floor(container.clientWidth - 8);
    const containerHeight = Math.floor(container.clientHeight - 8);
    if (containerWidth <= 0 || containerHeight <= 0) return;

    const imgAspect = image.naturalWidth / image.naturalHeight;
    let canvasW = containerWidth;
    let canvasH = Math.floor(containerWidth / imgAspect);

    if (canvasH > containerHeight) {
      canvasH = containerHeight;
      canvasW = Math.floor(containerHeight * imgAspect);
    }

    if (canvas.width !== canvasW || canvas.height !== canvasH) {
      canvas.width = canvasW;
      canvas.height = canvasH;
    }
  }, [image]);

  // Convert client (touch/mouse) coordinates to image natural pixel coordinates
  // Accounts for CSS scaling (rect.width vs canvas.width), pan, and zoom!
  const getCanvasCoords = useCallback((clientX: number, clientY: number): Point2D | null => {
    const canvas = canvasRef.current;
    if (!canvas || !image || canvas.width === 0 || canvas.height === 0) return null;

    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;

    // 1. Convert CSS client offset to internal canvas pixel space
    const cssToCanvasX = canvas.width / rect.width;
    const cssToCanvasY = canvas.height / rect.height;
    const cx = (clientX - rect.left) * cssToCanvasX;
    const cy = (clientY - rect.top) * cssToCanvasY;

    // 2. Undo pan & zoom in internal canvas space
    const effPan = getEffectivePan(canvas.width, canvas.height);
    const unzoomedX = (cx - effPan.x) / zoom;
    const unzoomedY = (cy - effPan.y) / zoom;

    // 3. Convert internal canvas space to image natural resolution
    const scaleX = image.naturalWidth / canvas.width;
    const scaleY = image.naturalHeight / canvas.height;

    return {
      x: unzoomedX * scaleX,
      y: unzoomedY * scaleY
    };
  }, [image, zoom, getEffectivePan]);

  // Convert image natural coordinate to CSS screen pixel offset relative to canvas top-left (rect.left, rect.top)
  const imageToCssScreen = useCallback((pt: Point2D): Point2D | null => {
    const canvas = canvasRef.current;
    if (!canvas || !image || canvas.width === 0 || canvas.height === 0) return null;

    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;

    const sx = canvas.width / image.naturalWidth;
    const sy = canvas.height / image.naturalHeight;

    const canvasX = pt.x * sx;
    const canvasY = pt.y * sy;
    const effPan = getEffectivePan(canvas.width, canvas.height);

    const internalX = canvasX * zoom + effPan.x;
    const internalY = canvasY * zoom + effPan.y;

    // Convert from internal canvas coordinates to CSS pixel coordinates on screen
    const canvasToCssX = rect.width / canvas.width;
    const canvasToCssY = rect.height / canvas.height;

    return {
      x: internalX * canvasToCssX,
      y: internalY * canvasToCssY
    };
  }, [image, zoom, getEffectivePan]);

  // Prevent native iOS/Android page scroll when touching and dragging inside the canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const preventTouchScroll = (e: TouchEvent) => {
      if (e.touches.length === 1 && (activeJointRef.current || activeCaliberRef.current || !isLocked)) {
        e.preventDefault();
      }
    };

    canvas.addEventListener('touchstart', preventTouchScroll, { passive: false });
    canvas.addEventListener('touchmove', preventTouchScroll, { passive: false });

    return () => {
      canvas.removeEventListener('touchstart', preventTouchScroll);
      canvas.removeEventListener('touchmove', preventTouchScroll);
    };
  }, [isLocked]);

  // Helper to draw a directional arrow on canvas
  const drawArrow = (
    ctx: CanvasRenderingContext2D,
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    color: string,
    lineWidth: number = 3
  ) => {
    const headLen = 9;
    const angle = Math.atan2(toY - fromY, toX - fromX);

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(toX, toY);
    ctx.lineTo(toX - headLen * Math.cos(angle - Math.PI / 6), toY - headLen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(toX - headLen * Math.cos(angle + Math.PI / 6), toY - headLen * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  // Main rendering loop
  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image || canvas.width === 0 || canvas.height === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const effPan = getEffectivePan(canvas.width, canvas.height);

    ctx.save();
    ctx.translate(effPan.x, effPan.y);
    ctx.scale(zoom, zoom);

    const sx = canvas.width / image.naturalWidth;
    const sy = canvas.height / image.naturalHeight;

    const toCanvas = (p: Point2D): Point2D => ({
      x: p.x * sx,
      y: p.y * sy
    });

    // 1. Draw Background Image
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

    const cp: Record<JointName, Point2D> = {
      shoulder: toCanvas(landmarks.shoulder),
      elbow: toCanvas(landmarks.elbow),
      wrist: toCanvas(landmarks.wrist),
      hip: toCanvas(landmarks.hip),
      knee: toCanvas(landmarks.knee),
      ankle: toCanvas(landmarks.ankle),
      heel: landmarks.heel ? toCanvas(landmarks.heel) : toCanvas(landmarks.ankle),
      toe: toCanvas(landmarks.toe),
      ear: landmarks.ear ? toCanvas(landmarks.ear) : toCanvas(landmarks.shoulder)
    };

    // Compute Optimal Target Ghost Landmarks & Adjustments
    const optimalLandmarks = computeOptimalTargetLandmarks(landmarks, discipline, side);
    const tp = {
      shoulder: toCanvas(optimalLandmarks.shoulder),
      elbow: toCanvas(optimalLandmarks.elbow),
      wrist: toCanvas(optimalLandmarks.wrist),
      hip: toCanvas(optimalLandmarks.hip),
      knee: toCanvas(optimalLandmarks.knee),
      ankle: toCanvas(optimalLandmarks.ankle),
      toe: toCanvas(optimalLandmarks.toe)
    };
    const adj = computeAdjustments(results);
    const dir = side === 'right' ? 1 : -1;

    // 2. Draw Angle Arcs / Wedges
    if (layers.showAngleArcs) {
      const drawAngleWedge = (
        pA: Point2D,
        pVertex: Point2D,
        pC: Point2D,
        radius: number,
        angleDeg: number,
        statusColor: string
      ) => {
        const { startAngle, endAngle, counterClockwise, midAngle } = getArcAngles(pA, pVertex, pC);

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(pVertex.x, pVertex.y);
        ctx.arc(pVertex.x, pVertex.y, radius, startAngle, endAngle, counterClockwise);
        ctx.closePath();
        ctx.fillStyle = `${statusColor}44`;
        ctx.fill();

        ctx.lineWidth = 2.5;
        ctx.strokeStyle = statusColor;
        ctx.stroke();

        if (layers.showAngleLabels) {
          const labelDist = radius * 0.7;
          const lx = pVertex.x + Math.cos(midAngle) * labelDist;
          const ly = pVertex.y + Math.sin(midAngle) * labelDist;

          ctx.font = 'bold 14px "JetBrains Mono", monospace';
          const text = `${angleDeg.toFixed(1)}°`;
          const textWidth = ctx.measureText(text).width;

          ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
          ctx.beginPath();
          ctx.roundRect(lx - textWidth / 2 - 6, ly - 11, textWidth + 12, 22, 6);
          ctx.fill();
          ctx.strokeStyle = statusColor;
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(text, lx, ly);
        }
        ctx.restore();
      };

      const getColor = (status: string) => {
        if (status === 'optimal') return '#22c55e';
        if (status === 'warning') return '#f59e0b';
        return '#ef4444';
      };

      const kneeRadius = Math.min(distance(cp.knee, cp.hip), distance(cp.knee, cp.ankle)) * 0.55;
      drawAngleWedge(
        cp.hip,
        cp.knee,
        cp.ankle,
        Math.max(45, Math.min(105, kneeRadius)),
        results.kneeAngle.angle,
        getColor(results.kneeAngle.status)
      );

      const hipRadius = Math.min(distance(cp.hip, cp.shoulder), distance(cp.hip, cp.knee)) * 0.45;
      drawAngleWedge(
        cp.shoulder,
        cp.hip,
        cp.knee,
        Math.max(38, Math.min(85, hipRadius)),
        results.hipAngle.angle,
        getColor(results.hipAngle.status)
      );

      const backRadius = Math.min(distance(cp.hip, cp.shoulder) * 0.35, 65);
      const horizontalRef: Point2D = {
        x: side === 'left' ? cp.hip.x - 100 : cp.hip.x + 100,
        y: cp.hip.y
      };
      drawAngleWedge(
        cp.shoulder,
        cp.hip,
        horizontalRef,
        backRadius,
        results.backAngle.angle,
        getColor(results.backAngle.status)
      );

      const elbowRadius = Math.min(distance(cp.elbow, cp.shoulder), distance(cp.elbow, cp.wrist)) * 0.5;
      drawAngleWedge(
        cp.shoulder,
        cp.elbow,
        cp.wrist,
        Math.max(28, Math.min(60, elbowRadius)),
        results.elbowAngle.angle,
        getColor(results.elbowAngle.status)
      );
    }

    // 2.5 Draw Optimal Target Guideline Skeleton & Saddle/Cockpit Directional Adjustment Visuals
    if (layers.showTargetGuide) {
      ctx.save();

      ctx.setLineDash([7, 5]);
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.85)';
      ctx.shadowColor = '#10b981';
      ctx.shadowBlur = 6;

      ctx.beginPath();
      ctx.moveTo(tp.hip.x, tp.hip.y);
      ctx.lineTo(tp.knee.x, tp.knee.y);
      ctx.lineTo(tp.ankle.x, tp.ankle.y);
      ctx.stroke();

      ctx.beginPath();
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.7)';
      ctx.moveTo(tp.hip.x, tp.hip.y);
      ctx.lineTo(tp.shoulder.x, tp.shoulder.y);
      ctx.lineTo(tp.elbow.x, tp.elbow.y);
      ctx.lineTo(tp.wrist.x, tp.wrist.y);
      ctx.stroke();

      ctx.setLineDash([]);

      [
        { pt: tp.hip },
        { pt: tp.knee },
        { pt: tp.shoulder },
        { pt: tp.wrist }
      ].forEach(tNode => {
        ctx.beginPath();
        ctx.arc(tNode.pt.x, tNode.pt.y, 7, 0, 2 * Math.PI);
        ctx.fillStyle = 'rgba(16, 185, 129, 0.25)';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#10b981';
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(tNode.pt.x, tNode.pt.y, 2.5, 0, 2 * Math.PI);
        ctx.fillStyle = '#34d399';
        ctx.fill();
      });

      // Optimal Knee Angle Target Sector Guideline (140° - 145°)
      const kneeTargetMinRad = (results.kneeAngle.targetRange.optimalMin * Math.PI) / 180;
      const kneeTargetMaxRad = (results.kneeAngle.targetRange.optimalMax * Math.PI) / 180;
      const baseKneeToAnkle = Math.atan2(cp.ankle.y - cp.knee.y, cp.ankle.x - cp.knee.x);
      const optStartRad = side === 'right' ? baseKneeToAnkle + kneeTargetMinRad : baseKneeToAnkle - kneeTargetMaxRad;
      const optEndRad = side === 'right' ? baseKneeToAnkle + kneeTargetMaxRad : baseKneeToAnkle - kneeTargetMinRad;
      const guideRadius = Math.max(55, Math.min(115, distance(cp.knee, cp.hip) * 0.65));

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cp.knee.x, cp.knee.y);
      ctx.arc(cp.knee.x, cp.knee.y, guideRadius, optStartRad, optEndRad, false);
      ctx.closePath();
      ctx.fillStyle = 'rgba(16, 185, 129, 0.28)';
      ctx.fill();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Saddle Adjustment Directional Arrows & Callout Pill at Hip/Saddle (cp.hip)
      const arrowLen = 36;
      if (adj.saddleVerticalDir === 'up') {
        drawArrow(ctx, cp.hip.x, cp.hip.y - 10, cp.hip.x, cp.hip.y - 10 - arrowLen, '#fbbf24', 3.5);
      } else if (adj.saddleVerticalDir === 'down') {
        drawArrow(ctx, cp.hip.x, cp.hip.y + 10, cp.hip.x, cp.hip.y + 10 + arrowLen, '#fbbf24', 3.5);
      }

      if (adj.saddleForeAftDir === 'forward') {
        drawArrow(ctx, cp.hip.x + dir * 10, cp.hip.y, cp.hip.x + dir * (10 + arrowLen), cp.hip.y, '#38bdf8', 3.5);
      } else if (adj.saddleForeAftDir === 'backward') {
        drawArrow(ctx, cp.hip.x - dir * 10, cp.hip.y, cp.hip.x - dir * (10 + arrowLen), cp.hip.y, '#38bdf8', 3.5);
      }

      const saddleParts: string[] = [];
      if (adj.saddleVerticalDir === 'up') {
        saddleParts.push(isThai ? `⬆️ ยกเบาะขึ้น +${adj.saddleVerticalMm} มม.` : `⬆️ Raise +${adj.saddleVerticalMm}mm`);
      } else if (adj.saddleVerticalDir === 'down') {
        saddleParts.push(isThai ? `⬇️ ลดเบาะลง ${adj.saddleVerticalMm} มม.` : `⬇️ Lower ${adj.saddleVerticalMm}mm`);
      }

      if (adj.saddleForeAftDir === 'forward') {
        saddleParts.push(isThai ? `➡️ เลื่อนเดินหน้า +${adj.saddleForeAftMm} มม.` : `➡️ Fwd +${adj.saddleForeAftMm}mm`);
      } else if (adj.saddleForeAftDir === 'backward') {
        saddleParts.push(isThai ? `⬅️ เลื่อนถอยหลัง ${adj.saddleForeAftMm} มม.` : `⬅️ Back ${adj.saddleForeAftMm}mm`);
      }

      const isSaddleOptimal = saddleParts.length === 0;
      const saddleBadgeText = isSaddleOptimal
        ? (isThai ? '✅ ตำแหน่งเบาะเหมาะสมแล้ว (140°-145°)' : '✅ Saddle Position Optimal')
        : `🎯 ${saddleParts.join(' | ')}`;

      ctx.font = 'bold 12px "Prompt", sans-serif';
      const sbWidth = ctx.measureText(saddleBadgeText).width;
      const badgeX = Math.max(12, Math.min(canvas.width - sbWidth - 24, cp.hip.x - sbWidth / 2));
      const badgeY = Math.max(48, cp.hip.y - 54);

      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.beginPath();
      ctx.roundRect(badgeX, badgeY, sbWidth + 16, 26, 8);
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = isSaddleOptimal ? '#22c55e' : '#f59e0b';
      ctx.stroke();

      ctx.fillStyle = isSaddleOptimal ? '#4ade80' : '#fde047';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(saddleBadgeText, badgeX + 8, badgeY + 13);

      // Handlebar / Cockpit Callout Badge near Wrist if needed
      const barParts: string[] = [];
      if (adj.barVerticalDir === 'up') {
        barParts.push(isThai ? `⬆️ ยกแฮนด์ +${adj.barVerticalMm} มม.` : `⬆️ Raise Bar +${adj.barVerticalMm}mm`);
      } else if (adj.barVerticalDir === 'down') {
        barParts.push(isThai ? `⬇️ กดแฮนด์ ${adj.barVerticalMm} มม.` : `⬇️ Lower Bar ${adj.barVerticalMm}mm`);
      }
      if (adj.barReachDir === 'shorter') {
        barParts.push(isThai ? `⬅️ ลดสเต็ม ${adj.barReachMm} มม.` : `⬅️ Shorter ${adj.barReachMm}mm`);
      } else if (adj.barReachDir === 'longer') {
        barParts.push(isThai ? `➡️ ยืดสเต็ม +${adj.barReachMm} มม.` : `➡️ Longer +${adj.barReachMm}mm`);
      }

      if (barParts.length > 0) {
        const barBadgeText = `🎯 ${barParts.join(' | ')}`;
        const bbWidth = ctx.measureText(barBadgeText).width;
        const bbx = Math.max(12, Math.min(canvas.width - bbWidth - 24, cp.wrist.x - bbWidth / 2));
        const bby = Math.min(canvas.height - 35, cp.wrist.y + 22);

        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.beginPath();
        ctx.roundRect(bbx, bby, bbWidth + 16, 24, 8);
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#38bdf8';
        ctx.stroke();

        ctx.fillStyle = '#7dd3fc';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(barBadgeText, bbx + 8, bby + 12);
      }

      ctx.restore();
    }

    // 3. Draw Current Rider Skeleton lines
    if (layers.showSkeleton) {
      ctx.save();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#38bdf8';
      ctx.shadowColor = '#0284c7';
      ctx.shadowBlur = 8;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      ctx.moveTo(cp.hip.x, cp.hip.y);
      ctx.lineTo(cp.shoulder.x, cp.shoulder.y);
      ctx.lineTo(cp.elbow.x, cp.elbow.y);
      ctx.lineTo(cp.wrist.x, cp.wrist.y);
      ctx.stroke();

      ctx.beginPath();
      ctx.strokeStyle = '#22c55e';
      ctx.shadowColor = '#16a34a';
      ctx.moveTo(cp.hip.x, cp.hip.y);
      ctx.lineTo(cp.knee.x, cp.knee.y);
      ctx.lineTo(cp.ankle.x, cp.ankle.y);
      ctx.lineTo(cp.toe.x, cp.toe.y);
      ctx.stroke();

      ctx.restore();
    }

    // 4. Draw KOPS Plumb Line + Target KOPS Plumb Line
    if (layers.showPlumbLine) {
      ctx.save();
      const topY = cp.knee.y - 35;
      const bottomY = Math.max(cp.toe.y + 30, cp.ankle.y + 50);

      if (layers.showTargetGuide && Math.abs(cp.knee.x - cp.toe.x) > 6) {
        ctx.beginPath();
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#10b981';
        ctx.moveTo(cp.toe.x, topY);
        ctx.lineTo(cp.toe.x, bottomY);
        ctx.stroke();

        const midPlumbY = (cp.knee.y + cp.toe.y) / 2;
        drawArrow(ctx, cp.knee.x, midPlumbY, cp.toe.x, midPlumbY, '#38bdf8', 2.5);
      }

      ctx.beginPath();
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#ffffff';
      ctx.shadowColor = '#000000';
      ctx.shadowBlur = 4;

      ctx.moveTo(cp.knee.x, topY);
      ctx.lineTo(cp.knee.x, bottomY);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(cp.knee.x, cp.knee.y, 8, 0, 2 * Math.PI);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cp.knee.x - 6, cp.knee.y - 6, 12, 12);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(cp.knee.x - 6, cp.knee.y - 6, 6, 6);
      ctx.fillRect(cp.knee.x, cp.knee.y, 6, 6);

      if (results.kopsOffsetMm !== undefined) {
        const offsetMm = results.kopsOffsetMm;
        const kopsText = `KOPS: ${offsetMm > 0 ? '+' : ''}${offsetMm} mm`;
        ctx.font = 'bold 11px "JetBrains Mono", monospace';
        const tw = ctx.measureText(kopsText).width;

        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.fillRect(cp.knee.x - tw / 2 - 6, bottomY + 4, tw + 12, 20);
        ctx.strokeStyle = Math.abs(offsetMm) <= 12 ? '#22c55e' : '#f59e0b';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cp.knee.x - tw / 2 - 6, bottomY + 4, tw + 12, 20);

        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(kopsText, cp.knee.x, bottomY + 14);
      }

      ctx.restore();
    }

    // 5. Draw Real-World Calibration Ruler & Scale Calipers
    if (layers.showRuler && scale.isCalibrated) {
      const pA = toCanvas(scale.pointA);
      const pB = toCanvas(scale.pointB);

      ctx.save();
      ctx.beginPath();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 2.5;
      ctx.moveTo(pA.x, pA.y);
      ctx.lineTo(pB.x, pB.y);
      ctx.stroke();

      [
        { pt: pA, key: 'A' as const, isHover: hoveredCaliber === 'A', isAct: activeCaliber === 'A' },
        { pt: pB, key: 'B' as const, isHover: hoveredCaliber === 'B', isAct: activeCaliber === 'B' }
      ].forEach(cap => {
        ctx.beginPath();
        ctx.arc(cap.pt.x, cap.pt.y, cap.isHover || cap.isAct ? 11 : 7, 0, 2 * Math.PI);
        ctx.fillStyle = '#eab308';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.fill();
        ctx.stroke();
      });

      const midX = (pA.x + pB.x) / 2;
      const midY = (pA.y + pB.y) / 2;
      const rulerLabel = `📏 ${scale.realMm} mm (${scale.realMm / 10} cm)`;
      ctx.font = 'bold 12px "JetBrains Mono", monospace';
      const rtw = ctx.measureText(rulerLabel).width;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.beginPath();
      ctx.roundRect(midX - rtw / 2 - 6, midY - 12, rtw + 12, 24, 6);
      ctx.fill();
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#fde047';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(rulerLabel, midX, midY);

      const scaleBarMm = 500;
      const scaleBarPx = scaleBarMm * scale.pixelsPerMm * sx;
      if (scaleBarPx > 20 && scaleBarPx < canvas.width * 0.6) {
        const sbX = 25;
        const sbY = canvas.height - 25;

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(sbX, sbY);
        ctx.lineTo(sbX + scaleBarPx, sbY);
        ctx.moveTo(sbX, sbY - 6);
        ctx.lineTo(sbX, sbY + 6);
        ctx.moveTo(sbX + scaleBarPx, sbY - 6);
        ctx.lineTo(sbX + scaleBarPx, sbY + 6);
        ctx.stroke();

        ctx.font = 'bold 11px "JetBrains Mono", monospace';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.fillText(`Scale: 50 cm (${scaleBarMm} mm)`, sbX + 5, sbY - 8);
      }

      ctx.restore();
    }

    // 6. Draw Draggable Joint Handles (Larger touch target ring on selected/active joint)
    jointList.forEach(joint => {
      const pt = cp[joint.key];
      const isHovered = hoveredJoint === joint.key;
      const isActive = activeJoint === joint.key;
      const isSelected = selectedJoint === joint.key;

      ctx.save();
      // Outer touch target halo
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, isActive ? 18 : isHovered || isSelected ? 15 : 10, 0, 2 * Math.PI);
      ctx.fillStyle = isActive
        ? 'rgba(34, 197, 94, 0.45)'
        : isHovered || isSelected
          ? 'rgba(255, 255, 255, 0.35)'
          : 'rgba(0, 0, 0, 0.35)';
      ctx.fill();

      if (isSelected && !isActive) {
        ctx.strokeStyle = joint.color;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 2]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Inner solid joint circle
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, isActive ? 10 : isHovered || isSelected ? 8.5 : 6.5, 0, 2 * Math.PI);
      ctx.fillStyle = joint.color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();

      if (isHovered || isActive || isSelected) {
        ctx.font = '600 12px "Prompt", sans-serif';
        const label = t(joint.labelKey);
        const textWidth = ctx.measureText(label).width;

        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.beginPath();
        ctx.roundRect(pt.x - textWidth / 2 - 8, pt.y - 34, textWidth + 16, 22, 6);
        ctx.fill();
        ctx.strokeStyle = joint.color;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, pt.x, pt.y - 23);
      }
      ctx.restore();
    });

    // 7. Draw Fit Guidelines Overlay
    if (layers.showGuidelinesOverlay) {
      ctx.save();
      const overlayX = canvas.width - 240;
      const overlayY = 30;

      ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
      ctx.beginPath();
      ctx.roundRect(overlayX, overlayY, 210, 42, 10);
      ctx.fill();
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.font = 'bold 16px "Prompt", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t('canvas.fitGuidelinesHeader'), overlayX + 105, overlayY + 21);

      const checklistTexts = [
        'Saddle Height',
        'Saddle Set Back and Tilt',
        'Cleat Set up',
        'Crank lengths',
        'Handlebar reach and drop',
        'Shifter Positions',
        'Bar angles',
        'Muscle Activation',
        'Temporary positions'
      ];

      ctx.font = '500 13px "Prompt", sans-serif';
      ctx.textAlign = 'left';
      ctx.shadowColor = '#000000';
      ctx.shadowBlur = 4;

      checklistTexts.forEach((item, idx) => {
        const itemY = overlayY + 65 + (idx * 26);
        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.arc(overlayX + 10, itemY, 3, 0, 2 * Math.PI);
        ctx.fill();

        ctx.fillStyle = '#f8fafc';
        ctx.fillText(item, overlayX + 22, itemY + 4);
      });

      ctx.restore();
    }

    ctx.restore();

    // 7.5 Draw HUD Overlay Cards (Compact Gauge Style)
    if (layers.showHudOverlay) {
      const cardW = Math.min(118, Math.max(88, canvas.width * 0.2));
      const cardH = 56;
      const gap = 8;
      const margin = 12;

      const hudItems = [
        { label: isThai ? 'ก้มลำตัว' : 'Torso', res: results.backAngle, x: margin, y: margin },
        { label: isThai ? 'หัวไหล่' : 'Shoulder', res: results.shoulderAngle, x: margin + cardW + gap, y: margin },
        { label: isThai ? 'สะโพก' : 'Hip', res: results.hipAngle, x: margin, y: margin + cardH + gap },
        { label: isThai ? 'ข้อเข่า' : 'Knee', res: results.kneeAngle, x: margin, y: margin + (cardH + gap) * 2 },
        { label: isThai ? 'ข้อเท้า' : 'Ankle', res: results.ankleAngle, x: margin, y: margin + (cardH + gap) * 3 }
      ];

      ctx.save();
      hudItems.forEach(({ label, res, x, y }) => {
        if (y + cardH > canvas.height - 8) return;

        // Card background
        ctx.fillStyle = 'rgba(12, 108, 128, 0.80)';
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(x, y, cardW, cardH, 10);
        ctx.fill();
        ctx.stroke();

        // Label
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '600 10px "Prompt", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(label, x + cardW / 2, y + 14);

        // Angle value
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 16px "JetBrains Mono", monospace';
        ctx.fillText(`${res.angle.toFixed(1)}°`, x + cardW / 2, y + 33);

        // Red-Yellow-Green-Yellow-Red gauge bar
        const barX = x + 8;
        const barY = y + 43;
        const barW = cardW - 16;
        const barH = 6;

        const span = res.targetRange.max - res.targetRange.min;
        const pct = Math.max(0, Math.min(1, (res.angle - res.targetRange.min) / span));
        const optStart = Math.max(0, Math.min(1, (res.targetRange.optimalMin - res.targetRange.min) / span));
        const optEnd = Math.max(0, Math.min(1, (res.targetRange.optimalMax - res.targetRange.min) / span));
        const warnL = Math.max(0, optStart - 0.12);
        const warnR = Math.min(1, optEnd + 0.12);

        const grad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
        grad.addColorStop(0, '#ef4444');
        grad.addColorStop(warnL, '#eab308');
        grad.addColorStop(optStart, '#10b981');
        grad.addColorStop(optEnd, '#10b981');
        grad.addColorStop(warnR, '#eab308');
        grad.addColorStop(1, '#ef4444');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(barX, barY, barW, barH, 3);
        ctx.fill();

        // Pointer triangle above bar
        const ptrX = barX + pct * barW;
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(ptrX, barY + 1);
        ctx.lineTo(ptrX - 4, barY - 5);
        ctx.lineTo(ptrX + 4, barY - 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
    }

    // 8. Draw Magnifying Loupe
    if (layers.showMagnifier && activeJoint && landmarks[activeJoint] && image) {
      const activePt = landmarks[activeJoint]!;
      const loupeRadius = 62;
      const loupeZoom = 2.2;
      const mPos = mousePosRef.current;
      const loupeX = mPos.x < 180 ? canvas.width - loupeRadius - 16 : loupeRadius + 16;
      const loupeY = loupeRadius + 50;

      ctx.save();
      ctx.beginPath();
      ctx.arc(loupeX, loupeY, loupeRadius, 0, 2 * Math.PI);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.clip();

      const sourceW = (loupeRadius * 2) / (loupeZoom * sx);
      const sourceH = (loupeRadius * 2) / (loupeZoom * sy);
      const sourceX = activePt.x - sourceW / 2;
      const sourceY = activePt.y - sourceH / 2;

      ctx.drawImage(
        image,
        sourceX, sourceY, sourceW, sourceH,
        loupeX - loupeRadius, loupeY - loupeRadius, loupeRadius * 2, loupeRadius * 2
      );

      ctx.beginPath();
      ctx.arc(loupeX, loupeY, 5, 0, 2 * Math.PI);
      ctx.fillStyle = '#ef4444';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(loupeX - 15, loupeY);
      ctx.lineTo(loupeX + 15, loupeY);
      ctx.moveTo(loupeX, loupeY - 15);
      ctx.lineTo(loupeX, loupeY + 15);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.arc(loupeX, loupeY, loupeRadius, 0, 2 * Math.PI);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.font = '600 11px "Prompt", sans-serif';
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(loupeX - 45, loupeY + loupeRadius - 16, 90, 16);
      ctx.fillStyle = '#38bdf8';
      ctx.textAlign = 'center';
      ctx.fillText(`${activeJoint.toUpperCase()} 2.2x`, loupeX, loupeY + loupeRadius - 4);
      ctx.restore();
    }

  }, [image, landmarks, results, side, discipline, scale, layers, zoom, getEffectivePan, activeJoint, selectedJoint, activeCaliber, hoveredJoint, hoveredCaliber, t, isThai]);

  // ResizeObserver to keep canvas fitted
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    updateCanvasDimensions();
    renderCanvas();

    const observer = new ResizeObserver(() => {
      updateCanvasDimensions();
      renderCanvas();
    });
    observer.observe(container);

    return () => observer.disconnect();
  }, [updateCanvasDimensions, renderCanvas]);

  // Request Animation Frame wrapper
  useEffect(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(renderCanvas);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [renderCanvas]);

  // Unified HTML5 Pointer Down (Works seamlessly across iOS Safari, Android Chrome, Tablet Stylus, and Desktop Mouse!)
  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;

    // Capture pointer so moving finger fast outside canvas bounds never drops the drag
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if synthetic
    }

    const rect = canvas.getBoundingClientRect();
    const pointerCss = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    mousePosRef.current = pointerCss;

    if (e.button === 1 || e.altKey) {
      isPanningRef.current = true;
      setIsPanning(true);
      panStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
      return;
    }

    // Generous hit radius on touch screens (48px CSS) vs desktop mouse (28px CSS)
    const isTouch = e.pointerType === 'touch' || e.pointerType === 'pen';
    const hitCssRadius = isTouch ? 48 : 28;

    // 1. Check ruler calipers A & B in CSS pixel space
    if (scaleRef.current.isCalibrated && layers.showRuler) {
      const scrA = imageToCssScreen(scaleRef.current.pointA);
      const scrB = imageToCssScreen(scaleRef.current.pointB);
      if (scrA && distance(pointerCss, scrA) < hitCssRadius) {
        activeCaliberRef.current = 'A';
        setActiveCaliber('A');
        return;
      }
      if (scrB && distance(pointerCss, scrB) < hitCssRadius) {
        activeCaliberRef.current = 'B';
        setActiveCaliber('B');
        return;
      }
    }

    // 2. Check joint markers in CSS pixel space (find closest joint)
    let closestKey: JointName | null = null;
    let minDist = hitCssRadius;

    jointList.forEach(({ key }) => {
      const pt = landmarksRef.current[key];
      if (pt) {
        const scrPt = imageToCssScreen(pt);
        if (scrPt) {
          const d = distance(pointerCss, scrPt);
          if (d < minDist) {
            minDist = d;
            closestKey = key;
          }
        }
      }
    });

    if (closestKey) {
      activeJointRef.current = closestKey;
      setActiveJoint(closestKey);
      setSelectedJoint(closestKey);
    } else if (!isLocked) {
      isPanningRef.current = true;
      setIsPanning(true);
      panStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
    }
  };

  // Unified HTML5 Pointer Move
  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;

    const rect = canvas.getBoundingClientRect();
    const curCss = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    mousePosRef.current = curCss;

    if (isPanningRef.current) {
      setPan({
        x: e.clientX - panStartRef.current.x,
        y: e.clientY - panStartRef.current.y
      });
      return;
    }

    const coords = getCanvasCoords(e.clientX, e.clientY);
    if (!coords) return;

    // Use synchronous ref so touchmove works on the very first frame without waiting for React state
    if (activeCaliberRef.current) {
      const newPt = {
        x: Math.max(0, Math.min(image.naturalWidth, coords.x)),
        y: Math.max(0, Math.min(image.naturalHeight, coords.y))
      };
      const curScale = scaleRef.current;
      const newA = activeCaliberRef.current === 'A' ? newPt : curScale.pointA;
      const newB = activeCaliberRef.current === 'B' ? newPt : curScale.pointB;
      const dPx = distance(newA, newB);

      onScaleChange({
        ...curScale,
        pointA: newA,
        pointB: newB,
        pixelsPerMm: dPx / curScale.realMm
      });
      return;
    }

    if (activeJointRef.current) {
      const jointKey = activeJointRef.current;
      onLandmarksChange({
        ...landmarksRef.current,
        [jointKey]: {
          x: Math.max(0, Math.min(image.naturalWidth, coords.x)),
          y: Math.max(0, Math.min(image.naturalHeight, coords.y))
        }
      });
      return;
    }

    // Hover feedback for mouse
    if (e.pointerType === 'mouse') {
      const hitCssRadius = 24;

      if (scaleRef.current.isCalibrated && layers.showRuler) {
        const scrA = imageToCssScreen(scaleRef.current.pointA);
        const scrB = imageToCssScreen(scaleRef.current.pointB);
        if (scrA && distance(curCss, scrA) < hitCssRadius) {
          setHoveredCaliber('A');
          return;
        }
        if (scrB && distance(curCss, scrB) < hitCssRadius) {
          setHoveredCaliber('B');
          return;
        }
        setHoveredCaliber(null);
      }

      let found: JointName | null = null;
      jointList.forEach(({ key }) => {
        const pt = landmarksRef.current[key];
        if (pt) {
          const scrPt = imageToCssScreen(pt);
          if (scrPt && distance(curCss, scrPt) < hitCssRadius) {
            found = key;
          }
        }
      });
      setHoveredJoint(found);
    }
  };

  // Unified HTML5 Pointer Up / Cancel
  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
    activeJointRef.current = null;
    activeCaliberRef.current = null;
    isPanningRef.current = false;
    setActiveJoint(null);
    setActiveCaliber(null);
    setIsPanning(false);
  };

  // Nudge currently selected joint by dx, dy pixels (super convenient on mobile screens!)
  const nudgeSelectedJoint = (dx: number, dy: number) => {
    if (!image || !selectedJoint) return;
    const cur = landmarks[selectedJoint];
    if (!cur) return;
    const step = Math.max(1.5, image.naturalWidth / 350);
    onLandmarksChange({
      ...landmarks,
      [selectedJoint]: {
        x: Math.max(0, Math.min(image.naturalWidth, cur.x + dx * step)),
        y: Math.max(0, Math.min(image.naturalHeight, cur.y + dy * step))
      }
    });
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.12 : 0.88;
    setZoom(prev => Math.max(0.6, Math.min(3.5, prev * zoomFactor)));
  };

  const handleExportImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = `bike-fitting-analysis-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png', 1.0);
    link.click();
  };

  const handleExportData = () => {
    const canvas = canvasRef.current;
    if (!canvas || !onExportData) return;
    onExportData(canvas.toDataURL('image/png', 1.0));
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-between bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl">
      {/* Top Floating Responsive Toolbar */}
      <div className="w-full z-20 flex items-center sm:flex-wrap gap-1 sm:gap-1.5 bg-slate-950/90 backdrop-blur-md px-2.5 sm:px-3 py-2 border-b border-slate-800/80 text-xs overflow-x-auto sm:overflow-visible no-scrollbar whitespace-nowrap select-none">
        {/* Side Indicator / Switch */}
        <div className="flex items-center gap-1 border-r border-slate-700/80 pr-1.5 sm:pr-2 flex-shrink-0">
          <span className="text-slate-400 hidden md:inline text-[11px]">{t('canvas.side')}</span>
          <button
            onClick={() => onSideChange('left')}
            className={`px-2 py-0.5 rounded-md font-medium transition text-xs whitespace-nowrap flex-shrink-0 ${side === 'left' ? 'bg-sky-600 text-white shadow' : 'text-slate-300 hover:text-white'
              }`}
            title={t('canvas.left')}
          >
            <span className="hidden sm:inline">ด้าน</span>ซ้าย
          </button>
          <button
            onClick={() => onSideChange('right')}
            className={`px-2 py-0.5 rounded-md font-medium transition text-xs whitespace-nowrap flex-shrink-0 ${side === 'right' ? 'bg-sky-600 text-white shadow' : 'text-slate-300 hover:text-white'
              }`}
            title={t('canvas.right')}
          >
            <span className="hidden sm:inline">ด้าน</span>ขวา
          </button>
        </div>

        {/* Crank Position Selector (6 / 3 / 12 o'clock) */}
        <div className="flex items-center gap-0.5 border-r border-slate-700/80 pr-1.5 sm:pr-2 flex-shrink-0">
          <span className="text-slate-400 hidden lg:inline text-[11px] mr-0.5">
            {isThai ? 'ขาจาน:' : 'Crank:'}
          </span>
          {(
            [
              { id: '6_oclock', labelTh: '6 น.', labelEn: '6h', titleTh: '6 นาฬิกา (BDC: วัดความสูงเบาะ)', titleEn: '6 o\'clock (BDC: Saddle Height)' },
              { id: '3_oclock', labelTh: '3 น.', labelEn: '3h', titleTh: '3 นาฬิกา (วัด KOPS เลื่อนเบาะ)', titleEn: '3 o\'clock (KOPS Fore/Aft)' },
              { id: '12_oclock', labelTh: '12 น.', labelEn: '12h', titleTh: '12 นาฬิกา (TDC: เช็กมุมพับสะโพก)', titleEn: '12 o\'clock (TDC: Hip Clearance)' }
            ] as const
          ).map(opt => (
            <button
              key={opt.id}
              onClick={() => onCrankPositionChange(opt.id)}
              title={isThai ? opt.titleTh : opt.titleEn}
              className={`px-1.5 py-0.5 rounded-md font-medium transition text-[11px] whitespace-nowrap flex-shrink-0 ${
                crankPosition === opt.id
                  ? 'bg-emerald-600 text-white shadow'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              {isThai ? opt.labelTh : opt.labelEn}
            </button>
          ))}
        </div>

        {/* Target Guideline Quick Toggle Button */}
        <button
          onClick={() => setLayers(prev => ({ ...prev, showTargetGuide: !prev.showTargetGuide }))}
          className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg text-xs font-semibold transition border flex-shrink-0 whitespace-nowrap ${layers.showTargetGuide
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-sm'
              : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
            }`}
          title={t('canvas.layerTargetGuide')}
        >
          <Compass className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
          <span>{isThai ? 'แนวทางปรับเบาะ' : 'Target Guide'}</span>
        </button>

        {/* Lock View Toggle Button (Anchor Image Steady) */}
        <button
          onClick={() => setIsLocked(!isLocked)}
          className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg text-xs font-semibold transition border flex-shrink-0 whitespace-nowrap ${isLocked
              ? 'bg-sky-500/20 text-sky-300 border-sky-500/40 shadow-sm'
              : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          title={isLocked ? t('canvas.unlockView') : t('canvas.lockView')}
        >
          {isLocked ? (
            <>
              <Lock className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
              <span>{t('canvas.lockView')}</span>
            </>
          ) : (
            <>
              <Unlock className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
              <span>{t('canvas.unlockView')}</span>
            </>
          )}
        </button>

        {/* Zoom Controls */}
        <div className="flex items-center gap-0.5 sm:gap-1 border-r border-slate-700/80 pr-1.5 sm:pr-2 flex-shrink-0">
          <button
            onClick={() => setZoom(z => Math.min(3.5, z + 0.15))}
            title={t('canvas.zoomIn')}
            className="p-1 hover:bg-slate-800 text-slate-300 hover:text-white rounded transition flex-shrink-0"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono text-slate-400 w-8 sm:w-10 text-center text-[11px] sm:text-xs flex-shrink-0">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => setZoom(z => Math.max(0.6, z - 0.15))}
            title={t('canvas.zoomOut')}
            className="p-1 hover:bg-slate-800 text-slate-300 hover:text-white rounded transition flex-shrink-0"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={resetView}
            title={t('canvas.resetView')}
            className="p-1 hover:bg-slate-800 text-slate-300 hover:text-white rounded transition flex-shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Ruler Calibration Button */}
        <button
          onClick={onOpenCalibrationModal}
          className={`flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg text-xs font-medium transition border flex-shrink-0 whitespace-nowrap ${scale.isCalibrated
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm'
              : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          title="Calibrate Scale (mm/cm)"
        >
          <Ruler className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
          <span>
            {scale.isCalibrated ? `${scale.realMm} mm` : (isThai ? 'เทียบสเกล' : 'Ruler')}
          </span>
        </button>

        {/* Layers dropdown toggle */}
        <div className="relative flex-shrink-0">
          <button
            onClick={() => setShowLayerMenu(!showLayerMenu)}
            className="flex items-center gap-1 px-2 sm:px-2.5 py-1 hover:bg-slate-800 text-slate-200 rounded-lg transition whitespace-nowrap"
            title={t('canvas.layers')}
          >
            <Layers className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
            <span className="hidden sm:inline">{t('canvas.layers')}</span>
          </button>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-1.5 ml-auto flex-shrink-0">
          <button
            onClick={handleExportImage}
            className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white font-medium px-2 sm:px-2.5 py-1 rounded-lg transition flex-shrink-0 whitespace-nowrap shadow"
            title={t('canvas.exportPng')}
          >
            <Download className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="hidden sm:inline">{t('canvas.exportPng')}</span>
            <span className="sm:hidden">PNG</span>
          </button>

          {onExportData && (
            <button
              onClick={handleExportData}
              className="flex items-center gap-1 bg-sky-600 hover:bg-sky-500 text-white font-medium px-2 sm:px-2.5 py-1 rounded-lg transition flex-shrink-0 whitespace-nowrap shadow"
              title={isThai ? 'ส่งออกรายงานเป็นรูปภาพ PNG (ภาพ + ข้อมูลวิเคราะห์)' : 'Export Full Report Image (PNG)'}
            >
              <FileDown className="w-3.5 h-3.5 flex-shrink-0" />
              <span>Export Report PNG</span>
            </button>
          )}
        </div>
      </div>

      {/* Layers Floating Menu Overlay */}
      {showLayerMenu && (
        <div className="absolute top-12 right-3 w-64 bg-slate-900/95 backdrop-blur-md border border-slate-700 rounded-2xl p-2.5 shadow-2xl z-30 space-y-1 text-slate-200">
          <div className="flex items-center justify-between px-1.5 pb-1 border-b border-slate-800 text-[11px] font-bold text-slate-400">
            <span>{t('canvas.layers')}</span>
            <button onClick={() => setShowLayerMenu(false)} className="text-slate-400 hover:text-white">✕</button>
          </div>
          <label className="flex items-center gap-2 p-1.5 hover:bg-slate-800 rounded-lg cursor-pointer text-xs">
            <input
              type="checkbox"
              checked={layers.showHudOverlay}
              onChange={e => setLayers({ ...layers, showHudOverlay: e.target.checked })}
              className="rounded accent-emerald-500"
            />
            <span className="whitespace-nowrap font-semibold text-sky-300">
              {isThai ? 'การ์ด HUD บนภาพ' : 'HUD Gauge Overlay'}
            </span>
          </label>
          <label className="flex items-center gap-2 p-1.5 hover:bg-slate-800 rounded-lg cursor-pointer text-xs">
            <input
              type="checkbox"
              checked={layers.showTargetGuide}
              onChange={e => setLayers({ ...layers, showTargetGuide: e.target.checked })}
              className="rounded accent-emerald-500"
            />
            <span className="whitespace-nowrap font-semibold text-emerald-300">{t('canvas.layerTargetGuide')}</span>
          </label>
          <label className="flex items-center gap-2 p-1.5 hover:bg-slate-800 rounded-lg cursor-pointer text-xs">
            <input
              type="checkbox"
              checked={layers.showAngleArcs}
              onChange={e => setLayers({ ...layers, showAngleArcs: e.target.checked })}
              className="rounded accent-emerald-500"
            />
            <span className="whitespace-nowrap">{t('canvas.layerArcs')}</span>
          </label>
          <label className="flex items-center gap-2 p-1.5 hover:bg-slate-800 rounded-lg cursor-pointer text-xs">
            <input
              type="checkbox"
              checked={layers.showAngleLabels}
              onChange={e => setLayers({ ...layers, showAngleLabels: e.target.checked })}
              className="rounded accent-emerald-500"
            />
            <span className="whitespace-nowrap">{t('canvas.layerLabels')}</span>
          </label>
          <label className="flex items-center gap-2 p-1.5 hover:bg-slate-800 rounded-lg cursor-pointer text-xs">
            <input
              type="checkbox"
              checked={layers.showSkeleton}
              onChange={e => setLayers({ ...layers, showSkeleton: e.target.checked })}
              className="rounded accent-emerald-500"
            />
            <span className="whitespace-nowrap">{t('canvas.layerSkeleton')}</span>
          </label>
          <label className="flex items-center gap-2 p-1.5 hover:bg-slate-800 rounded-lg cursor-pointer text-xs">
            <input
              type="checkbox"
              checked={layers.showPlumbLine}
              onChange={e => setLayers({ ...layers, showPlumbLine: e.target.checked })}
              className="rounded accent-emerald-500"
            />
            <span className="whitespace-nowrap">{t('canvas.layerPlumbLine')}</span>
          </label>
          <label className="flex items-center gap-2 p-1.5 hover:bg-slate-800 rounded-lg cursor-pointer text-xs">
            <input
              type="checkbox"
              checked={layers.showRuler}
              onChange={e => setLayers({ ...layers, showRuler: e.target.checked })}
              className="rounded accent-emerald-500"
            />
            <span className="whitespace-nowrap">{isThai ? 'ไม้บรรทัดมาตราส่วนจริง' : 'Millimeter Ruler'}</span>
          </label>
          <label className="flex items-center gap-2 p-1.5 hover:bg-slate-800 rounded-lg cursor-pointer text-xs">
            <input
              type="checkbox"
              checked={layers.showGuidelinesOverlay}
              onChange={e => setLayers({ ...layers, showGuidelinesOverlay: e.target.checked })}
              className="rounded accent-emerald-500"
            />
            <span className="whitespace-nowrap">{t('canvas.layerGuidelines')}</span>
          </label>
          <label className="flex items-center gap-2 p-1.5 hover:bg-slate-800 rounded-lg cursor-pointer text-xs">
            <input
              type="checkbox"
              checked={layers.showMagnifier}
              onChange={e => setLayers({ ...layers, showMagnifier: e.target.checked })}
              className="rounded accent-emerald-500"
            />
            <span className="whitespace-nowrap">{t('canvas.layerLoupe')}</span>
          </label>
        </div>
      )}

      {/* Interactive HTML5 Canvas Container */}
      <div
        ref={containerRef}
        className="relative flex-1 w-full flex items-center justify-center p-1 sm:p-2 select-none overflow-hidden min-h-[340px]"
        style={{ touchAction: 'none' }}
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handleCanvasPointerUp}
          onPointerCancel={handleCanvasPointerUp}
          onWheel={handleWheel}
          className="max-w-full max-h-full rounded-xl shadow-inner shadow-black/60 touch-none select-none"
          style={{
            cursor: activeCaliber ? 'crosshair' : activeJoint ? 'grabbing' : (hoveredJoint || hoveredCaliber) ? 'grab' : isPanning ? 'move' : isLocked ? 'crosshair' : 'default',
            touchAction: 'none',
            WebkitUserSelect: 'none',
            userSelect: 'none'
          }}
        />
      </div>

      {/* Bottom Mobile & Desktop Touch Bar: Quick Joint Picker + Fine-Tune D-Pad Nudge Controls */}
      <div className="w-full z-20 bg-slate-950/95 border-t border-slate-800/80 px-2.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs select-none">
        {/* Joint Selector Pills */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5 max-w-full">
          <span className="text-[11px] text-slate-400 flex items-center gap-1 mr-1 flex-shrink-0">
            <Hand className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">{isThai ? 'เลือกจุดข้อต่อ:' : 'Select Joint:'}</span>
          </span>
          {jointList.map(j => {
            const isSel = selectedJoint === j.key;
            return (
              <button
                key={j.key}
                onClick={() => setSelectedJoint(j.key)}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition flex items-center gap-1 flex-shrink-0 whitespace-nowrap border ${isSel
                    ? 'bg-slate-800 text-white border-emerald-500/60 shadow-sm'
                    : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
              >
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: j.color }} />
                <span>{isThai ? j.shortTh : j.shortEn}</span>
              </button>
            );
          })}
        </div>

        {/* Precision Nudge Buttons (◀ ▲ ▼ ▶) for 1-Tap Fine Adjustment on Mobile & Desktop */}
        <div className="flex items-center gap-1 ml-auto flex-shrink-0 bg-slate-900 px-2 py-1 rounded-xl border border-slate-800">
          <span className="text-[10px] text-slate-400 mr-1 hidden sm:inline">
            {isThai ? 'ขยับละเอียด:' : 'Nudge:'}
          </span>
          <button
            onClick={() => nudgeSelectedJoint(-1, 0)}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 active:bg-emerald-600 text-slate-200 rounded-lg transition"
            title="Move Left"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => nudgeSelectedJoint(0, -1)}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 active:bg-emerald-600 text-slate-200 rounded-lg transition"
            title="Move Up"
          >
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => nudgeSelectedJoint(0, 1)}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 active:bg-emerald-600 text-slate-200 rounded-lg transition"
            title="Move Down"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => nudgeSelectedJoint(1, 0)}
            className="p-1.5 bg-slate-800 hover:bg-slate-700 active:bg-emerald-600 text-slate-200 rounded-lg transition"
            title="Move Right"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
