import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Calculator, X, Bike, ArrowRight, CheckCircle2, Info } from 'lucide-react';

interface SizingCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SizingCalculatorModal: React.FC<SizingCalculatorModalProps> = ({
  isOpen,
  onClose
}) => {
  const { t, i18n } = useTranslation();
  const isThai = i18n.language.startsWith('th');

  const [inseamInput, setInseamInput] = useState<string>('78');
  const [heightInput, setHeightInput] = useState<string>('172');

  if (!isOpen) return null;

  const clampValue = (raw: string, min: number, max: number, fallback: number): number => {
    const n = Number(raw);
    if (raw.trim() === '' || !Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  };

  const inseamCm = clampValue(inseamInput, 50, 110, 78);
  const riderHeightCm = clampValue(heightInput, 130, 220, 172);

  // Greg LeMond Formula: Saddle Height = Inseam * 0.883 (from BB to saddle top)
  const lemondHeightMm = Math.round(inseamCm * 10 * 0.883);

  // Hamley 109% Formula: Distance from pedal spindle at BDC to saddle top = Inseam * 1.09
  const hamleyHeightMm = Math.round(inseamCm * 10 * 1.09);

  // Recommended Crank Length
  let recommendedCrankMm = 170;
  if (riderHeightCm < 168 || inseamCm < 75) recommendedCrankMm = 165;
  else if (riderHeightCm <= 176) recommendedCrankMm = 170;
  else if (riderHeightCm <= 184) recommendedCrankMm = 172.5;
  else recommendedCrankMm = 175;

  // Approximate Frame Size (Road)
  const frameSizeCm = Math.round(inseamCm * 0.665);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 flex items-center justify-between border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-base">
                {isThai ? 'คำนวณขนาดรถ & ความสูงเบาะ (Inseam Sizing)' : 'Inseam & Saddle Sizing Calculator'}
              </h3>
              <p className="text-xs text-slate-400">
                {isThai
                  ? 'คำนวณความสูงเบาะและขนาดขาจานตามสูตรมาตรฐานสากล (Greg LeMond & Hamley)'
                  : 'Calculate initial saddle height & crank length via LeMond & Hamley formulas'}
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

        {/* Form Inputs */}
        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            {/* Inseam input */}
            <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800 space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 block">
                {isThai ? 'ความยาวช่วงขา (Inseam):' : 'Inseam Length:'}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  inputMode="decimal"
                  min={50}
                  max={110}
                  step="0.5"
                  value={inseamInput}
                  onChange={e => setInseamInput(e.target.value)}
                  onBlur={() => setInseamInput(String(clampValue(inseamInput, 50, 110, 78)))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-lg text-white font-mono font-bold focus:outline-none focus:border-emerald-500"
                />
                <span className="text-xs font-mono text-slate-400">cm</span>
              </div>
              <p className="text-[10px] text-slate-400">
                {isThai ? 'ยืนชิดกำแพง วัดจากพื้นถึงเป้ากางเกง' : 'Floor to crotch standing against wall'}
              </p>
            </div>

            {/* Rider Height input */}
            <div className="bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800 space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 block">
                {isThai ? 'ส่วนสูงนักปั่น (Height):' : 'Rider Height:'}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  inputMode="decimal"
                  min={130}
                  max={220}
                  step="1"
                  value={heightInput}
                  onChange={e => setHeightInput(e.target.value)}
                  onBlur={() => setHeightInput(String(clampValue(heightInput, 130, 220, 172)))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-lg text-white font-mono font-bold focus:outline-none focus:border-emerald-500"
                />
                <span className="text-xs font-mono text-slate-400">cm</span>
              </div>
              <p className="text-[10px] text-slate-400">
                {isThai ? 'ส่วนสูงรวมไม่ใส่รองเท้า' : 'Standing barefoot height'}
              </p>
            </div>
          </div>

          {/* Results Grid */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {isThai ? 'ผลการคำนวณตามสูตรอ้างอิงสากล:' : 'Formula Baseline Recommendations:'}
            </h4>

            {/* 1. LeMond Saddle Height */}
            <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-slate-200">
                  {isThai ? 'ความสูงเบาะ (สูตร LeMond):' : 'Saddle Height (LeMond Formula):'}
                </div>
                <div className="text-[11px] text-slate-400">
                  {isThai ? 'วัดจากกึ่งกลางกะโหลก (BB) ถึงกึ่งกลางผิวด้านบนเบาะ' : 'Center of BB to saddle top surface'}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-extrabold font-mono text-emerald-400">
                  {(lemondHeightMm / 10).toFixed(1)} <span className="text-xs">cm</span>
                </div>
                <div className="text-[10px] font-mono text-slate-400">({lemondHeightMm} mm)</div>
              </div>
            </div>

            {/* 2. Recommended Crank Length */}
            <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-slate-200">
                  {isThai ? 'ขนาดขาจานที่แนะนำ (Crank Arm):' : 'Recommended Crank Length:'}
                </div>
                <div className="text-[11px] text-slate-400">
                  {isThai ? 'เพื่อเปิดมุมสะโพกและลดแรงเค้นที่เข่า' : 'Optimizes hip clearance & knee strain'}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-extrabold font-mono text-sky-400">
                  {recommendedCrankMm} <span className="text-xs">mm</span>
                </div>
              </div>
            </div>

            {/* 3. Estimated Road Frame Size */}
            <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-slate-200">
                  {isThai ? 'ขนาดไซส์เฟรมเสือหมอบโดยประมาณ:' : 'Estimated Road Frame Size:'}
                </div>
                <div className="text-[11px] text-slate-400">
                  {isThai ? 'ความยาวท่อนั่ง (Seat Tube C-T)' : 'Nominal seat tube size (C-T)'}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-extrabold font-mono text-amber-400">
                  {frameSizeCm} <span className="text-xs">cm</span>
                </div>
              </div>
            </div>
          </div>

          {/* Information Notice */}
          <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-2xl flex items-start gap-2.5 text-xs text-emerald-300">
            <Info className="w-4 h-4 flex-shrink-0 mt-0.5 text-emerald-400" />
            <p className="leading-relaxed">
              {isThai
                ? 'สูตรคำนวณเป็นค่าตั้งต้นอ้างอิงทางสถิติ แนะนำให้ใช้คู่กับการวัดมุมข้อเข่า 140°-145° บนภาพถ่าย/วิดีโอ เพื่อความแม่นยำสูงสุดตามสรีระจริงของแต่ละบุคคล'
                : 'Formulas provide a strong baseline. Always verify with dynamic knee angle analysis (140°-145°) on the canvas for individual anatomical adaptation.'}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950/80 border-t border-slate-800 flex justify-end">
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

