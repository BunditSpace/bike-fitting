import React from 'react';
import { useTranslation } from 'react-i18next';
import { BikeFitResults, DisciplineConfig, Side } from '../types/bikeFitting';
import {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Sparkles,
  RotateCcw,
  Move
} from 'lucide-react';

interface SaddleAdjustmentVisualizerProps {
  results: BikeFitResults;
  config: DisciplineConfig;
  side: Side;
  onPreviewOptimal?: () => void;
  onRestoreOriginal?: () => void;
  isPreviewingOptimal?: boolean;
}

export interface AdjustmentCalculations {
  // Saddle Vertical: positive = raise UP, negative = lower DOWN
  saddleVerticalMm: number;
  saddleVerticalDir: 'up' | 'down' | 'optimal';
  // Saddle Horizontal: positive = move FORWARD, negative = move BACKWARD
  saddleForeAftMm: number;
  saddleForeAftDir: 'forward' | 'backward' | 'optimal';
  // Handlebar Vertical: positive = raise UP, negative = lower DOWN
  barVerticalMm: number;
  barVerticalDir: 'up' | 'down' | 'optimal';
  // Handlebar Reach: positive = longer reach, negative = shorter reach
  barReachMm: number;
  barReachDir: 'longer' | 'shorter' | 'optimal';
}

export function computeAdjustments(results: BikeFitResults): AdjustmentCalculations {
  // 1. Saddle Height from Knee Angle (target ~ 140-145 deg, ~2.5mm per deg)
  const knee = results.kneeAngle.angle;
  const kneeMin = results.kneeAngle.targetRange.optimalMin;
  const kneeMax = results.kneeAngle.targetRange.optimalMax;

  let saddleVerticalMm = 0;
  let saddleVerticalDir: 'up' | 'down' | 'optimal' = 'optimal';

  if (knee < kneeMin) {
    saddleVerticalMm = Math.max(5, Math.round((kneeMin - knee) * 2.5));
    saddleVerticalDir = 'up';
  } else if (knee > kneeMax) {
    saddleVerticalMm = -Math.max(5, Math.round((knee - kneeMax) * 2.5));
    saddleVerticalDir = 'down';
  }

  // 2. Saddle Fore/Aft from KOPS offset (positive kopsOffsetMm = knee ahead of pedal -> move saddle backward)
  const kops = results.kopsOffsetMm || 0;
  let saddleForeAftMm = 0;
  let saddleForeAftDir: 'forward' | 'backward' | 'optimal' = 'optimal';

  if (kops > 10) {
    // Knee is ahead of pedal spindle -> slide saddle BACKWARD
    saddleForeAftMm = -Math.min(40, Math.round(kops));
    saddleForeAftDir = 'backward';
  } else if (kops < -10) {
    // Knee is behind pedal spindle -> slide saddle FORWARD
    saddleForeAftMm = Math.min(40, Math.round(Math.abs(kops)));
    saddleForeAftDir = 'forward';
  }

  // 3. Handlebar Stack (Up/Down) from Torso/Back Angle & Hip Angle
  const back = results.backAngle.angle;
  const backMin = results.backAngle.targetRange.optimalMin;
  const backMax = results.backAngle.targetRange.optimalMax;
  let barVerticalMm = 0;
  let barVerticalDir: 'up' | 'down' | 'optimal' = 'optimal';

  if (back < backMin) {
    barVerticalMm = Math.max(10, Math.round((backMin - back) * 3));
    barVerticalDir = 'up';
  } else if (back > backMax) {
    barVerticalMm = -Math.max(10, Math.round((back - backMax) * 3));
    barVerticalDir = 'down';
  }

  // 4. Handlebar Reach (Shorter/Longer) from Elbow & Shoulder Angle
  const elbow = results.elbowAngle.angle;
  const elbowMin = results.elbowAngle.targetRange.optimalMin;
  const elbowMax = results.elbowAngle.targetRange.optimalMax;
  let barReachMm = 0;
  let barReachDir: 'longer' | 'shorter' | 'optimal' = 'optimal';

  if (elbow > elbowMax) {
    // Arms too straight/locked -> shorten reach
    barReachMm = -Math.max(10, Math.round((elbow - elbowMax) * 2));
    barReachDir = 'shorter';
  } else if (elbow < elbowMin) {
    // Arms too bent/cramped -> lengthen reach
    barReachMm = Math.max(10, Math.round((elbowMin - elbow) * 2));
    barReachDir = 'longer';
  }

  return {
    saddleVerticalMm,
    saddleVerticalDir,
    saddleForeAftMm,
    saddleForeAftDir,
    barVerticalMm,
    barVerticalDir,
    barReachMm,
    barReachDir
  };
}

