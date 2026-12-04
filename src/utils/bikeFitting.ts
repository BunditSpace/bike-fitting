import {
  DisciplineConfig,
  DisciplineType,
  LandmarkPoints,
  BikeFitResults,
  AngleCalculationResult,
  AngleTargetRange,
  AngleStatus,
  FitChecklistItem,
  Side,
  CrankPosition,
  CalibrationScale
} from '../types/bikeFitting';
import { calculateAngle, calculateAngleToHorizontal, pixelsToMm } from './geometry';

export const DISCIPLINE_CONFIGS: Record<DisciplineType, DisciplineConfig> = {
  road_endurance: {
    id: 'road_endurance',
    nameTh: 'หมอบสไตล์ทางไกล (Road Endurance)',
    nameEn: 'Road Endurance / Gran Fondo',
    descTh: 'เน้นความสบาย ปั่นต่อเนื่องนานหลายชั่วโมง ลดความล้าของคอ บ่า ไหล่ และหลังส่วนล่าง',
    descEn: 'Focus on endurance comfort, reduced spine strain, and sustainable power output',
    kneeAngle: {
      min: 135,
      max: 148,
      optimalMin: 140,
      optimalMax: 145,
      nameTh: 'มุมข้อเข่า (จุดต่ำสุด BDC)',
      nameEn: 'Knee Extension Angle',
      descriptionTh: 'วัดที่จุดต่ำสุดของขาจาน (บันได 6 นาฬิกา) เพื่อหาความสูงเบาะที่พอดี',
      descriptionEn: 'Measured at bottom of pedal stroke (6 o’clock) to determine saddle height'
    },
    hipAngle: {
      min: 55,
      max: 95,
      optimalMin: 65,
      optimalMax: 85,
      nameTh: 'มุมข้อสะโพก (Hip Angle)',
      nameEn: 'Hip Angle',
      descriptionTh: 'มุมระหว่างลำตัวกับต้นขา ช่วยให้หายใจสะดวกและไม่กดทับหน้าท้อง',
      descriptionEn: 'Angle between torso and femur, affects breathing room and lumbar comfort'
    },
    backAngle: {
      min: 40,
      max: 55,
      optimalMin: 44,
      optimalMax: 50,
      nameTh: 'มุมก้มลำตัว (Torso / Back Angle)',
      nameEn: 'Torso Angle to Horizontal',
      descriptionTh: 'มุมลำตัวเทียบกับพื้นโลก สไตล์ Endurance นิยมประมาณ 45°-50°',
      descriptionEn: 'Torso inclination relative to ground, 45°-50° optimal for comfort'
    },
    elbowAngle: {
      min: 145,
      max: 165,
      optimalMin: 150,
      optimalMax: 160,
      nameTh: 'มุมข้อศอก (Elbow Angle)',
      nameEn: 'Elbow Angle',
      descriptionTh: 'ศอกต้องงอเล็กน้อย 150°-160° เพื่อเป็นโช้คอัพซับแรงสะเทือน',
      descriptionEn: 'Slight bend (150°-160°) to absorb road vibrations and avoid locked joints'
    },
    shoulderAngle: {
      min: 75,
      max: 95,
      optimalMin: 80,
      optimalMax: 90,
      nameTh: 'มุมข้อต่อหัวไหล่ (Shoulder Angle)',
      nameEn: 'Shoulder Angle',
      descriptionTh: 'มุมระหว่างแขนและลำตัว ช่วยในการพยุงตัวอย่างสมดุล',
      descriptionEn: 'Arm to torso angle, supporting bodyweight comfortably without excessive reach'
    },
    ankleAngle: {
      min: 110,
      max: 140,
      optimalMin: 115,
      optimalMax: 130,
      nameTh: 'มุมข้อเท้า (Ankling Angle)',
      nameEn: 'Ankle Angle',
      descriptionTh: 'องศาข้อเท้าที่จุดต่ำสุด ปลายเท้าไม่จิกหรือกระดกส้นเท้ามากเกินไป',
      descriptionEn: 'Ankle angle at pedal bottom stroke, avoiding toe-pointing or heel drop'
    }
  },

  road_race: {
    id: 'road_race',
    nameTh: 'หมอบสายแข่ง / สปอร์ต (Road Race)',
    nameEn: 'Road Race / Aero Sport',
    descTh: 'เน้นความลู่ลม (Aero) ส่งกำลังรอบขาสูง ท่าก้มมากขึ้น',
    descEn: 'Aerodynamic, lower front-end, high wattage efficiency',
    kneeAngle: {
      min: 137,
      max: 148,
      optimalMin: 141,
      optimalMax: 146,
      nameTh: 'มุมข้อเข่า (จุดต่ำสุด BDC)',
      nameEn: 'Knee Extension Angle',
      descriptionTh: 'เหยียดเข่าได้เต็มที่เพื่อส่งกำลังวัตต์สูงสุด',
      descriptionEn: 'Slightly higher saddle for maximal quad and glute recruitment'
    },
    hipAngle: {
      min: 50,
      max: 80,
      optimalMin: 55,
      optimalMax: 75,
      nameTh: 'มุมข้อสะโพก (Hip Angle)',
      nameEn: 'Hip Angle',
      descriptionTh: 'มุมก้มมากขึ้น ลู่ลมยิ่งขึ้น',
      descriptionEn: 'Aero posture with tighter hip flexion'
    },
    backAngle: {
      min: 30,
      max: 44,
      optimalMin: 35,
      optimalMax: 42,
      nameTh: 'มุมก้มลำตัว (Torso Angle)',
      nameEn: 'Torso Angle',
      descriptionTh: 'ก้มลำตัวต่ำ 35°-42° ลดแรงต้านอากาศ (CdA)',
      descriptionEn: 'Flatter back angle (35°-42°) to reduce aerodynamic drag'
    },
    elbowAngle: {
      min: 140,
      max: 165,
      optimalMin: 148,
      optimalMax: 158,
      nameTh: 'มุมข้อศอก (Elbow Angle)',
      nameEn: 'Elbow Angle',
      descriptionTh: 'งอศอกเมื่อจับฮู้ดหรือดรอปเพื่อลู่ลม',
      descriptionEn: 'Bent elbows to tuck into aerodynamic position'
    },
    shoulderAngle: {
      min: 75,
      max: 95,
      optimalMin: 80,
      optimalMax: 90,
      nameTh: 'มุมข้อต่อหัวไหล่',
      nameEn: 'Shoulder Angle',
      descriptionTh: 'มุมแขนพยุงน้ำหนักตัวเมื่อก้มต่ำ',
      descriptionEn: 'Optimal upper body support'
    },
    ankleAngle: {
      min: 110,
      max: 140,
      optimalMin: 115,
      optimalMax: 130,
      nameTh: 'มุมข้อเท้า',
      nameEn: 'Ankle Angle',
      descriptionTh: 'มุมส่งกำลังผ่านบันไดจักรยาน',
      descriptionEn: 'Power transfer through pedal stroke'
    }
  },

  triathlon_tt: {
    id: 'triathlon_tt',
    nameTh: 'ไตรกีฬา / แอโร่บาร์ (TT & Triathlon)',
    nameEn: 'Triathlon / Time Trial',
    descTh: 'วางแขนบนแอร์โร่บาร์ ก้มต่ำมากที่สุด ลำตัวขนานกับพื้นเพื่อลดแรงต้านลมสูงสุด',
    descEn: 'Aggressive aero bar position with steep seat tube angle and flat torso',
    kneeAngle: {
      min: 138,
      max: 150,
      optimalMin: 142,
      optimalMax: 147,
      nameTh: 'มุมข้อเข่า',
      nameEn: 'Knee Extension Angle',
      descriptionTh: 'ความสูงเบาะ TT มักสูงและเยื้องหน้ากว่าหมอบปกติ',
      descriptionEn: 'Steep seat angle fit to preserve running legs'
    },
    hipAngle: {
      min: 45,
      max: 75,
      optimalMin: 50,
      optimalMax: 70,
      nameTh: 'มุมข้อสะโพก',
      nameEn: 'Hip Angle',
      descriptionTh: 'มุมเปิดสะโพกผ่านการเลื่อนเบาะไปข้างหน้า',
      descriptionEn: 'Open hip angle via forward saddle placement'
    },
    backAngle: {
      min: 20,
      max: 35,
      optimalMin: 22,
      optimalMax: 30,
      nameTh: 'มุมก้มลำตัว (Torso Angle)',
      nameEn: 'Torso Angle',
      descriptionTh: 'ลำตัวแบนราบเกือบขนานพื้น (22°-30°)',
      descriptionEn: 'Extremely flat torso (22°-30°) for minimal frontal area'
    },
    elbowAngle: {
      min: 80,
      max: 110,
      optimalMin: 85,
      optimalMax: 95,
      nameTh: 'มุมข้อศอกบน Pad แอร์โร่บาร์',
      nameEn: 'Elbow Angle on Aero Pads',
      descriptionTh: 'ข้อศอกวางบนแผ่นรองทำมุมประมาณ 90° เพื่อรับน้ำหนักโดยไม่ต้องเกร็งกล้ามเนื้อ',
      descriptionEn: 'Resting on arm pads at ~90° for skeletal body support'
    },
    shoulderAngle: {
      min: 75,
      max: 100,
      optimalMin: 85,
      optimalMax: 95,
      nameTh: 'มุมหัวไหล่',
      nameEn: 'Shoulder Angle',
      descriptionTh: 'แขนท่อนบนตั้งฉากรับน้ำหนัก',
      descriptionEn: 'Vertical upper arm position'
    },
    ankleAngle: {
      min: 110,
      max: 145,
      optimalMin: 115,
      optimalMax: 135,
      nameTh: 'มุมข้อเท้า',
      nameEn: 'Ankle Angle',
      descriptionTh: 'ข้อเท้าผ่อนคลายเพื่อรักษาแรงวิ่งต่อ',
      descriptionEn: 'Preserving calf muscles for the run leg'
    }
  },

  gravel_commute: {
    id: 'gravel_commute',
    nameTh: 'กราเวล / ท่องเที่ยว / สัญจร (Gravel & Commute)',
    nameEn: 'Gravel / Touring / Commuter',
    descTh: 'เน้นการควบคุมรถบนทางขรุขระ วิสัยทัศน์เปิดกว้าง ลำตัวตั้งขึ้น สบายตัวที่สุด',
    descEn: 'Upright posture for control, bike handling, and all-terrain comfort',
    kneeAngle: {
      min: 135,
      max: 146,
      optimalMin: 138,
      optimalMax: 144,
      nameTh: 'มุมข้อเข่า',
      nameEn: 'Knee Extension Angle',
      descriptionTh: 'เน้นความคล่องตัวและการวางเท้าที่มั่นใจ',
      descriptionEn: 'Stable, confident footing and pedaling'
    },
    hipAngle: {
      min: 65,
      max: 100,
      optimalMin: 70,
      optimalMax: 90,
      nameTh: 'มุมข้อสะโพก',
      nameEn: 'Hip Angle',
      descriptionTh: 'สะโพกเปิดกว้าง สบายหลัง',
      descriptionEn: 'Open hips for upright back'
    },
    backAngle: {
      min: 48,
      max: 65,
      optimalMin: 50,
      optimalMax: 60,
      nameTh: 'มุมก้มลำตัว (Torso Angle)',
      nameEn: 'Torso Angle',
      descriptionTh: 'ลำตัวชัน 50°-60° ช่วยให้มองทางได้ไกล ไม่เมื่อยคอ',
      descriptionEn: 'Upright back 50°-60° for superior trail visibility'
    },
    elbowAngle: {
      min: 145,
      max: 165,
      optimalMin: 152,
      optimalMax: 162,
      nameTh: 'มุมข้อศอก',
      nameEn: 'Elbow Angle',
      descriptionTh: 'งอศอกเพื่อดูดซับแรงกระแทกจากทางลูกรัง',
      descriptionEn: 'Flexed elbows to absorb gravel trail bumps'
    },
    shoulderAngle: {
      min: 75,
      max: 95,
      optimalMin: 80,
      optimalMax: 90,
      nameTh: 'มุมหัวไหล่',
      nameEn: 'Shoulder Angle',
      descriptionTh: 'ควบคุมแฮนด์ได้อย่างมั่นคง',
      descriptionEn: 'Confident control over wide bars'
    },
    ankleAngle: {
      min: 110,
      max: 140,
      optimalMin: 115,
      optimalMax: 130,
      nameTh: 'มุมข้อเท้า',
      nameEn: 'Ankle Angle',
      descriptionTh: 'มุมข้อเท้าที่มั่นคง',
      descriptionEn: 'Stable ankle support'
    }
  }
};

