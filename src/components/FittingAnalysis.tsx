import React from 'react';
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
  Activity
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

  const renderAngleCard = (
    key: string,
    result: AngleCalculationResult,
    targetUnit: string = '°'
  ) => {
    const { angle, targetRange, status, adviceTh, adviceEn, symptomTh, symptomEn } = result;

    const statusBadge = () => {
      if (status === 'optimal') {
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 whitespace-nowrap flex-shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{t('common.optimal')}</span>
          </span>
        );
      }
      if (status === 'warning') {
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-400 border border-amber-500/30 whitespace-nowrap flex-shrink-0">
            <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{t('common.adjust')}</span>
          </span>
        );
      }
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-500/20 text-red-400 border border-red-500/30 whitespace-nowrap flex-shrink-0">
          <XCircle className="w-3.5 h-3.5 flex-shrink-0" />
          <span>{t('common.attention')}</span>
        </span>
      );
    };

    // Calculate position percent on bar (clamped 0 - 100%)
    const span = targetRange.max - targetRange.min;
    const progressPercent = Math.max(0, Math.min(100, ((angle - targetRange.min) / span) * 100));
    const optStart = ((targetRange.optimalMin - targetRange.min) / span) * 100;
    const optEnd = ((targetRange.optimalMax - targetRange.min) / span) * 100;

    return (
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 transition-all hover:border-slate-700 shadow-md">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="min-w-0">
            <h4 className="text-sm font-semibold text-slate-100 leading-snug">
              {isThai ? targetRange.nameTh : targetRange.nameEn}
            </h4>
            <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
              {isThai ? targetRange.descriptionTh : targetRange.descriptionEn}
            </p>
          </div>
          {statusBadge()}
        </div>

        {/* Big Degree Display */}
        <div className="flex items-baseline justify-between gap-2 my-2.5">
          <div className="text-3xl font-extrabold font-mono text-white tracking-tight">
            {angle.toFixed(1)}
            <span className="text-lg text-emerald-400 ml-0.5">{targetUnit}</span>
          </div>

          <div className="text-xs text-slate-400 text-right">
            {t('analysis.optimalTarget')}{' '}
            <span className="text-emerald-400 font-mono font-semibold whitespace-nowrap">
              {targetRange.optimalMin}° - {targetRange.optimalMax}°
            </span>
          </div>
        </div>

        {/* Visual Target Range Bar */}
        <div className="relative w-full h-3.5 bg-slate-800 rounded-full overflow-hidden my-3 border border-slate-700/60">
          {/* Target zone highlighted in green */}
          <div
            className="absolute top-0 bottom-0 bg-emerald-500/35 border-x-2 border-emerald-400"
            style={{ left: `${optStart}%`, width: `${optEnd - optStart}%` }}
            title={`Optimal: ${targetRange.optimalMin}° - ${targetRange.optimalMax}°`}
          />

          {/* Current Needle Indicator */}
          <div
            className={`absolute top-0 bottom-0 w-2.5 -ml-1 rounded-full shadow-lg transition-all duration-200 ${
              status === 'optimal'
                ? 'bg-emerald-400 ring-2 ring-emerald-200'
                : status === 'warning'
                ? 'bg-amber-400 ring-2 ring-amber-200'
                : 'bg-red-500 ring-2 ring-red-200'
            }`}
            style={{ left: `${progressPercent}%` }}
          />
        </div>

        <div className="flex justify-between text-[11px] text-slate-400 font-mono mb-2">
          <span>{targetRange.min}°</span>
          <span className="text-emerald-400 font-semibold">🎯 {targetRange.optimalMin}° - {targetRange.optimalMax}°</span>
          <span>{targetRange.max}°</span>
        </div>

        {/* Recommendations & Clinical Symptom Box */}
        <div className="mt-3 pt-2.5 border-t border-slate-800/80 space-y-1.5 text-xs">
          {/* Primary Action / Advice */}
          {(isThai ? adviceTh : adviceEn).map((advice, i) => (
            <div key={i} className="flex items-start gap-1.5 text-slate-200">
              <span className="text-emerald-400 mt-0.5 font-bold">➔</span>
              <span className="font-medium">{advice}</span>
            </div>
          ))}

          {/* Symptom / Biomechanics Warning if not optimal */}
          {status !== 'optimal' && (isThai ? symptomTh : symptomEn).map((symptom, i) => (
            <div key={i} className="flex items-start gap-1.5 text-amber-300/90 text-[11px] bg-amber-500/10 p-1.5 rounded-lg border border-amber-500/20">
              <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-amber-400" />
              <span>{symptom}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Overall Score Calculation
  const totalAngles = 6;
  const optimalCount = [
    results.kneeAngle.status,
    results.hipAngle.status,
    results.backAngle.status,
    results.elbowAngle.status,
    results.shoulderAngle.status,
    results.ankleAngle.status
  ].filter(s => s === 'optimal').length;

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