export const SaddleAdjustmentVisualizer: React.FC<SaddleAdjustmentVisualizerProps> = ({
  results,
  side,
  onPreviewOptimal,
  onRestoreOriginal,
  isPreviewingOptimal
}) => {
  const { i18n } = useTranslation();
  const isThai = i18n.language.startsWith('th');

  const adj = computeAdjustments(results);

  // Calculate visual offset on the SVG grid (clamped to +/- 22px for visual clarity)
  // Remember: if rider faces 'right', FORWARD is +X (right), BACKWARD is -X (left).
  // If rider faces 'left', FORWARD is -X (left), BACKWARD is +X (right).
  const dirMultiplier = side === 'right' ? 1 : -1;

  // Target saddle shift relative to current saddle in SVG space
  const shiftY = adj.saddleVerticalDir === 'up'
    ? -Math.min(22, Math.max(10, Math.abs(adj.saddleVerticalMm) * 0.45))
    : adj.saddleVerticalDir === 'down'
      ? Math.min(22, Math.max(10, Math.abs(adj.saddleVerticalMm) * 0.45))
      : 0;

  const shiftX = adj.saddleForeAftDir === 'forward'
    ? dirMultiplier * Math.min(22, Math.max(10, Math.abs(adj.saddleForeAftMm) * 0.6))
    : adj.saddleForeAftDir === 'backward'
      ? -dirMultiplier * Math.min(22, Math.max(10, Math.abs(adj.saddleForeAftMm) * 0.6))
      : 0;

  const isSaddleAllGood = adj.saddleVerticalDir === 'optimal' && adj.saddleForeAftDir === 'optimal';
  const isCockpitAllGood = adj.barVerticalDir === 'optimal' && adj.barReachDir === 'optimal';

  return (
    <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-4">
      {/* Header & Interactive Preview Button */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Move className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <span>{isThai ? 'แผนภาพจำลองทิศทางการปรับเบาะและแฮนด์' : 'Visual Saddle & Cockpit Adjustment Guide'}</span>
            </h3>
            <p className="text-[11px] text-slate-400">
              {isThai
                ? 'เปรียบเทียบตำแหน่งปัจจุบัน กับแนวทางค่าที่เหมาะสม (Target Guideline)'
                : 'Visualizing direction and distance to move saddle & handlebars'}
            </p>
          </div>
        </div>

        {/* One-Click Preview Optimal Posture on Canvas */}
        {onPreviewOptimal && (
          <div className="flex items-center gap-1.5">
            {isPreviewingOptimal ? (
              <button
                onClick={onRestoreOriginal}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-xl text-xs font-semibold transition whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isThai ? 'คืนค่าจุดเดิม' : 'Restore Original'}</span>
              </button>
            ) : (
              <button
                onClick={onPreviewOptimal}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-semibold shadow-md transition whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isThai ? 'จำลองท่าที่เหมาะสมบนภาพ' : 'Simulate Optimal Fit'}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* 2-Column Visual Blueprint Cards: Saddle (Left) & Cockpit (Right) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* 1. SADDLE VISUALIZER (UP / DOWN / FORWARD / BACKWARD) */}
        <div className="bg-slate-950/90 border border-slate-800/90 rounded-xl p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              {isThai ? '1. แนวทางปรับเบาะ (Saddle)' : '1. Saddle Adjustment'}
            </span>
            <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
              {side === 'right'
                ? (isThai ? 'หันขวา ➔' : 'Facing Right ➔')
                : (isThai ? '⬅ หันซ้าย' : '⬅ Facing Left')}
            </span>
          </div>

          {/* Interactive SVG Saddle Coordinate Blueprint */}
          <div className="relative w-full h-44 bg-slate-900/70 rounded-xl border border-slate-800/80 flex items-center justify-center overflow-hidden my-1">
            <svg viewBox="0 0 240 165" className="w-full h-full">
              {/* Background Blueprint Grid */}
              <defs>
                <pattern id="fitGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(148, 163, 184, 0.08)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="240" height="165" fill="url(#fitGrid)" />

              {/* Crosshair Axes at Center (120, 85) */}
              <line x1="20" y1="85" x2="220" y2="85" stroke="rgba(148, 163, 184, 0.2)" strokeDasharray="3,3" strokeWidth="1" />
              <line x1="120" y1="15" x2="120" y2="155" stroke="rgba(148, 163, 184, 0.2)" strokeDasharray="3,3" strokeWidth="1" />

              {/* Direction Compass Labels on Grid Edges */}
              <text x="120" y="13" textAnchor="middle" fill="#94a3b8" fontSize="9" fontWeight="600">
                {isThai ? '⬆️ ยกเบาะขึ้น (UP)' : '⬆️ RAISE UP'}
              </text>
              <text x="120" y="160" textAnchor="middle" fill="#94a3b8" fontSize="9" fontWeight="600">
                {isThai ? '⬇️ ลดเบาะลง (DOWN)' : '⬇️ LOWER DOWN'}
              </text>
              <text x="12" y="82" textAnchor="start" fill="#94a3b8" fontSize="8.5" fontWeight="600">
                {side === 'right'
                  ? (isThai ? '⬅ ถอยหลัง' : '⬅ BACK')
                  : (isThai ? '⬅ เดินหน้า' : '⬅ FWD')}
              </text>
              <text x="228" y="82" textAnchor="end" fill="#94a3b8" fontSize="8.5" fontWeight="600">
                {side === 'right'
                  ? (isThai ? 'เดินหน้า ➔' : 'FWD ➔')
                  : (isThai ? 'ถอยหลัง ➔' : 'BACK ➔')}
              </text>

              {/* Seat Tube Reference Line */}
              <line
                x1={side === 'right' ? 105 : 135}
                y1="150"
                x2="120"
                y2="85"
                stroke="#475569"
                strokeWidth="5"
                strokeLinecap="round"
              />

              {/* CURRENT SADDLE (Ghost / Red or Amber if needs adjust) */}
              <g transform="translate(120, 85)" opacity={isSaddleAllGood ? 0.35 : 0.65}>
                {side === 'right' ? (
                  <path
                    d="M -26 -5 C -26 -11, -12 -10, 0 -7 C 14 -5, 26 -5, 28 -2 C 29 1, 20 3, 5 3 C -10 3, -26 4, -26 -5 Z"
                    fill={isSaddleAllGood ? '#10b981' : '#f59e0b'}
                    stroke="#ffffff"
                    strokeWidth="1"
                  />
                ) : (
                  <path
                    d="M 26 -5 C 26 -11, 12 -10, 0 -7 C -14 -5, -26 -5, -28 -2 C -29 1, -20 3, -5 3 C 10 3, 26 4, 26 -5 Z"
                    fill={isSaddleAllGood ? '#10b981' : '#f59e0b'}
                    stroke="#ffffff"
                    strokeWidth="1"
                  />
                )}
              </g>

              {/* TARGET OPTIMAL SADDLE (Glowing Emerald Green shifted by shiftX, shiftY) */}
              <g transform={`translate(${120 + shiftX}, ${85 + shiftY})`}>
                {/* Target Seatpost */}
                <line
                  x1="0"
                  y1="0"
                  x2={side === 'right' ? -8 : 8}
                  y2="35"
                  stroke="#22c55e"
                  strokeWidth="3.5"
                  strokeDasharray="3,2"
                />
                {side === 'right' ? (
                  <path
                    d="M -26 -5 C -26 -11, -12 -10, 0 -7 C 14 -5, 26 -5, 28 -2 C 29 1, 20 3, 5 3 C -10 3, -26 4, -26 -5 Z"
                    fill="rgba(34, 197, 94, 0.35)"
                    stroke="#22c55e"
                    strokeWidth="2.2"
                  />
                ) : (
                  <path
                    d="M 26 -5 C 26 -11, 12 -10, 0 -7 C -14 -5, -26 -5, -28 -2 C -29 1, -20 3, -5 3 C 10 3, 26 4, 26 -5 Z"
                    fill="rgba(34, 197, 94, 0.35)"
                    stroke="#22c55e"
                    strokeWidth="2.2"
                  />
                )}
                <circle cx="0" cy="-3" r="3.5" fill="#22c55e" stroke="#0f172a" strokeWidth="1.5" />
              </g>

              {/* Active Vector Arrow from Current (120,82) to Target */}
              {!isSaddleAllGood && (
                <g>
                  <line
                    x1="120"
                    y1="82"
                    x2={120 + shiftX}
                    y2={82 + shiftY}
                    stroke="#38bdf8"
                    strokeWidth="2.5"
                  />
                  <circle cx="120" cy="82" r="3" fill="#f59e0b" />
                </g>
              )}
            </svg>

            {/* Legend Badge inside diagram */}
            <div className="absolute bottom-1.5 right-2 flex items-center gap-2 text-[9px] bg-slate-950/85 px-2 py-0.5 rounded border border-slate-800">
              <span className="flex items-center gap-1 text-amber-400">
                <span className="w-2 h-2 rounded-full bg-amber-400 inline-block"></span>
                {isThai ? 'ปัจจุบัน' : 'Current'}
              </span>
              <span className="flex items-center gap-1 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span>
                {isThai ? 'เป้าหมาย' : 'Optimal'}
              </span>
            </div>
          </div>

          {/* 2 Directional Action Pills: Vertical (Up/Down) & Horizontal (Fore/Aft) */}
          <div className="grid grid-cols-2 gap-2 mt-2">
            {/* Vertical Pill */}
            <div
              className={`p-2 rounded-xl border text-xs flex items-center gap-2 ${
                adj.saddleVerticalDir === 'optimal'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-amber-500/15 border-amber-500/40 text-amber-200'
              }`}
            >
              {adj.saddleVerticalDir === 'up' && <ArrowUp className="w-4 h-4 text-amber-400 flex-shrink-0 animate-bounce" />}
              {adj.saddleVerticalDir === 'down' && <ArrowDown className="w-4 h-4 text-amber-400 flex-shrink-0 animate-bounce" />}
              {adj.saddleVerticalDir === 'optimal' && <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />}
              <div className="leading-tight">
                <div className="text-[10px] text-slate-400">{isThai ? 'ความสูง (ขึ้น/ลง)' : 'Height (Up/Down)'}</div>
                <div className="font-bold font-mono text-xs">
                  {adj.saddleVerticalDir === 'up' && (isThai ? `ยกขึ้น +${adj.saddleVerticalMm} มม.` : `Raise +${adj.saddleVerticalMm}mm`)}
                  {adj.saddleVerticalDir === 'down' && (isThai ? `ลดลง ${adj.saddleVerticalMm} มม.` : `Lower ${adj.saddleVerticalMm}mm`)}
                  {adj.saddleVerticalDir === 'optimal' && (isThai ? 'ความสูงพอดี' : 'Optimal')}
                </div>
              </div>
            </div>

            {/* Fore/Aft Pill */}
            <div
              className={`p-2 rounded-xl border text-xs flex items-center gap-2 ${
                adj.saddleForeAftDir === 'optimal'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-sky-500/15 border-sky-500/40 text-sky-200'
              }`}
            >
              {adj.saddleForeAftDir === 'forward' && <ArrowRight className="w-4 h-4 text-sky-400 flex-shrink-0" />}
              {adj.saddleForeAftDir === 'backward' && <ArrowLeft className="w-4 h-4 text-sky-400 flex-shrink-0" />}
              {adj.saddleForeAftDir === 'optimal' && <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />}
              <div className="leading-tight">
                <div className="text-[10px] text-slate-400">{isThai ? 'เดินหน้า/ถอยหลัง' : 'Fore / Aft'}</div>
                <div className="font-bold font-mono text-xs">
                  {adj.saddleForeAftDir === 'forward' && (isThai ? `เดินหน้า +${adj.saddleForeAftMm} มม.` : `Fwd +${adj.saddleForeAftMm}mm`)}
                  {adj.saddleForeAftDir === 'backward' && (isThai ? `ถอยหลัง ${adj.saddleForeAftMm} มม.` : `Back ${adj.saddleForeAftMm}mm`)}
                  {adj.saddleForeAftDir === 'optimal' && (isThai ? 'ระยะ KOPS พอดี' : 'Optimal KOPS')}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. COCKPIT / HANDLEBAR VISUALIZER (STACK & REACH) */}
        <div className="bg-slate-950/90 border border-slate-800/90 rounded-xl p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sky-400"></span>
              {isThai ? '2. แนวทางปรับแฮนด์/สเต็ม (Cockpit)' : '2. Handlebar & Stem Guide'}
            </span>
            <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
              Stack & Reach
            </span>
          </div>

          {/* Interactive SVG Handlebar & Stem Blueprint */}
          <div className="relative w-full h-44 bg-slate-900/70 rounded-xl border border-slate-800/80 flex items-center justify-center overflow-hidden my-1">
            <svg viewBox="0 0 240 165" className="w-full h-full">
              <rect width="240" height="165" fill="url(#fitGrid)" />

              {/* Crosshair Axes at Center (120, 85) */}
              <line x1="20" y1="85" x2="220" y2="85" stroke="rgba(148, 163, 184, 0.2)" strokeDasharray="3,3" strokeWidth="1" />
              <line x1="120" y1="15" x2="120" y2="155" stroke="rgba(148, 163, 184, 0.2)" strokeDasharray="3,3" strokeWidth="1" />

              {/* Compass Labels */}
              <text x="120" y="13" textAnchor="middle" fill="#94a3b8" fontSize="9" fontWeight="600">
                {isThai ? '⬆️ รองแหวนเพิ่ม / ยกแฮนด์' : '⬆️ RAISE STACK'}
              </text>
              <text x="120" y="160" textAnchor="middle" fill="#94a3b8" fontSize="9" fontWeight="600">
                {isThai ? '⬇️ ลดแหวนรองคอ / กดแฮนด์' : '⬇️ LOWER STACK'}
              </text>
              <text x="12" y="82" textAnchor="start" fill="#94a3b8" fontSize="8.5" fontWeight="600">
                {side === 'right'
                  ? (isThai ? '⬅ ลดสเต็ม' : '⬅ SHORTER')
                  : (isThai ? '⬅ ยืดสเต็ม' : '⬅ LONGER')}
              </text>
              <text x="228" y="82" textAnchor="end" fill="#94a3b8" fontSize="8.5" fontWeight="600">
                {side === 'right'
                  ? (isThai ? 'ยืดสเต็ม ➔' : 'LONGER ➔')
                  : (isThai ? 'ลดสเต็ม ➔' : 'SHORTER ➔')}
              </text>

              {/* Steerer Tube & Stem Representation */}
              <line
                x1={side === 'right' ? 95 : 145}
                y1="145"
                x2={side === 'right' ? 108 : 132}
                y2="85"
                stroke="#475569"
                strokeWidth="5"
                strokeLinecap="round"
              />

              {/* Current Handlebar Drop Loop */}
              <g transform="translate(120, 85)" opacity={isCockpitAllGood ? 0.4 : 0.65}>
                {side === 'right' ? (
                  <path
                    d="M -12 0 L 10 -4 C 24 -4, 28 18, 12 22 L 2 22"
                    fill="none"
                    stroke={isCockpitAllGood ? '#10b981' : '#f59e0b'}
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                ) : (
                  <path
                    d="M 12 0 L -10 -4 C -24 -4, -28 18, -12 22 L -2 22"
                    fill="none"
                    stroke={isCockpitAllGood ? '#10b981' : '#f59e0b'}
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                )}
              </g>

              {/* Target Optimal Handlebar Position */}
              {(() => {
                const cShiftY = adj.barVerticalDir === 'up' ? -16 : adj.barVerticalDir === 'down' ? 16 : 0;
                const cShiftX = adj.barReachDir === 'longer'
                  ? dirMultiplier * 16
                  : adj.barReachDir === 'shorter'
                    ? -dirMultiplier * 16
                    : 0;

                return (
                  <g transform={`translate(${120 + cShiftX}, ${85 + cShiftY})`}>
                    {side === 'right' ? (
                      <path
                        d="M -12 0 L 10 -4 C 24 -4, 28 18, 12 22 L 2 22"
                        fill="none"
                        stroke="#22c55e"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                      />
                    ) : (
                      <path
                        d="M 12 0 L -10 -4 C -24 -4, -28 18, -12 22 L -2 22"
                        fill="none"
                        stroke="#22c55e"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                      />
                    )}
                    <circle cx={side === 'right' ? 12 : -12} cy="-4" r="4" fill="#22c55e" stroke="#0f172a" strokeWidth="1.5" />
                  </g>
                );
              })()}
            </svg>

            <div className="absolute bottom-1.5 right-2 flex items-center gap-2 text-[9px] bg-slate-950/85 px-2 py-0.5 rounded border border-slate-800">
              <span className="text-slate-400">
                {isThai ? `มุมก้ม: ${results.backAngle.angle}° | ศอก: ${results.elbowAngle.angle}°` : `Torso: ${results.backAngle.angle}° | Elbow: ${results.elbowAngle.angle}°`}
              </span>
            </div>
          </div>

          {/* 2 Directional Action Pills: Stack (Up/Down) & Reach (Shorter/Longer) */}
          <div className="grid grid-cols-2 gap-2 mt-2">
            {/* Bar Height (Stack) */}
            <div
              className={`p-2 rounded-xl border text-xs flex items-center gap-2 ${
                adj.barVerticalDir === 'optimal'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-amber-500/15 border-amber-500/40 text-amber-200'
              }`}
            >
              {adj.barVerticalDir === 'up' && <ArrowUp className="w-4 h-4 text-amber-400 flex-shrink-0" />}
              {adj.barVerticalDir === 'down' && <ArrowDown className="w-4 h-4 text-amber-400 flex-shrink-0" />}
              {adj.barVerticalDir === 'optimal' && <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />}
              <div className="leading-tight">
                <div className="text-[10px] text-slate-400">{isThai ? 'ความสูงแฮนด์ (Stack)' : 'Bar Height'}</div>
                <div className="font-bold font-mono text-xs">
                  {adj.barVerticalDir === 'up' && (isThai ? `ยกแฮนด์ +${adj.barVerticalMm} มม.` : `Raise +${adj.barVerticalMm}mm`)}
                  {adj.barVerticalDir === 'down' && (isThai ? `ลดแฮนด์ ${adj.barVerticalMm} มม.` : `Lower ${adj.barVerticalMm}mm`)}
                  {adj.barVerticalDir === 'optimal' && (isThai ? 'ความสูงพอดี' : 'Optimal')}
                </div>
              </div>
            </div>

            {/* Bar Reach */}
            <div
              className={`p-2 rounded-xl border text-xs flex items-center gap-2 ${
                adj.barReachDir === 'optimal'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-sky-500/15 border-sky-500/40 text-sky-200'
              }`}
            >
              {adj.barReachDir === 'longer' && <ArrowRight className="w-4 h-4 text-sky-400 flex-shrink-0" />}
              {adj.barReachDir === 'shorter' && <ArrowLeft className="w-4 h-4 text-sky-400 flex-shrink-0" />}
              {adj.barReachDir === 'optimal' && <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />}
              <div className="leading-tight">
                <div className="text-[10px] text-slate-400">{isThai ? 'ระยะเอื้อม (Reach)' : 'Stem Reach'}</div>
                <div className="font-bold font-mono text-xs">
                  {adj.barReachDir === 'longer' && (isThai ? `ยืดสเต็ม +${adj.barReachMm} มม.` : `Longer +${adj.barReachMm}mm`)}
                  {adj.barReachDir === 'shorter' && (isThai ? `ลดสเต็ม ${adj.barReachMm} มม.` : `Shorter ${adj.barReachMm}mm`)}
                  {adj.barReachDir === 'optimal' && (isThai ? 'ระยะเอื้อมพอดี' : 'Optimal')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