/**
 * Evaluate single angle measurement against range
 */
export function evaluateAngle(
  angle: number,
  target: AngleTargetRange,
  type: 'knee' | 'hip' | 'back' | 'elbow' | 'shoulder' | 'ankle',
  scale?: CalibrationScale
): AngleCalculationResult {
  let status: AngleStatus = 'optimal';
  const diff = angle - ((target.optimalMin + target.optimalMax) / 2);

  if (angle >= target.optimalMin && angle <= target.optimalMax) {
    status = 'optimal';
  } else if (angle >= target.min && angle <= target.max) {
    status = 'warning';
  } else {
    status = 'danger';
  }

  const adviceTh: string[] = [];
  const adviceEn: string[] = [];
  const symptomTh: string[] = [];
  const symptomEn: string[] = [];

  if (type === 'knee') {
    if (angle > target.optimalMax) {
      // Millimeter estimate: ~2.5mm per degree of knee angle
      const estimatedMm = Math.round((angle - target.optimalMax) * 2.5);
      const mmText = estimatedMm > 0 ? `${estimatedMm} มม.` : '5 - 10 มม.';
      const mmTextEn = estimatedMm > 0 ? `${estimatedMm} mm` : '5 - 10 mm';

      adviceTh.push(`เบาะสูงเกินไป: แนะนำให้ปรับลดความสูงหลักอานลงประมาณ ${mmText}`);
      adviceTh.push(`ตรวจเช็กว่าส้นเท้าไม่จิกลงมากเกินไปขณะปั่น`);
      adviceEn.push(`Saddle too high: Lower saddle by approx ${mmTextEn}.`);
      adviceEn.push(`Ensure heels do not excessively point downwards.`);
      symptomTh.push(`เสี่ยงตึง/เจ็บเอ็นข้อพับเข่าด้านหลัง (Hamstrings/Achilles)`);
      symptomTh.push(`สะโพกโยกส่ายไปมาขณะควงขา เสียสมดุลลำตัว`);
      symptomEn.push(`Risk of posterior knee pain & hamstring/Achilles strain`);
      symptomEn.push(`Pelvic rocking leading to lower back fatigue`);
    } else if (angle < target.optimalMin) {
      const estimatedMm = Math.round((target.optimalMin - angle) * 2.5);
      const mmText = estimatedMm > 0 ? `${estimatedMm} มม.` : '5 - 10 มม.';
      const mmTextEn = estimatedMm > 0 ? `${estimatedMm} mm` : '5 - 10 mm';

      adviceTh.push(`เบาะต่ำเกินไป: แนะนำให้ยกหลักอานขึ้นประมาณ ${mmText}`);
      adviceTh.push(`ค่อยๆ ปรับขึ้นทีละ 3-5 มม. แล้วทดลองควงขา`);
      adviceEn.push(`Saddle too low: Raise saddle by approx ${mmTextEn}.`);
      adviceEn.push(`Adjust incrementally in 3-5mm steps and test.`);
      symptomTh.push(`แรงกดสะสมที่ลูกสะบ้าและเส้นเอ็นเข่าด้านหน้าสูง`);
      symptomTh.push(`กล้ามเนื้อต้นขาด้านหน้า (Quads) ล้าเร็ว ส่งแรงวัตต์ได้ไม่เต็มที่`);
      symptomEn.push(`Excessive compressive load on patella / anterior knee`);
      symptomEn.push(`Premature quadriceps fatigue and reduced power transfer`);
    } else {
      adviceTh.push(`ความสูงเบาะอยู่ในเกณฑ์ยอดเยี่ยม (${target.optimalMin}° - ${target.optimalMax}°)`);
      adviceTh.push(`รักษาระยะความสูงนี้ไว้ เพื่อประสิทธิภาพการส่งแรงสูงสุด`);
      adviceEn.push(`Saddle height is dialed in perfectly within optimal range.`);
      symptomTh.push(`ส่งกำลังควงขาได้เต็ม 360 องศา ปลอดภัยต่อข้อต่อ`);
      symptomEn.push(`Balanced muscle recruitment and optimal joint longevity.`);
    }
  } else if (type === 'hip') {
    if (angle < target.optimalMin) {
      adviceTh.push(`มุมสะโพกพับแคบเกินไป: ลองยกแฮนด์ขึ้น (เพิ่มแหวนรองคอสเต็ม) หรือลดระยะเอื้อม Reach`);
      adviceTh.push(`พิจารณาใช้ขาจานสั้นลง (Shorter cranks เช่น 165mm) เพื่อเปิดมุมสะโพก`);
      adviceEn.push(`Hip angle too compressed: Raise handlebars (add headset spacers) or reduce reach.`);
      adviceEn.push(`Consider shorter cranks (e.g. 165mm) to open up hip clearance at the top.`);
      symptomTh.push(`หายใจติดขัด ขาหนีบติดหน้าท้อง แรงกดที่หลังส่วนล่างสูง`);
      symptomEn.push(`Breathing restriction, groin impingement, lower back tension`);
    } else if (angle > target.optimalMax) {
      adviceTh.push(`มุมสะโพกเปิดกว้างมาก: สามารถปรับแฮนด์ลงหรือยืดระยะเอื้อมได้อีกหากต้องการความลู่ลม`);
      adviceEn.push(`Relaxed upright hip angle: Can lower cockpit if more aero speed is desired.`);
    } else {
      adviceTh.push(`มุมสะโพกเหมาะสม ควงขาผ่านจุด 12 นาฬิกาได้อย่างราบรื่น`);
      adviceEn.push(`Healthy hip angle, smooth pedal stroke over Top Dead Center (TDC).`);
    }
  } else if (type === 'back') {
    if (angle < target.optimalMin) {
      adviceTh.push(`ท่าก้มลำตัวต่ำมาก: หากมีอาการปวดคอหรือหลัง ให้ยกแฮนด์ขึ้น หรือหดสเต็มให้สั้นลง`);
      adviceEn.push(`Very aggressive torso drop: If experiencing neck/lumbar fatigue, raise handlebars.`);
      symptomTh.push(`ต้องแหงนคอมองทางมาก อาจเกร็งกล้ามเนื้อคอบ่าไหล่`);
      symptomEn.push(`Excessive neck hyperextension and cervical spine strain`);
    } else if (angle > target.optimalMax) {
      adviceTh.push(`ท่าปั่นค่อนข้างตั้งตรง สบายตัวมาก หากต้องการความเร็วลู่ลม ให้ลดแหวนรองคอลง`);
      adviceEn.push(`Very upright stance, high comfort. For racing, drop stem spacers.`);
    } else {
      adviceTh.push(`องศาลำตัวสมดุล เหมาะสมกับสไตล์การปั่นที่เลือก`);
      adviceEn.push(`Torso angle is well balanced for this discipline.`);
    }
  } else if (type === 'elbow') {
    if (angle > target.optimalMax) {
      adviceTh.push(`แขนตึงล็อกข้อศอก: แนะนำให้ลดระยะเอื้อม (Stem สั้นลง) หรือปรับมุมชิฟเตอร์`);
      adviceTh.push(`พยายามฝึกผ่อนคลายข้อศอกให้งอเล็กน้อยตลอดเวลา`);
      adviceEn.push(`Locked elbows: Shorten stem reach or rotate handlebars/shifters upward.`);
      adviceEn.push(`Keep slight bend in elbows to act as natural suspension.`);
      symptomTh.push(`แรงกระแทกจากถนนสะเทือนตรงเข้ากระดูกหัวไหล่และคอ เกิดอาการชามือ`);
      symptomEn.push(`Road shocks transmit directly to shoulders and neck; hand numbness`);
    } else if (angle < target.optimalMin) {
      adviceTh.push(`ข้อศอกงอมากเกินไป: ระยะเอื้อมอาจสั้นไป สามารถเพิ่มความยาวสเต็มได้`);
      adviceEn.push(`Elbows over-flexed: Cockpit reach might be too cramped; try longer stem.`);
    } else {
      adviceTh.push(`มุมข้อศอกผ่อนคลายดีเยี่ยม ซับแรงกระแทกจากผิวถนนได้ดี`);
      adviceEn.push(`Relaxed elbow bend provides natural shock absorption.`);
    }
  } else if (type === 'shoulder') {
    if (angle > target.optimalMax) {
      adviceTh.push(`ระยะเอื้อมยาวเกินไป (Over-reach): ลดความยาวสเต็มลง 10-20 มม.`);
      adviceEn.push(`Over-reaching: Shorten stem length by 10-20mm.`);
    } else {
      adviceTh.push(`มุมแขนพยุงน้ำหนักตัวสมดุล`);
      adviceEn.push(`Balanced upper body weight distribution.`);
    }
  } else if (type === 'ankle') {
    if (angle > target.optimalMax) {
      adviceTh.push(`ปลายเท้าจิกลงมากเกินไปขณะปั่น: สัมพันธ์กับเบาะที่สูงเกินไป หรือตำแหน่งคลีตเดินหน้าเกินไป`);
      adviceEn.push(`Toe pointing down excessively (ankling): Often caused by saddle too high or cleat too forward.`);
      symptomTh.push(`เมื่อยน่อง ตึงเอ็นร้อยหวาย`);
      symptomEn.push(`Calf fatigue and Achilles tendon strain`);
    } else if (angle < target.optimalMin) {
      adviceTh.push(`ส้นเท้าห้อยต่ำเกินไป: ตรวจเช็กความสูงเบาะและตำแหน่งคลีตใต้รองเท้า`);
      adviceEn.push(`Heel dropping too low: Check saddle height and cleat position.`);
    } else {
      adviceTh.push(`มุมข้อเท้าเป็นธรรมชาติ ส่งแรงผ่านฝ่าเท้าได้มั่นคง`);
      adviceEn.push(`Natural ankle mechanics and stable power transmission.`);
    }
  }

  return {
    angle,
    targetRange: target,
    status,
    difference: diff,
    adviceTh,
    adviceEn,
    symptomTh,
    symptomEn
  };
}

