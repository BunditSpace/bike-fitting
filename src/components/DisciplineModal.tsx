import React from 'react';
import { useTranslation } from 'react-i18next';
import { DISCIPLINE_CONFIGS } from '../utils/bikeFitting';
import { DisciplineType } from '../types/bikeFitting';
import { X, Check, Compass } from 'lucide-react';

interface DisciplineModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDiscipline: DisciplineType;
  onSelect: (type: DisciplineType) => void;
}

export const DisciplineModal: React.FC<DisciplineModalProps> = ({
  isOpen,
  onClose,
  selectedDiscipline,
  onSelect
}) => {
  const { t, i18n } = useTranslation();
  const isThai = i18n.language.startsWith('th');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 flex items-center justify-between border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-slate-100">
              {t('disciplines.modalTitle')}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content list */}
        <div className="p-6 space-y-3 max-h-[70vh] overflow-y-auto">
          {(Object.keys(DISCIPLINE_CONFIGS) as DisciplineType[]).map(key => {
            const disc = DISCIPLINE_CONFIGS[key];
            const isSelected = selectedDiscipline === key;

            return (
              <div
                key={key}
                onClick={() => {
                  onSelect(key);
                  onClose();
                }}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
                  isSelected
                    ? 'bg-emerald-950/30 border-emerald-500/80 shadow-lg shadow-emerald-950/30'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-800/50'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-100 text-sm">
                      {isThai ? disc.nameTh : disc.nameEn}
                    </span>
                    {isSelected && (
                      <span className="bg-emerald-500 text-black text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                        {t('common.active')}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">
                    {isThai ? disc.descTh : disc.descEn}
                  </p>

                  {/* Range specs summary */}
                  <div className="pt-2 flex flex-wrap gap-2 text-[11px] font-mono text-slate-300">
                    <span className="bg-slate-800 px-2 py-0.5 rounded">
                      Knee: {disc.kneeAngle.optimalMin}°-{disc.kneeAngle.optimalMax}°
                    </span>
                    <span className="bg-slate-800 px-2 py-0.5 rounded">
                      Torso: {disc.backAngle.optimalMin}°-{disc.backAngle.optimalMax}°
                    </span>
                    <span className="bg-slate-800 px-2 py-0.5 rounded">
                      Elbow: {disc.elbowAngle.optimalMin}°-{disc.elbowAngle.optimalMax}°
                    </span>
                  </div>
                </div>

                <div className="flex-shrink-0 pt-1">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center border transition ${
                      isSelected
                        ? 'bg-emerald-500 border-emerald-400 text-black'
                        : 'border-slate-700 bg-slate-800'
                    }`}
                  >
                    {isSelected && <Check className="w-4 h-4 stroke-[3]" />}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
