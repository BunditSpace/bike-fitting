import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FitChecklistItem } from '../types/bikeFitting';
import {
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Sliders,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface FittingChecklistProps {
  items: FitChecklistItem[];
}

export const FittingChecklist: React.FC<FittingChecklistProps> = ({ items }) => {
  const { t, i18n } = useTranslation();
  const isThai = i18n.language.startsWith('th');
  const [expandedId, setExpandedId] = useState<string | null>(items[0]?.id || null);

  const getStatusIcon = (status: FitChecklistItem['status']) => {
    if (status === 'good') {
      return <CheckCircle2 className="w-5 h-5 text-emerald-400" />;
    }
    if (status === 'adjust') {
      return <AlertCircle className="w-5 h-5 text-amber-400" />;
    }
    return <HelpCircle className="w-5 h-5 text-sky-400" />;
  };

  const getStatusBadge = (status: FitChecklistItem['status']) => {
    if (status === 'good') {
      return (
        <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
          {t('common.good')}
        </span>
      );
    }
    if (status === 'adjust') {
      return (
        <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-amber-500/20 text-amber-300 border border-amber-500/30">
          {t('common.adjust')}
        </span>
      );
    }
    return (
      <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-sky-500/20 text-sky-300 border border-sky-500/30">
        {t('common.inspect')}
      </span>
    );
  };

  const passedCount = items.filter(i => i.status === 'good').length;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
      <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100 text-sm">
              {t('checklist.title')}
            </h3>
            <p className="text-xs text-slate-400">
              {t('checklist.subtitle')}
            </p>
          </div>
        </div>

        <div className="text-xs text-slate-400 font-mono">
          {t('checklist.passedSummary', { passed: passedCount, total: items.length })}
        </div>
      </div>

      <div className="space-y-2">
        {items.map(item => {
          const isExpanded = expandedId === item.id;

          return (
            <div
              key={item.id}
              className={`border rounded-xl transition-all ${
                isExpanded
                  ? 'bg-slate-800/80 border-slate-700 shadow-md'
                  : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700'
              }`}
            >
              <button
                onClick={() => setExpandedId(isExpanded ? null : item.id)}
                className="w-full p-3 flex items-center justify-between text-left gap-2"
              >
                <div className="flex items-center gap-3">
                  {getStatusIcon(item.status)}
                  <span className="text-sm font-medium text-slate-200">
                    {isThai ? item.titleTh : item.titleEn}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {getStatusBadge(item.status)}
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <div className="px-4 pb-3 pt-1 text-xs border-t border-slate-700/50 text-slate-300">
                  <div className="bg-slate-950/50 p-2.5 rounded-lg border border-slate-800 space-y-1">
                    <span className="text-emerald-400 font-semibold block">
                      {t('checklist.recLabel')}
                    </span>
                    <p className="leading-relaxed">
                      {isThai ? item.recommendationTh : item.recommendationEn}
                    </p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
