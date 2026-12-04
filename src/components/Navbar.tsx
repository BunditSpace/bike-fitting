import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Camera,
  Upload,
  Bike,
  Compass,
  FileText,
  Sparkles,
  Globe,
  Image as ImageIcon,
  Video,
  Ruler
} from 'lucide-react';
import { DisciplineType } from '../types/bikeFitting';
import { DISCIPLINE_CONFIGS } from '../utils/bikeFitting';

interface NavbarProps {
  onOpenCamera: () => void;
  onOpenVideoModal: () => void;
  onOpenCalibrationModal: () => void;
  onOpenCalculatorModal: () => void;
  onUploadImage: (file: File) => void;
  onLoadSample: (sampleUrl: string) => void;
  selectedDiscipline: DisciplineType;
  onOpenDisciplineModal: () => void;
  onOpenReportModal: () => void;
  onRunAIDetection: () => void;
  isDetecting: boolean;
  isCalibrated: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenCamera,
  onOpenVideoModal,
  onOpenCalibrationModal,
  onOpenCalculatorModal,
  onUploadImage,
  onLoadSample,
  selectedDiscipline,
  onOpenDisciplineModal,
  onOpenReportModal,
  onRunAIDetection,
  isDetecting,
  isCalibrated
}) => {
  const { t, i18n } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onUploadImage(e.target.files[0]);
    }
  };

  const toggleLanguage = () => {
    const nextLang = i18n.language.startsWith('th') ? 'en' : 'th';
    i18n.changeLanguage(nextLang);
  };

  const discipline = DISCIPLINE_CONFIGS[selectedDiscipline];
  const isThai = i18n.language.startsWith('th');

  const disciplineButton = (
    <button
      onClick={onOpenDisciplineModal}
      className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition border border-slate-700/60 flex-shrink-0 whitespace-nowrap"
      title={t('disciplines.modalTitle')}
    >
      <Compass className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-400" />
      <span className="hidden sm:inline">
        {isThai ? discipline.nameTh : discipline.nameEn}
      </span>
    </button>
  );

  const reportButton = (
    <button
      onClick={onOpenReportModal}
      className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition border border-slate-700/60 flex-shrink-0 whitespace-nowrap"
      title={t('nav.report')}
    >
      <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
      <span>{t('nav.report')}</span>
    </button>
  );

  return (
    <header className="w-full bg-slate-950/90 border-b border-slate-800/90 backdrop-blur-md sticky top-0 z-40 px-3 sm:px-4 py-2">
      <div className="max-w-7xl mx-auto flex flex-col gap-2">
        {/* Top Row: Brand + Global Actions (Discipline, Report, Language) */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-sky-500 p-0.5 flex items-center justify-center shadow-lg shadow-emerald-950/50 flex-shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center text-emerald-400">
                <Bike className="w-5 h-5" />
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 leading-none">
                <span className="font-extrabold text-sm sm:text-base tracking-tight text-white whitespace-nowrap">
                  {t('common.appName')}
                </span>
                <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border border-emerald-500/30">
                  {t('common.appBadge')}
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 truncate mt-0.5">
                {t('common.appSubtitle')}
              </p>
            </div>
          </div>

          {/* Desktop Global Actions */}
          <div className="hidden md:flex items-center gap-2 flex-shrink-0">
            {disciplineButton}
            {reportButton}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 rounded-xl text-xs font-bold transition border border-slate-800 shadow-sm flex-shrink-0 whitespace-nowrap"
              title="Switch Language"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-mono">{isThai ? 'TH' : 'EN'}</span>
              <span className="text-[10px] text-slate-400">({isThai ? 'ไทย' : 'ENG'})</span>
            </button>
          </div>

          {/* Mobile Language switch shortcut */}
          <button
            onClick={toggleLanguage}
            className="md:hidden flex items-center gap-1 px-2 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono font-bold text-slate-200 flex-shrink-0"
          >
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            <span>{isThai ? 'TH' : 'EN'}</span>
          </button>
        </div>

        {/* Action Controls Group: Horizontal scroll on mobile, wrapped full visibility on tablet/desktop */}
        <div className="flex items-center md:flex-wrap gap-1.5 sm:gap-2 overflow-x-auto md:overflow-visible no-scrollbar pt-1.5 border-t border-slate-800/60 max-w-full whitespace-nowrap select-none">
          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          {/* Video Tracking Modal Button */}
          <button
            onClick={onOpenVideoModal}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-emerald-950/40 transition flex-shrink-0 whitespace-nowrap"
            title="Dynamic Video Bike Fit (Continuous Tracking)"
          >
            <Video className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-200" />
            <span>{isThai ? 'วิเคราะห์วิดีโอ' : 'Video Fit'}</span>
            <span className="bg-white/20 text-[9px] px-1 rounded uppercase tracking-wider font-extrabold hidden sm:inline">NEW</span>
          </button>

          {/* Open Camera Button */}
          <button
            onClick={onOpenCamera}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-semibold shadow-md transition flex-shrink-0 whitespace-nowrap"
            title={t('nav.camera')}
          >
            <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>{t('nav.camera')}</span>
          </button>

          {/* Upload Image Button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition border border-slate-700/60 flex-shrink-0 whitespace-nowrap"
            title={t('nav.upload')}
          >
            <Upload className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400" />
            <span>{t('nav.upload')}</span>
          </button>

          {/* Ruler Calibration Button */}
          <button
            onClick={onOpenCalibrationModal}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold transition border flex-shrink-0 whitespace-nowrap ${
              isCalibrated
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700/60'
            }`}
            title="Real-world mm Calibration"
          >
            <Ruler className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
            <span>{isThai ? 'สเกล mm' : 'Ruler mm'}</span>
          </button>

          {/* Inseam & Sizing Calculator */}
          <button
            onClick={onOpenCalculatorModal}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition border border-slate-700/60 flex-shrink-0 whitespace-nowrap"
            title="Inseam & Saddle Sizing Calculator"
          >
            <Compass className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-purple-400" />
            <span>{isThai ? 'คำนวณไซส์' : 'Sizing'}</span>
          </button>

          {/* Sample Images Menu */}
          <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-xl px-2 py-1 text-xs flex-shrink-0 whitespace-nowrap">
            <ImageIcon className="w-3.5 h-3.5 text-slate-400 hidden sm:inline" />
            <span className="text-slate-400 text-[11px] hidden sm:inline">{t('nav.samples')}</span>
            <button
              onClick={() => onLoadSample('/samples/rider-fit-1.jpg')}
              className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[11px] font-medium transition"
              title="Sample 1 (Trainer Rider)"
            >
              {t('nav.sample1')}
            </button>
            <button
              onClick={() => onLoadSample('/samples/fit-angles-guide.jpg')}
              className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[11px] font-medium transition"
              title="Sample 2 (Fit Guide Diagram)"
            >
              {t('nav.sample2')}
            </button>
          </div>

          {/* Re-run AI Auto Pose Button */}
          <button
            onClick={onRunAIDetection}
            disabled={isDetecting}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-md transition flex-shrink-0 whitespace-nowrap"
            title={t('nav.autoAI')}
          >
            <Sparkles className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isDetecting ? 'animate-spin' : ''}`} />
            <span>{isDetecting ? t('nav.detecting') : t('nav.autoAI')}</span>
          </button>

          {/* Mobile-only Discipline & Report buttons */}
          <div className="flex md:hidden items-center gap-1.5 flex-shrink-0">
            {disciplineButton}
            {reportButton}
          </div>
        </div>
      </div>
    </header>
  );
};
