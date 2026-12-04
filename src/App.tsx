import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  DisciplineType,
  LandmarkPoints,
  Side,
  CrankPosition,
  BikeFitResults,
  CalibrationScale
} from './types/bikeFitting';
import {
  calculateBikeFit,
  generateFitChecklist,
  computeOptimalTargetLandmarks,
  DISCIPLINE_CONFIGS
} from './utils/bikeFitting';
import { detectPose, getDefaultLandmarks } from './utils/poseDetector';
import { exportFullReportImage } from './utils/exportReport';
import { Navbar } from './components/Navbar';
import { FittingCanvas } from './components/FittingCanvas';
import { FittingAnalysis } from './components/FittingAnalysis';
import { FittingChecklist } from './components/FittingChecklist';
import { CameraModal } from './components/CameraModal';
import { FitSummaryModal } from './components/FitSummaryModal';
import { DisciplineModal } from './components/DisciplineModal';
import { VideoFittingModal } from './components/VideoFittingModal';
import { CalibrationModal } from './components/CalibrationModal';
import { SizingCalculatorModal } from './components/SizingCalculatorModal';
import { Activity, Sliders, BookOpen, Info, CheckCircle2 } from 'lucide-react';

export const App: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isThai = i18n.language.startsWith('th');
  const [discipline, setDiscipline] = useState<DisciplineType>('road_endurance');
  const [side, setSide] = useState<Side>('left');
  const [crankPosition, setCrankPosition] = useState<CrankPosition>('6_oclock');

  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [landmarks, setLandmarks] = useState<LandmarkPoints>(() =>
    getDefaultLandmarks(1000, 750, 'left')
  );
  const [savedOriginalLandmarks, setSavedOriginalLandmarks] = useState<LandmarkPoints | null>(null);

  // Calibration Scale State (pixels to millimeters)
  const [scale, setScale] = useState<CalibrationScale>(() => {
    return {
      isCalibrated: false,
      pointA: { x: 150, y: 550 },
      pointB: { x: 150, y: 200 },
      realMm: 680,
      pixelsPerMm: 0.5,
      referenceName: 'wheel700c'
    };
  });

  const [activeTab, setActiveTab] = useState<'analysis' | 'checklist' | 'guide'>('analysis');
  const [isDetecting, setIsDetecting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Modals
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [isCalibrationOpen, setIsCalibrationOpen] = useState(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isDisciplineOpen, setIsDisciplineOpen] = useState(false);

  // Run AI detection on current image
  const runDetection = useCallback(async (img: HTMLImageElement) => {
    setIsDetecting(true);
    setSavedOriginalLandmarks(null);
    setStatusMessage(t('status.detecting'));

    try {
      const result = await detectPose(img, img.naturalWidth, img.naturalHeight);
      if (result) {
        setLandmarks(result.landmarks);
        setSide(result.side);
        const sideLabel = result.side === 'left' ? t('canvas.left') : t('canvas.right');
        setStatusMessage(t('status.detectSuccess', { side: sideLabel }));
      } else {
        setStatusMessage(t('status.detectNotFound'));
      }
    } catch (err) {
      console.error('Detection error:', err);
      setStatusMessage(t('status.detectDefault'));
    } finally {
      setIsDetecting(false);
    }
  }, [t]);

  // Load an image from URL (sample or data URL)
  const loadImageFromUrl = useCallback((url: string, customLandmarks?: LandmarkPoints, detectedSide?: Side) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setImage(img);
      setSavedOriginalLandmarks(null);
      if (customLandmarks) {
        setLandmarks(customLandmarks);
        if (detectedSide) setSide(detectedSide);
      } else {
        runDetection(img);
      }
    };
    img.src = url;
  }, [runDetection]);

  // Load sample 1 on startup
  useEffect(() => {
    const sample1Landmarks: LandmarkPoints = {
      shoulder: { x: 345, y: 122 },
      elbow: { x: 405, y: 175 },
      wrist: { x: 450, y: 275 },
      hip: { x: 232, y: 228 },
      knee: { x: 310, y: 348 },
      ankle: { x: 295, y: 472 },
      heel: { x: 260, y: 470 },
      toe: { x: 340, y: 520 },
      ear: { x: 375, y: 38 }
    };

    loadImageFromUrl('/samples/rider-fit-1.jpg', sample1Landmarks, 'right');
  }, [loadImageFromUrl]);

  // User uploaded image handler
  const handleUploadImage = (file: File) => {
    const reader = new FileReader();
    reader.onload = e => {
      if (e.target?.result) {
        loadImageFromUrl(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  // User captured image from camera
  const handleCaptureImage = (img: HTMLImageElement) => {
    setImage(img);
    runDetection(img);
  };

  // User captured frame from video tracking
  const handleApplyVideoFrame = (img: HTMLImageElement, frameLandmarks: LandmarkPoints, frameSide: Side) => {
    setImage(img);
    setLandmarks(frameLandmarks);
    setSavedOriginalLandmarks(null);
    setSide(frameSide);
    setStatusMessage(
      isThai
        ? '🎬 นำเข้าเฟรมจากวิดีโอสำเร็จ (ตรวจพบมุมเหยียด BDC เรียบร้อย)'
        : '🎬 Successfully applied video frame (BDC extension detected)'
    );
  };

  // Preview Optimal Fit Posture on Canvas
  const handlePreviewOptimal = () => {
    setSavedOriginalLandmarks(landmarks);
    const optimal = computeOptimalTargetLandmarks(landmarks, discipline, side);
    setLandmarks(optimal);
    setStatusMessage(
      isThai
        ? '✨ กำลังจำลองตำแหน่งท่าปั่นที่เหมาะสม (100% Fit Guideline) - กด "คืนค่าจุดเดิม" เพื่อกลับสู่ตำแหน่งก่อนปรับ'
        : '✨ Simulating Optimal Fit Posture (100% Guideline) - Click "Restore Original" to revert'
    );
  };

  const handleRestoreOriginal = () => {
    if (savedOriginalLandmarks) {
      setLandmarks(savedOriginalLandmarks);
      setSavedOriginalLandmarks(null);
      setStatusMessage(
        isThai
          ? '↩️ คืนค่าตำแหน่งจุดข้อต่อเดิมเรียบร้อยแล้ว'
          : '↩️ Restored original landmark positions'
      );
    }
  };

  // Compute live bike fit results
  const fitResults: BikeFitResults = useMemo(() => {
    return calculateBikeFit(landmarks, discipline, side, scale, crankPosition);
  }, [landmarks, discipline, side, scale, crankPosition]);

  // Generate live checklist
  const checklistItems = useMemo(() => {
    return generateFitChecklist(fitResults, scale);
  }, [fitResults, scale]);

  const currentDisciplineConfig = DISCIPLINE_CONFIGS[discipline];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Navbar */}
      <Navbar
        onOpenCamera={() => setIsCameraOpen(true)}
        onOpenVideoModal={() => setIsVideoModalOpen(true)}
        onOpenCalibrationModal={() => setIsCalibrationOpen(true)}
        onOpenCalculatorModal={() => setIsCalculatorOpen(true)}
        onUploadImage={handleUploadImage}
        onLoadSample={url => {
          if (url.includes('rider-fit-1')) {
            const sample1Landmarks: LandmarkPoints = {
              shoulder: { x: 345, y: 122 },
              elbow: { x: 405, y: 175 },
              wrist: { x: 450, y: 275 },
              hip: { x: 232, y: 228 },
              knee: { x: 310, y: 348 },
              ankle: { x: 295, y: 472 },
              heel: { x: 260, y: 470 },
              toe: { x: 340, y: 520 },
              ear: { x: 375, y: 38 }
            };
            loadImageFromUrl(url, sample1Landmarks, 'right');
          } else {
            loadImageFromUrl(url);
          }
        }}
        selectedDiscipline={discipline}
        onOpenDisciplineModal={() => setIsDisciplineOpen(true)}
        onOpenReportModal={() => setIsReportOpen(true)}
        onRunAIDetection={() => {
          if (image) runDetection(image);
        }}
        isDetecting={isDetecting}
        isCalibrated={scale.isCalibrated}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-5 flex flex-col gap-4">
        {/* Status notification toast */}
        {statusMessage && (
          <div className="flex items-center justify-between bg-slate-900/90 border border-slate-800 text-xs text-slate-300 px-4 py-2.5 rounded-xl backdrop-blur-md shadow-md animate-fade-in">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-sky-400 flex-shrink-0" />
              <span>{statusMessage}</span>
            </div>
            <button
              onClick={() => setStatusMessage(null)}
              className="text-slate-400 hover:text-white font-mono ml-3 text-xs"
            >
              ✕
            </button>
          </div>
        )}

        {/* 2-Column Responsive Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 min-h-[580px]">
          {/* Left Column: Interactive Fitting Canvas (7 cols on large screens) */}
          <div className="lg:col-span-7 flex flex-col min-h-[480px] lg:min-h-full">
            <FittingCanvas
              image={image}
              landmarks={landmarks}
              results={fitResults}
              side={side}
              discipline={discipline}
              scale={scale}
              onLandmarksChange={updated => {
                setLandmarks(updated);
              }}
              onSideChange={setSide}
              crankPosition={crankPosition}
              onCrankPositionChange={setCrankPosition}
              onScaleChange={setScale}
              onOpenCalibrationModal={() => setIsCalibrationOpen(true)}
              onExportData={imageDataUrl => {
                void exportFullReportImage({
                  imageDataUrl,
                  results: fitResults,
                  config: currentDisciplineConfig,
                  checklist: checklistItems,
                  side,
                  isThai
                });
              }}
            />
          </div>

          {/* Right Column: Fitting Analysis & Recommendations Tabs (5 cols) */}
          <div className="lg:col-span-5 flex flex-col bg-slate-900/60 border border-slate-800 rounded-3xl p-4 sm:p-5 backdrop-blur-md shadow-2xl">
            {/* Tabs Header */}
            <div className="flex items-center gap-1 bg-slate-950 p-1.5 rounded-2xl border border-slate-800 mb-4 overflow-x-auto no-scrollbar">
              <button
                onClick={() => setActiveTab('analysis')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-semibold transition whitespace-nowrap ${activeTab === 'analysis'
                    ? 'bg-slate-800 text-emerald-400 shadow'
                    : 'text-slate-400 hover:text-slate-200'
                  }`}
              >
                <Activity className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{isThai ? 'วิเคราะห์องศา & แนวทางปรับ' : 'Angles & Visual Guide'}</span>
              </button>

              <button
                onClick={() => setActiveTab('checklist')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-semibold transition whitespace-nowrap ${activeTab === 'checklist'
                    ? 'bg-slate-800 text-emerald-400 shadow'
                    : 'text-slate-400 hover:text-slate-200'
                  }`}
              >
                <Sliders className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{isThai ? 'เช็คลิสต์ปรับรถ' : 'Fit Checklist'}</span>
              </button>

              <button
                onClick={() => setActiveTab('guide')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl text-xs font-semibold transition whitespace-nowrap ${activeTab === 'guide'
                    ? 'bg-slate-800 text-emerald-400 shadow'
                    : 'text-slate-400 hover:text-slate-200'
                  }`}
              >
                <BookOpen className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{isThai ? 'คู่มือ Fitting' : 'Fit Guide'}</span>
              </button>
            </div>

            {/* Tab Contents (Scrollable) */}
            <div className="flex-1 overflow-y-auto pr-1">
              {activeTab === 'analysis' && (
                <FittingAnalysis
                  results={fitResults}
                  config={currentDisciplineConfig}
                  side={side}
                  onPreviewOptimal={handlePreviewOptimal}
                  onRestoreOriginal={handleRestoreOriginal}
                  isPreviewingOptimal={savedOriginalLandmarks !== null}
                />
              )}

              {activeTab === 'checklist' && (
                <FittingChecklist
                  items={checklistItems}
                />
              )}

              {activeTab === 'guide' && (
                <div className="space-y-4 text-xs text-slate-300">
                  <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 space-y-2">
                    <h4 className="font-bold text-slate-100 text-sm flex items-center gap-2 text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      {t('guide.title')}
                    </h4>
                    <p className="leading-relaxed">
                      {t('guide.p1')}
                    </p>
                  </div>

                  <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 space-y-2.5">
                    <h5 className="font-semibold text-slate-200 text-xs uppercase tracking-wider text-sky-400">
                      {t('guide.hierarchyTitle')}
                    </h5>
                    <ul className="space-y-2">
                      <li className="flex items-start gap-2">
                        <span className="font-bold text-emerald-400">1.</span>
                        <div>
                          <strong>{t('guide.step1Title')}</strong> {t('guide.step1Desc')}
                        </div>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="font-bold text-emerald-400">2.</span>
                        <div>
                          <strong>{t('guide.step2Title')}</strong> {t('guide.step2Desc')}
                        </div>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="font-bold text-emerald-400">3.</span>
                        <div>
                          <strong>{t('guide.step3Title')}</strong> {t('guide.step3Desc')}
                        </div>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="font-bold text-emerald-400">4.</span>
                        <div>
                          <strong>{t('guide.step4Title')}</strong> {t('guide.step4Desc')}
                        </div>
                      </li>
                    </ul>
                  </div>

                  <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 space-y-2">
                    <h5 className="font-semibold text-slate-200 text-xs uppercase tracking-wider text-amber-400">
                      {t('guide.painTitle')}
                    </h5>
                    <div className="space-y-1.5">
                      <p>
                        • <strong>{t('guide.pain1Title')}</strong> {t('guide.pain1Desc')}
                      </p>
                      <p>
                        • <strong>{t('guide.pain2Title')}</strong> {t('guide.pain2Desc')}
                      </p>
                      <p>
                        • <strong>{t('guide.pain3Title')}</strong> {t('guide.pain3Desc')}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Video Fitting Modal */}
      <VideoFittingModal
        isOpen={isVideoModalOpen}
        onClose={() => setIsVideoModalOpen(false)}
        onApplyFrameToCanvas={handleApplyVideoFrame}
      />

      {/* Calibration Modal */}
      <CalibrationModal
        isOpen={isCalibrationOpen}
        onClose={() => setIsCalibrationOpen(false)}
        scale={scale}
        onSaveScale={setScale}
        canvasWidth={image ? image.naturalWidth : 1000}
        canvasHeight={image ? image.naturalHeight : 750}
      />

      {/* Camera Modal */}
      <CameraModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={handleCaptureImage}
      />

      {/* Fit Summary Report Modal */}
      <FitSummaryModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        results={fitResults}
        config={currentDisciplineConfig}
      />

      {/* Sizing Calculator Modal */}
      <SizingCalculatorModal
        isOpen={isCalculatorOpen}
        onClose={() => setIsCalculatorOpen(false)}
      />

      {/* Discipline Selector Modal */}
      <DisciplineModal
        isOpen={isDisciplineOpen}
        onClose={() => setIsDisciplineOpen(false)}
        selectedDiscipline={discipline}
        onSelect={setDiscipline}
      />
    </div>
  );
};

export default App;
