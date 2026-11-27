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
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col my-8">
        {/* Header toolbar */}
        <div className="px-6 py-4 flex items-center justify-between border-b border-slate-800 bg-slate-950/70 print:hidden">
          <div className="flex items-center gap-2">
            <Bike className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-slate-100">
              {t('report.title')}
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition"
            >
              <Printer className="w-4 h-4 text-sky-400" />
              <span>{t('report.printPdf')}</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Report Body */}
        <div className="p-8 bg-slate-950 print:bg-white print:text-black space-y-6">
          {/* Header Report Card */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-800 print:border-gray-300 gap-4">
            <div>
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-xl tracking-tight">
                <Bike className="w-6 h-6" />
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

          {/* Measurements Table */}
          <div>
            <h4 className="text-sm font-bold text-slate-200 print:text-gray-900 mb-3 uppercase tracking-wider">
              {isThai ? 'ผลการวัดองศาข้อต่อสำคัญ (Key Fitting Angles)' : 'Key Measured Angles'}
            </h4>

            <div className="overflow-x-auto rounded-xl border border-slate-800 print:border-gray-300">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900 print:bg-gray-100 text-slate-400 print:text-gray-700 uppercase font-semibold">
                  <tr>
                    <th className="py-2.5 px-3">{t('report.tableJoint')}</th>
                    <th className="py-2.5 px-3">{t('report.tableMeasured')}</th>
                    <th className="py-2.5 px-3">{t('report.tableTarget')}</th>
                    <th className="py-2.5 px-3">{t('report.tableStatus')}</th>
                    <th className="py-2.5 px-3">{t('report.tableRec')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 print:divide-gray-200 text-slate-300 print:text-gray-800 font-medium">
                  {angleRows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/40">
                      <td className="py-2.5 px-3 font-semibold text-white print:text-black">{row.title}</td>
                      <td className="py-2.5 px-3 font-mono font-bold text-emerald-400 print:text-emerald-700">
                        {row.deg.toFixed(1)}°
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-400 print:text-gray-600">{row.target}</td>
                      <td className="py-2.5 px-3">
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
          <div className="bg-slate-900/60 print:bg-gray-50 border border-slate-800 print:border-gray-200 rounded-2xl p-4 space-y-2 text-xs">
            <h5 className="font-bold text-slate-200 print:text-gray-900">
              {t('report.actionPlanTitle')}
            </h5>
            <ol className="list-decimal list-inside space-y-1.5 text-slate-300 print:text-gray-800">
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
        <div className="p-4 bg-slate-950/80 border-t border-slate-800 flex justify-end print:hidden">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition"
          >
            {t('common.close')}
          </button>
        </div>
      </div>
    </div>
  );
};
