import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CalibrationScale, Point2D } from '../types/bikeFitting';
import { Ruler, Check, X, Disc, CircleDot, Sliders } from 'lucide-react';

interface CalibrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  scale: CalibrationScale;
  onSaveScale: (scale: CalibrationScale) => void;
  canvasWidth: number;
  canvasHeight: number;
}

export const CalibrationModal: React.FC<CalibrationModalProps> = ({
  isOpen,
  onClose,
  scale,
  onSaveScale,
  canvasWidth,
  canvasHeight
}) => {
  const { t, i18n } = useTranslation();
  const isThai = i18n.language.startsWith('th');

  const [realMm, setRealMm] = useState<number>(scale.realMm || 680);
  const [refType, setRefType] = useState<string>(scale.referenceName || 'wheel700c');

  const presets = [
    {
      id: 'wheel700c',
      nameTh: 'เส้นผ่านศูนย์กลางล้อ 700c รวมยาง (Wheel 700c)',
      nameEn: '700c Outer Wheel Diameter',
      defaultMm: 680,
      icon: <Disc className="w-4 h-4 text-emerald-400" />
    },
    {
      id: 'wheelRadius',
      nameTh: 'รัศมีล้อ จากดุมล้อถึงขอบยาง (Wheel Radius)',
      nameEn: 'Wheel Radius (Hub to Tire)',
      defaultMm: 340,
      icon: <CircleDot className="w-4 h-4 text-sky-400" />
    },
    {
      id: 'crank170',
      nameTh: 'ความยาวขาจาน 170 มม. (Crank Arm)',
      nameEn: 'Crank Arm (170mm)',
      defaultMm: 170,
      icon: <Sliders className="w-4 h-4 text-amber-400" />
    },
    {
      id: 'crank1725',
      nameTh: 'ความยาวขาจาน 172.5 มม. (Crank Arm)',
      nameEn: 'Crank Arm (172.5mm)',
      defaultMm: 172.5,
      icon: <Sliders className="w-4 h-4 text-amber-400" />
    },
    {
      id: 'custom',
      nameTh: 'กำหนดขนาดวัตถุอ้างอิงเอง (Custom Reference)',
      nameEn: 'Custom Object Dimension',
      defaultMm: 500,
      icon: <Ruler className="w-4 h-4 text-purple-400" />
    }
  ];

  if (!isOpen) return null;

  const handleSelectPreset = (p: typeof presets[0]) => {
    setRefType(p.id);
    setRealMm(p.defaultMm);
  };

  const handleApply = () => {
    // If not calibrated yet, place calibration points across wheel in image space
    const pointA: Point2D = scale.pointA.x > 0 ? scale.pointA : { x: canvasWidth * 0.15, y: canvasHeight * 0.70 };
    const pointB: Point2D = scale.pointB.x > 0 ? scale.pointB : { x: canvasWidth * 0.15, y: canvasHeight * 0.70 - (canvasHeight * 0.45) };

    const dx = pointB.x - pointA.x;
    const dy = pointB.y - pointA.y;
    const pxDist = Math.sqrt(dx * dx + dy * dy);
    const pxPerMm = pxDist / (realMm || 680);

    onSaveScale({
      isCalibrated: true,
      pointA,
      pointB,
      realMm,
      pixelsPerMm: pxPerMm,
      referenceName: refType
    });

    onClose();
  };

  const handleReset = () => {
    onSaveScale({
      ...scale,
      isCalibrated: false
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 flex items-center justify-between border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">
              <Ruler className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-base">
                {isThai ? 'เทียบมาตราส่วนจริง (mm/cm Calibration)' : 'Real-world Scale Calibration (mm/cm)'}
              </h3>
              <p className="text-xs text-slate-400">
                {isThai
                  ? 'เทียบสเกลพิกเซลกับมิลลิเมตรจริง เพื่อคำนวณระยะปรับเบาะและ KOPS เป็น มม.'
                  : 'Calibrate pixels to millimeters for precise mm adjustments & KOPS offset'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Presets List */}
        <div className="p-6 space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">
              {isThai ? 'เลือกวัตถุอ้างอิงบนจักรยาน:' : 'Select Reference Object:'}
            </label>
            <div className="space-y-2">
              {presets.map(p => {
                const isSelected = refType === p.id;
                return (
                  <div
                    key={p.id}
                    onClick={() => handleSelectPreset(p)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'bg-emerald-950/40 border-emerald-500 text-white'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {p.icon}
                      <div>
                        <div className="text-xs font-medium">{isThai ? p.nameTh : p.nameEn}</div>
                        <div className="text-[11px] font-mono text-slate-400">{p.defaultMm} mm ({p.defaultMm / 10} cm)</div>
                      </div>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-emerald-400" />}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Custom Millimeter Input */}
          <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800 space-y-2">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>{isThai ? 'ขนาดความยาวจริงของวัตถุอ้างอิง:' : 'Real-world Reference Length:'}</span>
              <span className="font-mono text-emerald-400 text-xs font-bold">{realMm} mm ({(realMm / 10).toFixed(1)} cm)</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={realMm}
                onChange={e => setRealMm(Number(e.target.value))}
                min={50}
                max={2000}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-emerald-500"
              />
              <span className="text-xs font-mono text-slate-400 px-2">mm</span>
            </div>
            <p className="text-[11px] text-slate-400">
              {isThai
                ? '💡 เมื่อกดใช้งาน จะมีเส้นไม้บรรทัดสีเหลืองปรากฏบนรูป สามารถคลิกลากหัว-ท้ายไปทาบที่วัตถุอ้างอิงได้'
                : '💡 A yellow caliper ruler will appear on the canvas. Drag its two endpoints to align with the object.'}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between">
          {scale.isCalibrated ? (
            <button
              onClick={handleReset}
              className="px-3.5 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/10 rounded-xl transition"
            >
              {isThai ? 'ยกเลิกการเทียบสเกล' : 'Reset Calibration'}
            </button>
          ) : <div />}

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-slate-400 hover:text-white text-xs font-medium"
            >
              {t('common.cancel')}
            </button>
            <button
              onClick={handleApply}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-emerald-950/50"
            >
              {isThai ? 'เปิดใช้งานไม้บรรทัด' : 'Enable Ruler'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