/**
 * Compute all bike fit results from current landmarks
 */
export function calculateBikeFit(
  landmarks: LandmarkPoints,
  discipline: DisciplineType = 'road_endurance',
  side: Side = 'left',
  scale?: CalibrationScale,
  crankPosition: CrankPosition = '6_oclock'
): BikeFitResults {
  const config = DISCIPLINE_CONFIGS[discipline];

  // 1. Knee Angle: Hip -> Knee -> Ankle
  const kneeDeg = calculateAngle(landmarks.hip, landmarks.knee, landmarks.ankle);

  // 2. Hip Angle: Shoulder -> Hip -> Knee
  const hipDeg = calculateAngle(landmarks.shoulder, landmarks.hip, landmarks.knee);

  // 3. Torso / Back Angle: Hip -> Shoulder relative to horizontal
  const backDeg = calculateAngleToHorizontal(landmarks.hip, landmarks.shoulder);

  // 4. Elbow Angle: Shoulder -> Elbow -> Wrist
  const elbowDeg = calculateAngle(landmarks.shoulder, landmarks.elbow, landmarks.wrist);

  // 5. Shoulder Angle: Hip -> Shoulder -> Elbow
  const shoulderDeg = calculateAngle(landmarks.hip, landmarks.shoulder, landmarks.elbow);

  // 6. Ankle Angle: Knee -> Ankle -> Toe
  const ankleDeg = calculateAngle(landmarks.knee, landmarks.ankle, landmarks.toe);

  // KOPS offset in pixels (horizontal difference between knee and pedal/toe)
  const pixelOffset = side === 'left' 
    ? (landmarks.knee.x - landmarks.toe.x) 
    : (landmarks.toe.x - landmarks.knee.x);

  // Convert to millimeters if calibrated scale is provided
  let kopsOffsetMm = 0;
  if (scale && scale.isCalibrated && scale.pixelsPerMm > 0) {
    kopsOffsetMm = Math.round(pixelOffset / scale.pixelsPerMm);
  } else {
    // normalized estimate
    kopsOffsetMm = Math.round(pixelOffset * 0.2);
  }

  return {
    side,
    crankPosition,
    kneeAngle: evaluateAngle(kneeDeg, config.kneeAngle, 'knee', scale),
    hipAngle: evaluateAngle(hipDeg, config.hipAngle, 'hip', scale),
    backAngle: evaluateAngle(backDeg, config.backAngle, 'back', scale),
    elbowAngle: evaluateAngle(elbowDeg, config.elbowAngle, 'elbow', scale),
    shoulderAngle: evaluateAngle(shoulderDeg, config.shoulderAngle, 'shoulder', scale),
    ankleAngle: evaluateAngle(ankleDeg, config.ankleAngle, 'ankle', scale),
    kopsOffsetMm
  };
}

