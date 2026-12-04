import {
  BikeFitResults,
  DisciplineConfig,
  FitChecklistItem,
  Side,
  AngleCalculationResult
} from '../types/bikeFitting';

interface ExportReportParams {
  imageDataUrl: string;
  results: BikeFitResults;
  config: DisciplineConfig;
  checklist: FitChecklistItem[];
  side: Side;
  isThai: boolean;
}

function segmentWords(text: string, isThai: boolean): string[] {
  const IntlAny = Intl as unknown as {
    Segmenter?: new (
      locale: string,
      options: { granularity: 'word' | 'grapheme' }
    ) => { segment: (input: string) => Iterable<{ segment: string }> };
  };
  if (IntlAny.Segmenter) {
    const segmenter = new IntlAny.Segmenter(isThai ? 'th' : 'en', { granularity: 'word' });
    return Array.from(segmenter.segment(text), s => s.segment);
  }
  return text.split(/(\s+)/);
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  isThai: boolean
): string[] {
  const tokens = segmentWords(text, isThai);
  const lines: string[] = [];
  let current = '';

  for (const token of tokens) {
    const candidate = current + token;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current.trim().length > 0) {
        lines.push(current.trimStart());
      }
      if (ctx.measureText(token).width > maxWidth) {
        let chunk = '';
        for (const ch of token) {
          if (ctx.measureText(chunk + ch).width <= maxWidth) {
            chunk += ch;
          } else {
            if (chunk) lines.push(chunk);
            chunk = ch;
          }
        }
        current = chunk;
      } else {
        current = token;
      }
    }
  }
  if (current.trim().length > 0) {
    lines.push(current.trimStart());
  }
  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export async function exportFullReportImage({
  imageDataUrl,
  results,
  config,
  checklist,
  side,
  isThai
}: ExportReportParams): Promise<void> {
  const angleEntries: AngleCalculationResult[] = [
    results.kneeAngle,
    results.hipAngle,
    results.backAngle,
    results.elbowAngle,
    results.shoulderAngle,
    results.ankleAngle
  ];

  const optimalCount = angleEntries.filter(a => a.status === 'optimal').length;
  const fitScore = Math.round((optimalCount / angleEntries.length) * 100);
  const dateStr = new Date().toLocaleString(isThai ? 'th-TH' : 'en-US');

  const statusLabel = (s: AngleCalculationResult['status']) => {
    if (s === 'optimal') return isThai ? 'สมบูรณ์แบบ' : 'Optimal';
    if (s === 'warning') return isThai ? 'ปรับแต่งเล็กน้อย' : 'Adjust';
    return isThai ? 'ต้องปรับปรุง' : 'Attention';
  };

  const statusColor = (s: AngleCalculationResult['status']) => {
    if (s === 'optimal') return '#10b981';
    if (s === 'warning') return '#f59e0b';
    return '#ef4444';
  };

  const riderImg = await loadImage(imageDataUrl);

  const W = 1200;
  const pad = 40;
  const contentW = W - pad * 2;
  const colGap = 20;
  const colW = (contentW - colGap) / 2;

  // Measure image display size
  const maxImgW = contentW - 24;
  const maxImgH = 520;
  const imgScale = Math.min(maxImgW / riderImg.width, maxImgH / riderImg.height, 1);
  const drawImgW = Math.round(riderImg.width * imgScale);
  const drawImgH = Math.round(riderImg.height * imgScale);
  const imgBoxH = drawImgH + 24;

  // Offscreen canvas for text measurement
  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d')!;

  mctx.font = '400 14px "Prompt", system-ui, sans-serif';
  const angleCardLayouts = angleEntries.map(a => {
    const adviceText = (isThai ? a.adviceTh : a.adviceEn).join(' • ');
    const lines = wrapCanvasText(mctx, adviceText, colW - 36, isThai).slice(0, 3);
    const cardH = 124 + lines.length * 20;
    return { a, lines, cardH };
  });

  const angleRowHeights: number[] = [];
  for (let i = 0; i < angleCardLayouts.length; i += 2) {
    const h1 = angleCardLayouts[i].cardH;
    const h2 = angleCardLayouts[i + 1]?.cardH ?? 0;
    angleRowHeights.push(Math.max(h1, h2));
  }
  const totalAnglesH =
    angleRowHeights.reduce((sum, h) => sum + h, 0) + (angleRowHeights.length - 1) * 16;

  // Checklist layouts
  mctx.font = '400 13px "Prompt", system-ui, sans-serif';
  const checkLayouts = checklist.map(item => {
    const recText = isThai ? item.recommendationTh : item.recommendationEn;
    const lines = wrapCanvasText(mctx, recText, colW - 32, isThai).slice(0, 3);
    const cardH = 54 + lines.length * 18;
    return { item, lines, cardH };
  });

  const checkRowHeights: number[] = [];
  for (let i = 0; i < checkLayouts.length; i += 2) {
    const h1 = checkLayouts[i].cardH;
    const h2 = checkLayouts[i + 1]?.cardH ?? 0;
    checkRowHeights.push(Math.max(h1, h2));
  }
  const totalCheckH =
    checkRowHeights.reduce((sum, h) => sum + h, 0) + Math.max(0, checkRowHeights.length - 1) * 14;

  // Compute total height
  const headerH = 88;
  const sectionTitleH = 38;
  const totalH =
    pad +
    headerH +
    24 +
    imgBoxH +
    28 +
    sectionTitleH +
    totalAnglesH +
    28 +
    sectionTitleH +
    totalCheckH +
    48;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = totalH;
  const ctx = canvas.getContext('2d')!;

  // Background
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, W, totalH);

  // Outer card container
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(20, 20, W - 40, totalH - 40, 24);
  ctx.fill();
  ctx.stroke();

  let y = pad;

  // 1. Header
  ctx.fillStyle = '#10b981';
  ctx.font = '800 26px "Prompt", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('AI BIKE FITTING PRO — REPORT', pad, y + 30);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '400 14px "Prompt", system-ui, sans-serif';
  const metaText = `${isThai ? 'วันที่' : 'Date'}: ${dateStr}  |  ${
    isThai ? 'ประเภท' : 'Discipline'
  }: ${isThai ? config.nameTh : config.nameEn}  |  ${
    isThai ? 'ด้าน' : 'Side'
  }: ${side.toUpperCase()}`;
  ctx.fillText(metaText, pad, y + 58);

  // Fit Score Pill
  const scoreW = 154;
  const scoreH = 54;
  const scoreX = W - pad - scoreW;
  ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(scoreX, y + 8, scoreW, scoreH, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#10b981';
  ctx.font = '800 24px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${fitScore}% Fit`, scoreX + scoreW / 2, y + 44);

  // Divider
  y += headerH;
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad, y);
  ctx.lineTo(W - pad, y);
  ctx.stroke();
  y += 24;

  // 2. Annotated Image Box
  ctx.fillStyle = '#020617';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(pad, y, contentW, imgBoxH, 16);
  ctx.fill();
  ctx.stroke();

  const imgX = pad + (contentW - drawImgW) / 2;
  const imgY = y + 12;
  ctx.drawImage(riderImg, imgX, imgY, drawImgW, drawImgH);
  y += imgBoxH + 28;

  // 3. Measured Angles Section
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 17px "Prompt", system-ui, sans-serif';
  ctx.fillText(
    isThai ? 'ผลการวัดองศาข้อต่อสำคัญ (MEASURED ANGLES)' : 'MEASURED ANGLES',
    pad,
    y + 22
  );
  y += sectionTitleH;

  let rowY = y;
  for (let i = 0; i < angleCardLayouts.length; i += 2) {
    const rowH = angleRowHeights[i / 2];
    for (let col = 0; col < 2; col++) {
      const entry = angleCardLayouts[i + col];
      if (!entry) continue;
      const { a, lines } = entry;
      const cx = pad + col * (colW + colGap);
      const color = statusColor(a.status);

      // Card box
      ctx.fillStyle = '#020617';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(cx, rowY, colW, rowH, 14);
      ctx.fill();
      ctx.stroke();

      // Title
      ctx.fillStyle = '#f1f5f9';
      ctx.font = '600 15px "Prompt", system-ui, sans-serif';
      ctx.textAlign = 'left';
      const title = isThai ? a.targetRange.nameTh : a.targetRange.nameEn;
      ctx.fillText(title, cx + 16, rowY + 28);

      // Status Pill
      const sLabel = statusLabel(a.status);
      ctx.font = '600 12px "Prompt", system-ui, sans-serif';
      const badgeW = ctx.measureText(sLabel).width + 20;
      const badgeX = cx + colW - 16 - badgeW;
      ctx.fillStyle = `${color}22`;
      ctx.strokeStyle = `${color}66`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(badgeX, rowY + 12, badgeW, 22, 11);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.fillText(sLabel, badgeX + badgeW / 2, rowY + 27);

      // Angle value & target
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 26px "JetBrains Mono", monospace';
      ctx.fillText(`${a.angle.toFixed(1)}°`, cx + 16, rowY + 64);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 13px "JetBrains Mono", monospace';
      ctx.fillText(
        `Target: ${a.targetRange.optimalMin}° - ${a.targetRange.optimalMax}°`,
        cx + colW - 16,
        rowY + 62
      );

      // Red-Yellow-Green-Yellow-Red Gauge
      const barX = cx + 16;
      const barY = rowY + 82;
      const barW = colW - 32;
      const barH = 8;

      const span = a.targetRange.max - a.targetRange.min;
      const pct = Math.max(0, Math.min(1, (a.angle - a.targetRange.min) / span));
      const optStart = Math.max(0, Math.min(1, (a.targetRange.optimalMin - a.targetRange.min) / span));
      const optEnd = Math.max(0, Math.min(1, (a.targetRange.optimalMax - a.targetRange.min) / span));
      const warnL = Math.max(0, optStart - 0.12);
      const warnR = Math.min(1, optEnd + 0.12);

      const grad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
      grad.addColorStop(0, '#ef4444');
      grad.addColorStop(warnL, '#eab308');
      grad.addColorStop(optStart, '#10b981');
      grad.addColorStop(optEnd, '#10b981');
      grad.addColorStop(warnR, '#eab308');
      grad.addColorStop(1, '#ef4444');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, barH, 4);
      ctx.fill();

      // Pointer triangle
      const ptrX = barX + pct * barW;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(ptrX, barY + 1);
      ctx.lineTo(ptrX - 5, barY - 6);
      ctx.lineTo(ptrX + 5, barY - 6);
      ctx.closePath();
      ctx.fill();

      // Advice lines
      ctx.textAlign = 'left';
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '400 13px "Prompt", system-ui, sans-serif';
      lines.forEach((line, li) => {
        ctx.fillText(line, cx + 16, rowY + 114 + li * 20);
      });
    }
    rowY += rowH + 16;
  }

  y = rowY + 12;

  // 4. Checklist Section
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 17px "Prompt", system-ui, sans-serif';
  ctx.fillText(
    isThai ? 'เช็คลิสต์ปรับรถ (FIT CHECKLIST)' : 'FIT CHECKLIST',
    pad,
    y + 22
  );
  y += sectionTitleH;

  let cRowY = y;
  for (let i = 0; i < checkLayouts.length; i += 2) {
    const rowH = checkRowHeights[i / 2];
    for (let col = 0; col < 2; col++) {
      const entry = checkLayouts[i + col];
      if (!entry) continue;
      const { item, lines } = entry;
      const cx = pad + col * (colW + colGap);
      const color =
        item.status === 'good' ? '#10b981' : item.status === 'adjust' ? '#f59e0b' : '#38bdf8';
      const label =
        item.status === 'good'
          ? isThai
            ? 'ได้ระดับ'
            : 'Optimal'
          : item.status === 'adjust'
          ? isThai
            ? 'ปรับแต่งเล็กน้อย'
            : 'Adjust'
          : isThai
          ? 'ตรวจสอบ'
          : 'Check';

      ctx.fillStyle = '#020617';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(cx, cRowY, colW, rowH, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f1f5f9';
      ctx.font = '600 14px "Prompt", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(isThai ? item.titleTh : item.titleEn, cx + 16, cRowY + 26);

      ctx.font = '600 11px "Prompt", system-ui, sans-serif';
      const bw = ctx.measureText(label).width + 16;
      const bx = cx + colW - 14 - bw;
      ctx.fillStyle = `${color}22`;
      ctx.strokeStyle = `${color}66`;
      ctx.beginPath();
      ctx.roundRect(bx, cRowY + 11, bw, 20, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.fillText(label, bx + bw / 2, cRowY + 25);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#94a3b8';
      ctx.font = '400 13px "Prompt", system-ui, sans-serif';
      lines.forEach((line, li) => {
        ctx.fillText(line, cx + 16, cRowY + 50 + li * 18);
      });
    }
    cRowY += rowH + 14;
  }

  // Download as PNG
  const link = document.createElement('a');
  link.download = `bike-fitting-report-${new Date().toISOString().slice(0, 10)}.png`;
  link.href = canvas.toDataURL('image/png', 1.0);
  link.click();
}
