import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BikeFitResults,
  AngleCalculationResult,
  DisciplineConfig,
  Side
} from '../types/bikeFitting';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Activity,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { SaddleAdjustmentVisualizer } from './SaddleAdjustmentVisualizer';

interface FittingAnalysisProps {
  results: BikeFitResults;
  config: DisciplineConfig;
  side: Side;
  onPreviewOptimal?: () => void;
  onRestoreOriginal?: () => void;
  isPreviewingOptimal?: boolean;
}

export const FittingAnalysis: React.FC<FittingAnalysisProps> = ({
  results,
  config,
  side,
  onPreviewOptimal,
  onRestoreOriginal,
  isPreviewingOptimal
}) => {
  const { t, i18n } = useTranslation();
  const isThai = i18n.language.startsWith('th');
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

  const toggleCard = (key: string) => {
    setExpandedCards(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const crankPos = results.crankPosition;

  const isAngleSkipped = (key: string): boolean => {
    if (crankPos === '3_oclock') return key === 'knee' || key === 'hip';
    if (crankPos === '12_oclock') return key === 'knee';
    return false;
  };

  const renderAngleCard = (
    key: string,
    result: AngleCalculationResult,
    targetUnit: string = '°'
  ) => {
    const { angle, targetRange, status, adviceTh, adviceEn, symptomTh, symptomEn } = result;
    const isExpanded = !!expandedCards[key];
    const skipped = isAngleSkipped(key);
    const adviceList = isThai ? adviceTh : adviceEn;
    const symptomList = isThai ? symptomTh : symptomEn;

    const statusBadge = () => {
      if (skipped) {
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-800 text-slate-400 border border-slate-700 whitespace-nowrap flex-shrink-0">
            {isThai
              ? crankPos === '3_oclock'
                ? 'ข้าม (โหมด 3 น.)'
                : 'ข้าม (โหมด 12 น.)'
              : crankPos === '3_oclock'
              ? 'N/A (3h)'
              : 'N/A (12h)'}
          </span>
        );
      }
      if (status === 'optimal') {
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 whitespace-nowrap flex-shrink-0">
            <CheckCircle2 className="w-3 h-3 flex-shrink-0" />
            <span>{t('common.optimal')}</span>
          </span>
        );
      }
      if (status === 'warning') {
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30 whitespace-nowrap flex-shrink-0">
            <AlertTriangle className="w-3 h-3 flex-shrink-0" />
            <span>{t('common.adjust')}</span>
          </span>
        );
      }
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-500/15 text-red-400 border border-red-500/30 whitespace-nowrap flex-shrink-0">
          <XCircle className="w-3 h-3 flex-shrink-0" />
          <span>{t('common.attention')}</span>
        </span>
      );
    };

    // Calculate position percent on bar (clamped 0 - 100%)
    const span = targetRange.max - targetRange.min;
    const progressPercent = Math.max(0, Math.min(100, ((angle - targetRange.min) / span) * 100));
    const optStart = Math.max(0, Math.min(100, ((targetRange.optimalMin - targetRange.min) / span) * 100));
    const optEnd = Math.max(0, Math.min(100, ((targetRange.optimalMax - targetRange.min) / span) * 100));
    const warnLeft = Math.max(0, optStart - 12);
    const warnRight = Math.min(100, optEnd + 12);

    const gaugeGradient = `linear-gradient(to right, #ef4444 0%, #eab308 ${warnLeft}%, #10b981 ${optStart}%, #10b981 ${optEnd}%, #eab308 ${warnRight}%, #ef4444 100%)`;

    return (
      <div
        key={key}
        className={`bg-slate-900/90 border border-slate-800 rounded-xl p-3 transition-all hover:border-slate-700 shadow-md flex flex-col justify-between ${
          skipped ? 'opacity-65' : ''
        }`}
      >
        <div>
          {/* Compact Header */}
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h4 className="text-xs font-semibold text-slate-100 leading-snug">
              {isThai ? targetRange.nameTh : targetRange.nameEn}
            </h4>
            {statusBadge()}
          </div>

          {/* Degree & Target */}
          <div className="flex items-baseline justify-between gap-2 my-1">
            <div className="text-2xl font-extrabold font-mono text-white tracking-tight">
              {angle.toFixed(1)}
              <span className="text-sm text-emerald-400 ml-0.5">{targetUnit}</span>
            </div>
            <div className="text-[11px] text-slate-400 font-mono whitespace-nowrap">
              🎯 {targetRange.optimalMin}°-{targetRange.optimalMax}°
            </div>
          </div>

          {/* Red-Yellow-Green-Yellow-Red Gauge with Triangle Pointer */}
          <div className="relative pt-3 pb-1">
            {/* Pointer Triangle */}
            <div
              className="absolute top-0 -translate-x-1/2 transition-all duration-200 pointer-events-none"
              style={{ left: `${progressPercent}%` }}
            >
              <div className="w-0 h-0 border-l-[5px] border-r-[5px] border-t-[6px] border-l-transparent border-r-transparent border-t-white drop-shadow" />
            </div>

            {/* Gradient Bar */}
            <div
              className="relative w-full h-2.5 rounded-full overflow-hidden border border-slate-700/70"
              style={{ background: gaugeGradient }}
              title={`Optimal: ${targetRange.optimalMin}° - ${targetRange.optimalMax}°`}
            >
              {/* Optimal Zone Markers */}
              <div
                className="absolute top-0 bottom-0 border-l border-white/60"
                style={{ left: `${optStart}%` }}
              />
              <div
                className="absolute top-0 bottom-0 border-l border-white/60"
                style={{ left: `${optEnd}%` }}
              />
            </div>

            <div className="flex justify-between text-[10px] text-slate-500 font-mono mt-1">
              <span>{targetRange.min}°</span>
              <span>{targetRange.max}°</span>
            </div>
          </div>
        </div>

        {/* Collapsible Advice Toggle */}
        <div className="mt-1.5 pt-1.5 border-t border-slate-800/70">
          <button
            type="button"
            onClick={() => toggleCard(key)}
            className="w-full flex items-center justify-between text-[11px] font-medium text-slate-400 hover:text-slate-200 transition"
          >
            <span className={status !== 'optimal' ? 'text-amber-400/90' : ''}>
              {isExpanded
                ? (isThai ? 'ซ่อนคำแนะนำ' : 'Hide advice')
                : (isThai ? 'ดูคำแนะนำ' : 'View advice')}
            </span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {isExpanded && (
            <div className="mt-2 space-y-1.5 text-[11px] leading-relaxed">
              {adviceList.map((advice, i) => (
                <div key={i} className="flex items-start gap-1.5 text-slate-200">
                  <span className="text-emerald-400 font-bold">➔</span>
                  <span>{advice}</span>
                </div>
              ))}
              {status !== 'optimal' && symptomList.map((symptom, i) => (
                <div key={i} className="flex items-start gap-1.5 text-amber-300/90 bg-amber-500/10 p-1.5 rounded-lg border border-amber-500/20">
                  <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-amber-400" />
                  <span>{symptom}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  // Overall Score Calculation (only evaluate angles relevant to current crank position)
  const activeStatuses = [
    ...(!isAngleSkipped('knee') ? [results.kneeAngle.status] : []),
    ...(!isAngleSkipped('hip') ? [results.hipAngle.status] : []),
    results.backAngle.status,
    results.elbowAngle.status,
    results.shoulderAngle.status,
    results.ankleAngle.status
  ];
  const totalAngles = activeStatuses.length;
  const optimalCount = activeStatuses.filter(s => s === 'optimal').length;

  const fitScore = Math.round((optimalCount / totalAngles) * 100);

  return (
    <div className="space-y-4">
      {/* Overall Score Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-extrabold text-xl font-mono flex-shrink-0">
            {fitScore}%
          </div>
          <div>
            <h3 className="font-semibold text-slate-100 flex items-center gap-2 text-sm sm:text-base">
              <Activity className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>{t('analysis.fitScoreTitle')}</span>
            </h3>
            <p className="text-xs text-slate-400">
              {t('analysis.fitScoreSubtitle', {
                count: optimalCount,
                discipline: isThai ? config.nameTh : config.nameEn
              })}
            </p>
          </div>
        </div>

        {/* Quick summary pill */}
        <div className="hidden sm:block text-right flex-shrink-0">
          <span className="text-xs text-slate-400">{t('analysis.selectedStyle')}</span>
          <div className="text-xs font-medium text-sky-400">
            {isThai ? config.nameTh : config.nameEn}
          </div>
        </div>
      </div>

      {/* Crank Position Context Banner */}
      {crankPos !== '6_oclock' && (
        <div className="bg-sky-500/10 border border-sky-500/30 rounded-xl px-3.5 py-2.5 text-xs text-sky-200 leading-relaxed">
          {crankPos === '3_oclock' ? (
            isThai ? (
              <span>
                <strong>โหมดขาจาน 3 นาฬิกา:</strong> เน้นวัดระยะเดินหน้า–ถอยหลังเบาะ (KOPS) และช่วงบน (ไม่นำมุมเข่า/สะโพกมาหักคะแนน)
              </span>
            ) : (
              <span>
                <strong>3 o&apos;clock Crank Mode:</strong> Focuses on KOPS fore/aft &amp; upper-body angles (knee/hip excluded from score).
              </span>
            )
          ) : isThai ? (
            <span>
              <strong>โหมดขาจาน 12 นาฬิกา (TDC):</strong> เน้นเช็กมุมพับสะโพกสูงสุดและช่วงบน (ไม่นำมุมเข่ามาหักคะแนน)
            </span>
          ) : (
            <span>
              <strong>12 o&apos;clock Crank Mode (TDC):</strong> Focuses on peak hip flexion &amp; upper-body angles (knee excluded from score).
            </span>
          )}
        </div>
      )}

      {/* NEW: Interactive Visual Saddle & Cockpit Adjustment Blueprint */}
      <SaddleAdjustmentVisualizer
        results={results}
        config={config}
        side={side}
        onPreviewOptimal={onPreviewOptimal}
        onRestoreOriginal={onRestoreOriginal}
        isPreviewingOptimal={isPreviewingOptimal}
      />

      {/* Grid of Angle Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {renderAngleCard('knee', results.kneeAngle)}
        {renderAngleCard('hip', results.hipAngle)}
        {renderAngleCard('back', results.backAngle)}
        {renderAngleCard('elbow', results.elbowAngle)}
        {renderAngleCard('shoulder', results.shoulderAngle)}
        {renderAngleCard('ankle', results.ankleAngle)}
      </div>
    </div>
  );
};