/**
 * Generate Fit Guidelines Checklist matching user reference image
 */
export function generateFitChecklist(results: BikeFitResults, scale?: CalibrationScale): FitChecklistItem[] {
  const items: FitChecklistItem[] = [];

  // 1. Saddle Height
  const isBdc = results.crankPosition === '6_oclock';
  const kneeStatus = results.kneeAngle.status;
  items.push({
    id: 'saddle_height',
    titleTh: 'Saddle Height (ความสูงเบาะ)',
    titleEn: 'Saddle Height',
    category: 'saddle',
    status: !isBdc ? 'check' : (kneeStatus === 'optimal' ? 'good' : 'adjust'),
    recommendationTh: !isBdc
      ? 'โหมดขาจาน 3/12 นาฬิกา: การวัดความสูงเบาะต้องใช้ภาพที่ขาจาน 6 นาฬิกา (BDC)'
      : (results.kneeAngle.adviceTh[0] || 'มุมข้อเข่าเหมาะสมดีเยี่ยม'),
    recommendationEn: !isBdc
      ? '3/12 o\'clock mode: Saddle height requires a 6 o\'clock (BDC) crank photo.'
      : (results.kneeAngle.adviceEn[0] || 'Knee angle is in optimal range')
  });

  // 2. Saddle Set Back and Tilt (KOPS in mm if calibrated!)
  const kopsMm = results.kopsOffsetMm || 0;
  let setbackTh = 'ตำแหน่งเบาะและมุมเอียงได้ระนาบดี ตรวจสอบให้เบาะขนานพื้น';
  let setbackEn = 'Saddle fore-aft and tilt are well balanced';

  if (Math.abs(kopsMm) > 12) {
    if (kopsMm > 0) {
      setbackTh = `หัวเข่ายื่นเลยแกนบันไดไปข้างหน้า ${Math.abs(kopsMm)} มม. (KOPS Forward): แนะนำให้เลื่อนเบาะถอยหลัง`;
      setbackEn = `Knee is ${Math.abs(kopsMm)}mm ahead of pedal spindle: Slide saddle back.`;
    } else {
      setbackTh = `หัวเข่าอยู่หลังแกนบันได ${Math.abs(kopsMm)} มม. (KOPS Rearward): แนะนำให้เลื่อนเบาะเดินหน้า`;
      setbackEn = `Knee is ${Math.abs(kopsMm)}mm behind pedal spindle: Slide saddle forward.`;
    }
  }

  items.push({
    id: 'saddle_setback_tilt',
    titleTh: 'Saddle Set Back and Tilt (ระยะเยื้องและมุมก้ม-เงยของเบาะ)',
    titleEn: 'Saddle Set Back and Tilt',
    category: 'saddle',
    status: Math.abs(kopsMm) > 12 ? 'adjust' : 'good',
    recommendationTh: setbackTh,
    recommendationEn: setbackEn
  });

  // 3. Cleat Setup
  const ankleStatus = results.ankleAngle.status;
  items.push({
    id: 'cleat_setup',
    titleTh: 'Cleat Set up (ตำแหน่งแผ่นคลีตใต้รองเท้า)',
    titleEn: 'Cleat Set up',
    category: 'crank_cleat',
    status: ankleStatus === 'optimal' ? 'good' : 'adjust',
    recommendationTh: results.ankleAngle.adviceTh[0] || 'ตำแหน่งคลีตตรงแนวกระดูกฝ่าเท้า (Ball of foot)',
    recommendationEn: results.ankleAngle.adviceEn[0] || 'Cleat centered over ball of foot'
  });

  // 4. Crank lengths
  const isTdc = results.crankPosition === '12_oclock';
  const hipTight = isTdc ? results.hipAngle.angle < 48 : results.hipAngle.angle < 60;
  items.push({
    id: 'crank_length',
    titleTh: 'Crank lengths (ความยาวขาจาน)',
    titleEn: 'Crank lengths',
    category: 'crank_cleat',
    status: hipTight ? 'adjust' : 'good',
    recommendationTh: hipTight
      ? 'สะโพกพับแน่นที่จุดสูงสุด: แนะนำพิจารณาขาจานสั้นลง (เช่น 165 มม. หรือ 167.5 มม.)'
      : 'ความยาวขาจานปัจจุบันสัมพันธ์กับสรีระและการควงขา',
    recommendationEn: hipTight
      ? 'Tight hip clearance: Consider shorter crank (165mm or 167.5mm)'
      : 'Crank length suitable for current hip range'
  });

  // 5. Handlebar reach and drop
  const elbowStatus = results.elbowAngle.status;
  const backStatus = results.backAngle.status;
  items.push({
    id: 'reach_drop',
    titleTh: 'Handlebar reach and drop (ระยะเอื้อมและความสูงแฮนด์)',
    titleEn: 'Handlebar reach and drop',
    category: 'cockpit',
    status: (elbowStatus === 'optimal' && backStatus === 'optimal') ? 'good' : 'adjust',
    recommendationTh: elbowStatus !== 'optimal' 
      ? results.elbowAngle.adviceTh[0] 
      : 'ระยะเอื้อมและความสูงแฮนด์พอดีกับช่วงแขน',
    recommendationEn: elbowStatus !== 'optimal' 
      ? results.elbowAngle.adviceEn[0] 
      : 'Cockpit reach and drop are well configured'
  });

  // 6. Shifter Positions & Bar angles
  items.push({
    id: 'shifter_bar_angle',
    titleTh: 'Shifter Positions & Bar angles (ตำแหน่งมือเกียร์และองศาแฮนด์)',
    titleEn: 'Shifter Positions & Bar angles',
    category: 'cockpit',
    status: elbowStatus === 'optimal' ? 'good' : 'check',
    recommendationTh: 'ปรับฮู้ดให้อยู่ในระนาบที่ข้อมือเหยียดตรงเป็นธรรมชาติ ไม่หักงอ',
    recommendationEn: 'Position hoods to maintain neutral, straight wrist alignment'
  });

  // 7. Muscle Activation & Posture
  items.push({
    id: 'muscle_activation',
    titleTh: 'Muscle Activation (การทำงานของกล้ามเนื้อ Glutes/Quads/Hamstrings)',
    titleEn: 'Muscle Activation',
    category: 'posture',
    status: kneeStatus === 'optimal' ? 'good' : 'adjust',
    recommendationTh: kneeStatus === 'optimal' 
      ? 'กระจายการทำงานของกล้ามเนื้อก้น (Glutes) และต้นขาได้อย่างมีประสิทธิภาพ' 
      : 'ปรับความสูงเบาะเพื่อให้กล้ามเนื้อต้นขาและสะโพกทำงานสอดประสานกัน',
    recommendationEn: kneeStatus === 'optimal' 
      ? 'Balanced muscle recruitment across glutes, hamstrings, and quads' 
      : 'Adjust saddle to optimize muscle firing order'
  });

  return items;
}

