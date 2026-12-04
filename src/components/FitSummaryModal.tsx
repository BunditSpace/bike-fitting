import React from 'react';
import { useTranslation } from 'react-i18next';
import { BikeFitResults, DisciplineConfig } from '../types/bikeFitting';
import { X, Printer, Bike, CheckCircle2, AlertTriangle } from 'lucide-react';

interface FitSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  results: BikeFitResults;
  config: DisciplineConfig;
}

export const FitSummaryModal: React.FC<FitSummaryModalProps> = ({
  isOpen,
  onClose,
  results,
  config
}) => {
  const { t, i18n } = useTranslation();
  const isThai = i18n.language.startsWith('th');

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const angleRows = [
    {
      title: isThai ? 'มุมข้อเข่า (Knee Extension)' : 'Knee Angle',
      deg: results.kneeAngle.angle,
      target: `${results.kneeAngle.targetRange.optimalMin}° - ${results.kneeAngle.targetRange.optimalMax}°`,
      status: results.kneeAngle.status,
      advice: (isThai ? results.kneeAngle.adviceTh : results.kneeAngle.adviceEn)[0]
    },
    {
      title: isThai ? 'มุมข้อสะโพก (Hip Angle)' : 'Hip Angle',
      deg: results.hipAngle.angle,
      target: `${results.hipAngle.targetRange.optimalMin}° - ${results.hipAngle.targetRange.optimalMax}°`,
      status: results.hipAngle.status,
      advice: (isThai ? results.hipAngle.adviceTh : results.hipAngle.adviceEn)[0]
    },
    {
      title: isThai ? 'มุมก้มลำตัว (Torso Angle)' : 'Torso Angle',
      deg: results.backAngle.angle,
      target: `${results.backAngle.targetRange.optimalMin}° - ${results.backAngle.targetRange.optimalMax}°`,
      status: results.backAngle.status,
      advice: (isThai ? results.backAngle.adviceTh : results.backAngle.adviceEn)[0]
    },
    {
      title: isThai ? 'มุมข้อศอก (Elbow Angle)' : 'Elbow Angle',
      deg: results.elbowAngle.angle,
      target: `${results.elbowAngle.targetRange.optimalMin}° - ${results.elbowAngle.targetRange.optimalMax}°`,
      status: results.elbowAngle.status,
      advice: (isThai ? results.elbowAngle.adviceTh : results.elbowAngle.adviceEn)[0]
    },
    {
      title: isThai ? 'มุมหัวไหล่ (Shoulder Angle)' : 'Shoulder Angle',
      deg: results.shoulderAngle.angle,
      target: `${results.shoulderAngle.targetRange.optimalMin}° - ${results.shoulderAngle.targetRange.optimalMax}°`,
      status: results.shoulderAngle.status,
      advice: (isThai ? results.shoulderAngle.adviceTh : results.shoulderAngle.adviceEn)[0]
    },
    {
      title: isThai ? 'มุมข้อเท้า (Ankling Angle)' : 'Ankle Angle',
      deg: results.ankleAngle.angle,
      target: `${results.ankleAngle.targetRange.optimalMin}° - ${results.ankleAngle.targetRange.optimalMax}°`,
      status: results.ankleAngle.status,
      advice: (isThai ? results.ankleAngle.adviceTh : results.ankleAngle.adviceEn)[0]
    }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start sm:items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl flex flex-col my-2 sm:my-8">
        {/* Header toolbar */}
        <div className="px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/70 print:hidden">
          <div className="flex items-center gap-2 min-w-0">
            <Bike className="w-5 h-5 text-emerald-400 shrink-0" />
            <h3 className="font-bold text-sm sm:text-base text-slate-100 truncate">
              {t('report.title')}
            </h3>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition whitespace-nowrap"
            >
              <Printer className="w-4 h-4 text-sky-400 shrink-0" />
              <span>{t('report.printPdf')}</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl transition"
              aria-label={t('common.close')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Report Body */}
        <div className="p-4 sm:p-8 bg-slate-950 print:bg-white print:text-black space-y-5 sm:space-y-6">
          {/* Header Report Card */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 sm:pb-6 border-b border-slate-800 print:border-gray-300 gap-3 sm:gap-4">
            <div>
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-lg sm:text-xl tracking-tight">
                <Bike className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
                <span>AI BIKE FITTING PRO</span>
              </div>
              <p className="text-xs text-slate-400 print:text-gray-600 mt-1">
                {t('report.subtitle')}
              </p>
            </div>

            <div className="text-xs text-slate-400 print:text-gray-600 space-y-1 sm:text-right">
              <div>
                <strong>{t('common.date')}:</strong> {new Date().toLocaleDateString(isThai ? 'th-TH' : 'en-US')}
              </div>
              <div>
                <strong>{t('common.discipline')}:</strong>{' '}
                <span className="text-sky-400 print:text-blue-600 font-medium">
                  {isThai ? config.nameTh : config.nameEn}
                </span>
              </div>
            </div>
          </div>

          {/* Measurements */}
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-slate-200 print:text-gray-900 mb-3 uppercase tracking-wider">
              {isThai ? 'ผลการวัดองศาข้อต่อสำคัญ (Key Fitting Angles)' : 'Key Measured Angles'}
            </h4>

            {/* Mobile Card Layout */}
            <div className="sm:hidden print:hidden space-y-3">
              {angleRows.map((row, idx) => (
                <div
                  key={idx}
                  className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-semibold text-white leading-snug">
                      {row.title}
                    </span>
                    {row.status === 'optimal' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-semibold shrink-0 whitespace-nowrap">
                        <CheckCircle2 className="w-3 h-3" />
                        {t('common.optimal')}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[11px] font-semibold shrink-0 whitespace-nowrap">
                        <AlertTriangle className="w-3 h-3" />
                        {t('common.adjust')}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 bg-slate-950/70 rounded-lg p-2.5">
                    <div>
                      <div className="text-[11px] text-slate-400">{t('report.tableMeasured')}</div>
                      <div className="font-mono text-base font-bold text-emerald-400 mt-0.5">
                        {row.deg.toFixed(1)}°
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400">{t('report.tableTarget')}</div>
                      <div className="font-mono text-sm font-medium text-slate-300 mt-1">
                        {row.target}
                      </div>
                    </div>
                  </div>

                  {row.advice && (
                    <div className="text-xs text-slate-300 leading-relaxed pt-2 border-t border-slate-800/80">
                      <span className="text-slate-400 font-medium">{t('report.tableRec')}: </span>
                      {row.advice}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Desktop & Print Table Layout */}
            <div className="hidden sm:block print:block overflow-x-auto rounded-xl border border-slate-800 print:border-gray-300">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900 print:bg-gray-100 text-slate-400 print:text-gray-700 uppercase font-semibold">
                  <tr>
                    <th className="py-2.5 px-3">{t('report.tableJoint')}</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">{t('report.tableMeasured')}</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">{t('report.tableTarget')}</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">{t('report.tableStatus')}</th>
                    <th className="py-2.5 px-3">{t('report.tableRec')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 print:divide-gray-200 text-slate-300 print:text-gray-800 font-medium">
                  {angleRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/40">
                      <td className="py-2.5 px-3 font-semibold text-white print:text-black">{row.title}</td>
                      <td className="py-2.5 px-3 font-mono font-bold text-emerald-400 print:text-emerald-700 whitespace-nowrap">
                        {row.deg.toFixed(1)}°
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-400 print:text-gray-600 whitespace-nowrap">{row.target}</td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        {row.status === 'optimal' ? (
                          <span className="inline-flex items-center gap-1 text-emerald-400 print:text-green-700 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {t('common.optimal')}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-400 print:text-amber-700 font-semibold">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            {t('common.adjust')}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-[11px] text-slate-300 print:text-gray-700">{row.advice}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Action Checklist Summary */}
          <div className="bg-slate-900/60 print:bg-gray-50 border border-slate-800 print:border-gray-200 rounded-2xl p-3.5 sm:p-4 space-y-2 text-xs leading-relaxed">
            <h5 className="font-bold text-slate-200 print:text-gray-900">
              {t('report.actionPlanTitle')}
            </h5>
            <ol className="list-decimal list-inside space-y-2 text-slate-300 print:text-gray-800">
              <li>
                <strong>Saddle Height:</strong>{' '}
                {results.kneeAngle.status === 'optimal'
                  ? (isThai ? 'คงความสูงหลักอานเดิมไว้ (มุมเข่าสมบูรณ์แบบ)' : 'Keep current saddle height (optimal knee angle)')
                  : (isThai ? results.kneeAngle.adviceTh[0] : results.kneeAngle.adviceEn[0])}
              </li>
              <li>
                <strong>Cockpit & Stem:</strong>{' '}
                {results.elbowAngle.status === 'optimal'
                  ? (isThai ? 'ระยะเอื้อมและความสูงแฮนด์สบายตัวดี' : 'Comfortable handlebar reach')
                  : (isThai ? results.elbowAngle.adviceTh[0] : results.elbowAngle.adviceEn[0])}
              </li>
              <li>
                <strong>Cleat & Foot:</strong>{' '}
                {isThai
                  ? 'ตรวจสอบว่าแผ่นคลีตอยู่กึ่งกลางกระดูกโคนนิ้วโป้งและก้อย เพื่อกระจายแรงกดอย่างสมดุล'
                  : 'Ensure cleat center is positioned over 1st-5th metatarsal heads'}
              </li>
            </ol>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 bg-slate-950/80 border-t border-slate-800 flex justify-end print:hidden">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 sm:py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition"
          >
            {t('common.close')}
          </button>
        </div>
      </div>
    </div>
  );
};
