import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { LandmarkPoints, DynamicPedalMetrics, Side } from '../types/bikeFitting';
import { detectPose } from '../utils/poseDetector';
import { calculateAngle, calculateAngleToHorizontal } from '../utils/geometry';
import {
  Video,
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  X,
  Upload,
  Camera,
  Activity,
  CheckCircle2,
  ChevronRight,
  TrendingUp,
  Download
} from 'lucide-react';

interface VideoFittingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyFrameToCanvas: (imageElement: HTMLImageElement, landmarks: LandmarkPoints, side: Side) => void;
}

interface FrameRecord {
  time: number;
  kneeAngle: number;
  hipAngle: number;
  landmarks: LandmarkPoints;
  side: Side;
}

export const VideoFittingModal: React.FC<VideoFittingModalProps> = ({
  isOpen,
  onClose,
  onApplyFrameToCanvas
}) => {
  const { t, i18n } = useTranslation();
  const isThai = i18n.language.startsWith('th');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartCanvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadFileInfo, setUploadFileInfo] = useState<{ name: string; sizeMb: string } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordTimeLeft, setRecordTimeLeft] = useState(0);

  // Dynamic tracking metrics
  const [recordedFrames, setRecordedFrames] = useState<FrameRecord[]>([]);
  const [currentMetrics, setCurrentMetrics] = useState<{
    kneeAngle: number;
    hipAngle: number;
    backAngle: number;
  }>({ kneeAngle: 140, hipAngle: 70, backAngle: 45 });

  const [pedalMetrics, setPedalMetrics] = useState<DynamicPedalMetrics>({
    cadenceRpm: 85,
    maxKneeAngle: 143.5,
    minKneeAngle: 72.0,
    kneeRom: 71.5,
    maxHipAngle: 85,
    minHipAngle: 58,
    bdcTimestamp: 0,
    tdcTimestamp: 0
  });

  const animFrameRef = useRef<number | null>(null);

  // Process live video frame with MediaPipe pose
  const processFrame = useCallback(async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.paused || video.ended || video.readyState < 2) {
      if (isPlaying) {
        animFrameRef.current = requestAnimationFrame(processFrame);
      }
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    }

    // Draw video frame to canvas
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    try {
      const result = await detectPose(video, canvas.width, canvas.height);
      if (result) {
        const lm = result.landmarks;
        const knee = calculateAngle(lm.hip, lm.knee, lm.ankle);
        const hip = calculateAngle(lm.shoulder, lm.hip, lm.knee);
        const back = calculateAngleToHorizontal(lm.hip, lm.shoulder);

        setCurrentMetrics({
          kneeAngle: knee,
          hipAngle: hip,
          backAngle: back
        });

        // Record frame history
        setRecordedFrames(prev => {
          const updated = [...prev, {
            time: video.currentTime,
            kneeAngle: knee,
            hipAngle: hip,
            landmarks: lm,
            side: result.side
          }];

          // Keep last 150 frames (~5-7 seconds)
          if (updated.length > 150) updated.shift();
          return updated;
        });

        // Draw HUD overlay on canvas
        // Skeleton lines
        ctx.save();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#22c55e';
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(lm.hip.x, lm.hip.y);
        ctx.lineTo(lm.knee.x, lm.knee.y);
        ctx.lineTo(lm.ankle.x, lm.ankle.y);
        ctx.lineTo(lm.toe.x, lm.toe.y);
        ctx.stroke();

        ctx.strokeStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(lm.hip.x, lm.hip.y);
        ctx.lineTo(lm.shoulder.x, lm.shoulder.y);
        ctx.lineTo(lm.elbow.x, lm.elbow.y);
        ctx.lineTo(lm.wrist.x, lm.wrist.y);
        ctx.stroke();

        // Joints
        [lm.hip, lm.knee, lm.ankle, lm.shoulder, lm.elbow, lm.wrist].forEach(p => {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 7, 0, 2 * Math.PI);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 2;
          ctx.stroke();
        });

        // Big Knee Angle Badge
        ctx.font = 'bold 24px "JetBrains Mono", monospace';
        const text = `${knee.toFixed(1)}°`;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(lm.knee.x + 15, lm.knee.y - 20, 110, 38);
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 2;
        ctx.strokeRect(lm.knee.x + 15, lm.knee.y - 20, 110, 38);
        ctx.fillStyle = '#22c55e';
        ctx.fillText(text, lm.knee.x + 25, lm.knee.y + 8);

        ctx.restore();
      }
    } catch (e) {
      console.warn('Video frame pose error:', e);
    }

    setCurrentTime(video.currentTime);

    if (isPlaying) {
      animFrameRef.current = requestAnimationFrame(processFrame);
    }
  }, [isPlaying]);

  // Start / stop loop
  useEffect(() => {
    if (isPlaying) {
      animFrameRef.current = requestAnimationFrame(processFrame);
    } else if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
    }
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPlaying, processFrame]);

  // Calculate Cadence & ROM whenever recorded frames update
  useEffect(() => {
    if (recordedFrames.length < 10) return;

    let maxKnee = -Infinity;
    let minKnee = Infinity;
    let bdcTime = 0;
    let tdcTime = 0;

    recordedFrames.forEach(f => {
      if (f.kneeAngle > maxKnee) {
        maxKnee = f.kneeAngle;
        bdcTime = f.time;
      }
      if (f.kneeAngle < minKnee) {
        minKnee = f.kneeAngle;
        tdcTime = f.time;
      }
    });

    // Estimate Cadence: find cycle peaks in knee angle
    let peaks = 0;
    for (let i = 2; i < recordedFrames.length - 2; i++) {
      const prev = recordedFrames[i - 1].kneeAngle;
      const curr = recordedFrames[i].kneeAngle;
      const next = recordedFrames[i + 1].kneeAngle;
      if (curr > prev && curr > next && curr > 135) {
        peaks++;
      }
    }

    const timeSpan = recordedFrames[recordedFrames.length - 1].time - recordedFrames[0].time;
    let rpm = 85;
    if (timeSpan > 1 && peaks > 0) {
      rpm = Math.round((peaks / timeSpan) * 60);
      rpm = Math.max(50, Math.min(130, rpm));
    }

    setPedalMetrics({
      cadenceRpm: rpm,
      maxKneeAngle: Math.round(maxKnee * 10) / 10,
      minKneeAngle: Math.round(minKnee * 10) / 10,
      kneeRom: Math.round((maxKnee - minKnee) * 10) / 10,
      maxHipAngle: 85,
      minHipAngle: 58,
      bdcTimestamp: bdcTime,
      tdcTimestamp: tdcTime
    });

    // Draw sparkline curve on chart canvas
    const chart = chartCanvasRef.current;
    if (chart) {
      const cctx = chart.getContext('2d');
      if (cctx) {
        cctx.clearRect(0, 0, chart.width, chart.height);

        const w = chart.width;
        const h = chart.height;

        cctx.strokeStyle = 'rgba(100, 116, 139, 0.3)';
        cctx.lineWidth = 1;
        cctx.setLineDash([3, 3]);

        // Draw 140° reference line
        const refY = h - ((140 - 50) / 110) * h;
        cctx.beginPath();
        cctx.moveTo(0, refY);
        cctx.lineTo(w, refY);
        cctx.stroke();
        cctx.setLineDash([]);

        // Plot curve
        cctx.beginPath();
        cctx.strokeStyle = '#22c55e';
        cctx.lineWidth = 2.5;

        recordedFrames.forEach((rf, i) => {
          const x = (i / (recordedFrames.length - 1)) * w;
          const y = h - ((rf.kneeAngle - 50) / 110) * h;
          if (i === 0) cctx.moveTo(x, y);
          else cctx.lineTo(x, y);
        });
        cctx.stroke();
      }
    }
  }, [recordedFrames]);

  // Handle Video file upload with progress tracking
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (videoSrc && videoSrc.startsWith('blob:')) {
        URL.revokeObjectURL(videoSrc);
      }

      setUploadError(null);
      setUploadFileInfo({
        name: file.name,
        sizeMb: (file.size / (1024 * 1024)).toFixed(1)
      });
      setUploadProgress(15);
      setIsPlaying(false);
      setRecordedFrames([]);

      const url = URL.createObjectURL(file);
      setVideoSrc(url);
      if (videoRef.current) {
        videoRef.current.src = url;
        videoRef.current.load();
      }
      e.target.value = '';
    }
  };

  // Video recording from camera directly (5s clip)
  const handleRecordFromCamera = async () => {
    try {
      setIsRecording(true);
      setRecordTimeLeft(5);

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: 1280, height: 720 },
        audio: false
      });

      const mediaRecorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      mediaRecorder.ondataavailable = e => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setVideoSrc(url);
        setRecordedFrames([]);
        if (videoRef.current) {
          videoRef.current.src = url;
          videoRef.current.load();
        }
        setIsRecording(false);
      };

      mediaRecorder.start();

      let left = 5;
      const countdownInterval = setInterval(() => {
        left--;
        setRecordTimeLeft(left);
        if (left <= 0) {
          clearInterval(countdownInterval);
          mediaRecorder.stop();
        }
      }, 1000);

    } catch (err) {
      console.error('Camera recording error:', err);
      setIsRecording(false);
    }
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  // Step 1 frame forward (+0.033s)
  const stepFrame = (delta: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    setIsPlaying(false);
    video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + delta));
  };

  // Jump directly to BDC or TDC frame
  const jumpToTime = (timestamp: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    setIsPlaying(false);
    video.currentTime = timestamp;
  };

  // Capture current frame and send to main application
  const handleExportCurrentFrame = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    // Find closest recorded landmark or detect on current frame
    const closest = recordedFrames.reduce((prev, curr) => {
      return Math.abs(curr.time - video.currentTime) < Math.abs(prev.time - video.currentTime) ? curr : prev;
    }, recordedFrames[0]);

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = video.videoWidth || 1280;
    tempCanvas.height = video.videoHeight || 720;
    const ctx = tempCanvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, tempCanvas.width, tempCanvas.height);

    const img = new Image();
    img.onload = () => {
      if (closest) {
        onApplyFrameToCanvas(img, closest.landmarks, closest.side);
      }
      onClose();
    };
    img.src = tempCanvas.toDataURL('image/jpeg', 0.95);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="relative w-full max-w-5xl bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col my-4 max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 flex items-center justify-between border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">
              <Video className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-base">
                {isThai ? 'วิเคราะห์การควงขาจากวิดีโอ (Dynamic Video Bike Fit)' : 'Dynamic Cycling Video Tracking'}
              </h3>
              <p className="text-xs text-slate-400">
                {isThai
                  ? 'ตรวจจับมุมข้อต่อตลอดรอบการปั่น หาจุด BDC (เหยียดสุด) และคำนวณรอบขา (Cadence)'
                  : 'Continuous stroke motion tracking, cadence estimation, and automatic BDC / TDC detection'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition"
            >
              <Upload className="w-4 h-4 text-emerald-400" />
              <span>{isThai ? 'อัปโหลดวิดีโอ' : 'Upload Video'}</span>
            </button>

            <button
              onClick={handleRecordFromCamera}
              disabled={isRecording}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition"
            >
              <Camera className="w-4 h-4" />
              <span>{isRecording ? `${recordTimeLeft}s...` : (isThai ? 'อัดวิดีโอ 5 วิ' : 'Record 5s')}</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl transition ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Video Viewport & Tracking Canvas */}
        <div className="relative flex-1 bg-black flex items-center justify-center min-h-[380px] overflow-hidden select-none">
          {videoSrc ? (
            <>
              <video
                ref={videoRef}
                src={videoSrc}
                playsInline
                loop
                onLoadStart={() => {
                  setUploadProgress(prev => (prev !== null ? Math.max(prev, 25) : null));
                }}
                onProgress={() => {
                  const v = videoRef.current;
                  if (!v || uploadProgress === null) return;
                  if (v.buffered.length > 0 && v.duration > 0) {
                    const bufferedPct = Math.round((v.buffered.end(0) / v.duration) * 55);
                    setUploadProgress(Math.min(80, Math.max(30, 25 + bufferedPct)));
                  } else {
                    setUploadProgress(prev => (prev !== null ? Math.min(75, prev + 10) : null));
                  }
                }}
                onLoadedMetadata={() => {
                  if (videoRef.current) {
                    setDuration(videoRef.current.duration);
                  }
                  setUploadProgress(prev => (prev !== null ? Math.max(prev, 85) : null));
                }}
                onCanPlay={() => {
                  if (uploadProgress !== null) {
                    setUploadProgress(100);
                    setTimeout(() => {
                      setUploadProgress(null);
                    }, 300);
                  }
                }}
                onError={() => {
                  setUploadProgress(null);
                  setUploadError(isThai ? 'ไม่สามารถโหลดไฟล์วิดีโอนี้ได้' : 'Failed to load video file');
                }}
                className="hidden"
              />
              <canvas
                ref={canvasRef}
                className="max-w-full max-h-[50vh] object-contain rounded-xl"
              />
              {uploadProgress !== null && (
                <div className="absolute inset-0 z-20 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-6">
                  <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-200 truncate">
                        {uploadFileInfo?.name || (isThai ? 'กำลังโหลดวิดีโอ...' : 'Loading video...')}
                      </span>
                      <span className="font-mono font-bold text-emerald-400 shrink-0">
                        {uploadProgress}%
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700/60">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-sky-400 rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>
                        {uploadProgress < 80
                          ? (isThai ? 'กำลังอ่านไฟล์วิดีโอ...' : 'Reading video file...')
                          : (isThai ? 'กำลังเตรียมเฟรมแรก...' : 'Preparing first frame...')}
                      </span>
                      {uploadFileInfo && (
                        <span className="font-mono">{uploadFileInfo.sizeMb} MB</span>
                      )}
                    </div>
                  </div>
                </div>
              )}
              {uploadError && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 px-4 py-2 bg-red-500/20 border border-red-500/40 text-red-300 rounded-xl text-xs">
                  {uploadError}
                </div>
              )}
            </>
          ) : (
            <div className="text-center p-8 space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-slate-800/80 flex items-center justify-center text-emerald-400 mx-auto">
                <Video className="w-8 h-8" />
              </div>
              <h4 className="font-bold text-slate-200 text-sm">
                {isThai ? 'ยังไม่มีวิดีโอสำหรับการวิเคราะห์' : 'No Video Loaded Yet'}
              </h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                {isThai
                  ? 'อัปโหลดคลิปวิดีโอการปั่นของคุณบนเทรนเนอร์ หรือกดปุ่ม "อัดวิดีโอ 5 วิ" เพื่อเริ่มวิเคราะห์การควงขา'
                  : 'Upload an MP4/WEBM cycling clip or hit "Record 5s" to track your pedal stroke live.'}
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow transition"
                >
                  {isThai ? 'เลือกไฟล์วิดีโอ' : 'Browse Video File'}
                </button>
                <button
                  onClick={handleRecordFromCamera}
                  className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-semibold shadow transition"
                >
                  {isThai ? 'เปิดกล้องอัดคลิป' : 'Record Clip'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Video Timeline & Live Sparkline */}
        {videoSrc && (
          <div className="px-6 py-3 bg-slate-950/90 border-t border-slate-800 space-y-2">
            {/* Scrubber slider */}
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-slate-400 w-12 text-right">
                {currentTime.toFixed(1)}s
              </span>
              <input
                type="range"
                min={0}
                max={duration || 10}
                step={0.033}
                value={currentTime}
                onChange={e => {
                  const tVal = Number(e.target.value);
                  setCurrentTime(tVal);
                  if (videoRef.current) {
                    videoRef.current.currentTime = tVal;
                  }
                }}
                className="flex-1 accent-emerald-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
              <span className="font-mono text-xs text-slate-400 w-12">
                {duration.toFixed(1)}s
              </span>
            </div>

            {/* Live Knee Angle Sparkline Chart */}
            <div className="flex items-center gap-4 bg-slate-900/60 p-2 rounded-xl border border-slate-800/60">
              <div className="text-[11px] text-slate-400 font-mono w-28">
                <div className="text-emerald-400 font-bold">{isThai ? 'คลื่นมุมเข่า' : 'Knee Wave'}</div>
                <div>BDC: {pedalMetrics.maxKneeAngle}°</div>
              </div>
              <canvas
                ref={chartCanvasRef}
                width={500}
                height={40}
                className="flex-1 h-10 rounded"
              />
            </div>
          </div>
        )}

        {/* Biomechanical Pedal Metrics Cards */}
        {videoSrc && (
          <div className="px-6 py-3 bg-slate-900/95 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-slate-800 text-xs">
            {/* 1. Cadence (RPM) */}
            <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <div className="text-slate-400 text-[11px] flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-sky-400" />
                <span>{isThai ? 'รอบขาควง (Cadence)' : 'Pedal Cadence'}</span>
              </div>
              <div className="text-xl font-extrabold font-mono text-white mt-1">
                {pedalMetrics.cadenceRpm} <span className="text-xs text-sky-400 font-normal">RPM</span>
              </div>
            </div>

            {/* 2. Max Knee Extension (BDC) */}
            <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <div className="text-slate-400 text-[11px] flex items-center justify-between">
                <span>{isThai ? 'เหยียดสุด (BDC 6 น.)' : 'Max Extension (BDC)'}</span>
                <button
                  onClick={() => jumpToTime(pedalMetrics.bdcTimestamp)}
                  className="text-[10px] text-emerald-400 hover:underline font-bold"
                >
                  📍 {isThai ? 'ดูจุดนี้' : 'Jump'}
                </button>
              </div>
              <div className="text-xl font-extrabold font-mono text-emerald-400 mt-1">
                {pedalMetrics.maxKneeAngle}°
              </div>
            </div>

            {/* 3. Min Knee Flexion (TDC) */}
            <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <div className="text-slate-400 text-[11px] flex items-center justify-between">
                <span>{isThai ? 'งอเข่าสูงสุด (TDC 12 น.)' : 'Max Flexion (TDC)'}</span>
                <button
                  onClick={() => jumpToTime(pedalMetrics.tdcTimestamp)}
                  className="text-[10px] text-sky-400 hover:underline font-bold"
                >
                  📍 {isThai ? 'ดูจุดนี้' : 'Jump'}
                </button>
              </div>
              <div className="text-xl font-extrabold font-mono text-white mt-1">
                {pedalMetrics.minKneeAngle}°
              </div>
            </div>

            {/* 4. Range of Motion (ROM) */}
            <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <div className="text-slate-400 text-[11px] flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
                <span>{isThai ? 'ช่วงการเคลื่อนไหว (ROM)' : 'Knee ROM'}</span>
              </div>
              <div className="text-xl font-extrabold font-mono text-amber-400 mt-1">
                {pedalMetrics.kneeRom}°
              </div>
            </div>
          </div>
        )}

        {/* Video Player Controls Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between gap-3">
          {videoSrc ? (
            <div className="flex items-center gap-2">
              {/* Play / Pause */}
              <button
                onClick={togglePlay}
                className="p-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition"
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
              </button>

              {/* Step Back 1 Frame */}
              <button
                onClick={() => stepFrame(-0.033)}
                title="Step backward 1 frame"
                className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs transition"
              >
                <SkipBack className="w-4 h-4" />
              </button>

              {/* Step Forward 1 Frame */}
              <button
                onClick={() => stepFrame(0.033)}
                title="Step forward 1 frame"
                className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs transition"
              >
                <SkipForward className="w-4 h-4" />
              </button>

              {/* Jump to BDC */}
              <button
                onClick={() => jumpToTime(pedalMetrics.bdcTimestamp)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded-xl text-xs font-semibold transition hidden sm:inline-flex"
              >
                {isThai ? '📍 ไปที่จุดต่ำสุด BDC' : '📍 Jump to BDC'}
              </button>
            </div>
          ) : <div />}

          <div className="flex items-center gap-2">
            {videoSrc && (
              <button
                onClick={handleExportCurrentFrame}
                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-emerald-950/50"
              >
                <Download className="w-4 h-4" />
                <span>{isThai ? 'ส่งเฟรมนี้ไปวิเคราะห์บน Canvas หลัก' : 'Analyze Frame on Canvas'}</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="px-4 py-2 text-slate-400 hover:text-white text-xs font-medium"
            >
              {t('common.close')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