/**
 * Compute ideal target landmarks (Ghost Guideline Pose) based on current limb lengths
 * and the selected discipline's optimal angle midpoints.
 */
export function computeOptimalTargetLandmarks(
  landmarks: LandmarkPoints,
  discipline: DisciplineType = 'road_endurance',
  side: Side = 'right'
): LandmarkPoints {
  const config = DISCIPLINE_CONFIGS[discipline];
  const dir = side === 'right' ? 1 : -1;

  // Limb segment lengths from current rider
  const tibiaLen = Math.max(40, Math.hypot(landmarks.knee.x - landmarks.ankle.x, landmarks.knee.y - landmarks.ankle.y));
  const femurLen = Math.max(40, Math.hypot(landmarks.hip.x - landmarks.knee.x, landmarks.hip.y - landmarks.knee.y));
  const torsoLen = Math.max(40, Math.hypot(landmarks.shoulder.x - landmarks.hip.x, landmarks.shoulder.y - landmarks.hip.y));
  const upperArmLen = Math.max(30, Math.hypot(landmarks.elbow.x - landmarks.shoulder.x, landmarks.elbow.y - landmarks.shoulder.y));
  const forearmLen = Math.max(30, Math.hypot(landmarks.wrist.x - landmarks.elbow.x, landmarks.wrist.y - landmarks.elbow.y));

  // 1. Keep Ankle & Toe anchored on pedal
  const targetAnkle = { ...landmarks.ankle };
  const targetToe = { ...landmarks.toe };

  // 2. Target Knee: align horizontally closer to KOPS (over pedal spindle / toe.x) while keeping tibia length
  const maxHorizontalShift = tibiaLen * 0.65;
  const desiredKneeX = landmarks.toe.x;
  const clampedDx = Math.max(-maxHorizontalShift, Math.min(maxHorizontalShift, desiredKneeX - targetAnkle.x));
  const targetKneeX = targetAnkle.x + clampedDx;
  const targetKneeY = targetAnkle.y - Math.sqrt(Math.max(100, tibiaLen * tibiaLen - clampedDx * clampedDx));
  const targetKnee = { x: targetKneeX, y: targetKneeY };

  // 3. Target Hip (Saddle position): achieve optimal knee extension angle (e.g. 142.5 deg)
  const optKneeDeg = (config.kneeAngle.optimalMin + config.kneeAngle.optimalMax) / 2;
  const optKneeRad = (optKneeDeg * Math.PI) / 180;
  const angleKneeToAnkle = Math.atan2(targetAnkle.y - targetKnee.y, targetAnkle.x - targetKnee.x);
  // Rotate femur from knee->ankle vector
  const hipAngleRad = side === 'right'
    ? angleKneeToAnkle + optKneeRad
    : angleKneeToAnkle - optKneeRad;

  const targetHip = {
    x: targetKnee.x + Math.cos(hipAngleRad) * femurLen,
    y: targetKnee.y + Math.sin(hipAngleRad) * femurLen
  };

  // 4. Target Shoulder: achieve optimal torso back angle relative to horizontal
  const optBackDeg = (config.backAngle.optimalMin + config.backAngle.optimalMax) / 2;
  const optBackRad = (optBackDeg * Math.PI) / 180;
  const targetShoulder = {
    x: targetHip.x + dir * Math.cos(optBackRad) * torsoLen,
    y: targetHip.y - Math.sin(optBackRad) * torsoLen
  };

  // 5. Target Elbow: achieve optimal shoulder angle (e.g. 85 deg from torso)
  const optShoulderDeg = (config.shoulderAngle.optimalMin + config.shoulderAngle.optimalMax) / 2;
  const optShoulderRad = (optShoulderDeg * Math.PI) / 180;
  const angleShoulderToHip = Math.atan2(targetHip.y - targetShoulder.y, targetHip.x - targetShoulder.x);
  const elbowDirRad = side === 'right'
    ? angleShoulderToHip - optShoulderRad
    : angleShoulderToHip + optShoulderRad;

  const targetElbow = {
    x: targetShoulder.x + Math.cos(elbowDirRad) * upperArmLen,
    y: targetShoulder.y + Math.sin(elbowDirRad) * upperArmLen
  };

  // 6. Target Wrist (Handlebar hood): achieve optimal elbow flexion angle (e.g. 155 deg)
  const optElbowDeg = (config.elbowAngle.optimalMin + config.elbowAngle.optimalMax) / 2;
  const optElbowRad = (optElbowDeg * Math.PI) / 180;
  const angleElbowToShoulder = Math.atan2(targetShoulder.y - targetElbow.y, targetShoulder.x - targetElbow.x);
  const wristDirRad = side === 'right'
    ? angleElbowToShoulder + optElbowRad
    : angleElbowToShoulder - optElbowRad;

  const targetWrist = {
    x: targetElbow.x + Math.cos(wristDirRad) * forearmLen,
    y: targetElbow.y + Math.sin(wristDirRad) * forearmLen
  };

  return {
    ...landmarks,
    ankle: targetAnkle,
    toe: targetToe,
    knee: targetKnee,
    hip: targetHip,
    shoulder: targetShoulder,
    elbow: targetElbow,
    wrist: targetWrist
  };
}

