export const th = {
  common: {
    appName: 'AI BIKE FITTING',
    appBadge: 'PRO',
    appSubtitle: 'คำนวณองศาและปรับท่าทางจักรยานตามหลักสรีรศาสตร์',
    optimal: 'สมบูรณ์แบบ',
    adjust: 'ปรับแต่งเล็กน้อย',
    attention: 'ต้องปรับปรุง',
    good: 'ได้ระดับ',
    inspect: 'ตรวจสอบ',
    save: 'บันทึก',
    cancel: 'ยกเลิก',
    close: 'ปิดหน้าต่าง',
    date: 'วันที่',
    discipline: 'ประเภทการปั่น',
    status: 'สถานะ',
    recommendation: 'คำแนะนำการปรับ',
    active: 'ใช้งานอยู่',
    passed: 'ผ่าน'
  },
  nav: {
    camera: 'เปิดกล้องถ่าย',
    upload: 'อัปโหลดรูป',
    samples: 'รูปตัวอย่าง:',
    sample1: 'ภาพตัวอย่าง 1',
    sample2: 'ภาพตัวอย่าง 2',
    autoAI: 'ตรวจจับ AI',
    detecting: 'กำลังตรวจจับ...',
    report: 'รายงาน',
    language: 'ภาษา'
  },
  canvas: {
    side: 'ด้านข้าง:',
    left: 'ด้านซ้าย',
    right: 'ด้านขวา',
    zoomIn: 'ซูมเข้า',
    zoomOut: 'ซูมออก',
    resetView: 'รีเซ็ตมุมมอง',
    lockView: 'ยึดภาพนิ่ง',
    unlockView: 'ปลดล็อคเลื่อนภาพ',
    layers: 'เลเยอร์',
    layerTargetGuide: 'แนวทางปรับเบาะ & โครงร่างเป้าหมาย',
    layerArcs: 'ไฮไลต์มุมองศา (Arcs)',
    layerLabels: 'ตัวเลของศา (Labels)',
    layerSkeleton: 'โครงกระดูก (Skeleton)',
    layerPlumbLine: 'แนวดิ่งเข่า KOPS Line',
    layerGuidelines: 'ข้อความ Fit Guidelines',
    layerLoupe: 'แว่นขยายจุดลาก (Loupe)',
    exportPng: 'บันทึกรูปภาพ',
    tipBanner: '💡 แตะหรือลากจุดข้อต่อ (เข่า, สะโพก, ไหล่, ข้อเท้า) เพื่อปรับตำแหน่งให้ตรงตามสรีระจริง',
    joints: {
      shoulder: 'หัวไหล่',
      elbow: 'ข้อศอก',
      wrist: 'ข้อมือ / แฮนด์',
      hip: 'ข้อสะโพก',
      knee: 'หัวเข่า',
      ankle: 'ข้อเท้า',
      toe: 'ปลายเท้า / บันได'
    },
    fitGuidelinesHeader: 'FIT GUIDELINES',
    fitGuidelinesList: [
      'Saddle Height',
      'Saddle Set Back and Tilt',
      'Cleat Set up',
      'Crank lengths',
      'Handlebar reach and drop',
      'Shifter Positions',
      'Bar angles',
      'Muscle Activation',
      'Temporary positions'
    ]
  },
  analysis: {
    fitScoreTitle: 'คะแนนความเหมาะสมของท่าปั่น (Fit Score)',
    fitScoreSubtitle: '{{count}} จาก 6 จุดวัดอยู่ในเกณฑ์สมบูรณ์แบบตามมาตรฐาน {{discipline}}',
    selectedStyle: 'สไตล์ที่เลือก:',
    optimalTarget: 'ช่วงที่เหมาะสม:',
    angles: {
      knee: {
        name: 'มุมข้อเข่า (จุดต่ำสุด BDC)',
        desc: 'วัดที่จุดต่ำสุดของขาจาน (บันได 6 นาฬิกา) เพื่อหาความสูงเบาะที่พอดี'
      },
      hip: {
        name: 'มุมข้อสะโพก (Hip Angle)',
        desc: 'มุมระหว่างลำตัวกับต้นขา ช่วยให้หายใจสะดวกและไม่กดทับหน้าท้อง'
      },
      back: {
        name: 'มุมก้มลำตัว (Torso / Back Angle)',
        desc: 'มุมลำตัวเทียบกับพื้นโลก สไตล์ Endurance นิยมประมาณ 45°-50°'
      },
      elbow: {
        name: 'มุมข้อศอก (Elbow Angle)',
        desc: 'ศอกต้องงอเล็กน้อย 150°-160° เพื่อเป็นโช้คอัพซับแรงสะเทือน'
      },
      shoulder: {
        name: 'มุมข้อต่อหัวไหล่ (Shoulder Angle)',
        desc: 'มุมระหว่างแขนและลำตัว ช่วยในการพยุงตัวอย่างสมดุล'
      },
      ankle: {
        name: 'มุมข้อเท้า (Ankling Angle)',
        desc: 'องศาข้อเท้าที่จุดต่ำสุด ปลายเท้าไม่จิกหรือกระดกส้นเท้ามากเกินไป'
      }
    }
  },
  checklist: {
    title: 'รายการเช็คเกณฑ์ Bike Fit Guidelines',
    subtitle: 'คำแนะนำการปรับแต่งรถทีละขั้นตอนตามลำดับ Fitting',
    passedSummary: 'ผ่าน {{passed}}/{{total}} รายการ',
    recLabel: 'คำแนะนำการปรับแต่ง:',
    items: {
      saddle_height: {
        title: 'Saddle Height (ความสูงเบาะ)',
        good: 'ความสูงเบาะอยู่ในเกณฑ์สมบูรณ์แบบ',
        tooHigh: 'เบาะสูงเกินไป: แนะนำให้ปรับลดความสูงหลักอานลงประมาณ 5 - 10 มม.',
        tooLow: 'เบาะต่ำเกินไป: แนะนำให้ยกหลักอานขึ้นประมาณ 5 - 10 มม.'
      },
      saddle_setback_tilt: {
        title: 'Saddle Set Back and Tilt (ระยะเยื้องและมุมก้ม-เงยของเบาะ)',
        adjust: 'เลื่อนเบาะถอยหลัง 5 มม. หรือปรับระนาบเบาะให้ขนานพื้น (0° Tilt)',
        good: 'ตำแหน่งเบาะและมุมเอียงได้ระนาบดี ตรวจสอบให้เบาะขนานพื้น'
      },
      cleat_setup: {
        title: 'Cleat Set up (ตำแหน่งแผ่นคลีตใต้รองเท้า)',
        adjust: 'ปรับตำแหน่งคลีตให้อยู่ตรงแนวกึ่งกลางกระดูกโคนนิ้วเท้า เพื่อกระจายแรงกด',
        good: 'ตำแหน่งคลีตตรงแนวกระดูกฝ่าเท้า (Ball of foot)'
      },
      crank_length: {
        title: 'Crank lengths (ความยาวขาจาน)',
        adjust: 'หากสะโพกพับแน่นที่รอบขาสูงสุด แนะนำพิจารณาขาจาน 165 มม. หรือ 167.5 มม.',
        good: 'ความยาวขาจานปัจจุบันสัมพันธ์กับสรีระและการควงขา'
      },
      reach_drop: {
        title: 'Handlebar reach and drop (ระยะเอื้อมและความสูงแฮนด์)',
        adjust: 'ปรับระยะเอื้อมและความสูงแฮนด์ (ลดสเต็มหรือเพิ่มแหวนรองคอ)',
        good: 'ระยะเอื้อมและความสูงแฮนด์พอดีกับช่วงแขน'
      },
      shifter_bar_angle: {
        title: 'Shifter Positions & Bar angles (ตำแหน่งมือเกียร์และองศาแฮนด์)',
        good: 'ปรับฮู้ดให้อยู่ในระนาบที่ข้อมือเหยียดตรงเป็นธรรมชาติ ไม่หักงอ'
      },
      muscle_activation: {
        title: 'Muscle Activation (การทำงานของกล้ามเนื้อ Glutes/Quads/Hamstrings)',
        adjust: 'ปรับความสูงเบาะเพื่อให้กล้ามเนื้อต้นขาและสะโพกทำงานสอดประสานกัน',
        good: 'กระจายการทำงานของกล้ามเนื้อก้น (Glutes) และต้นขาได้อย่างมีประสิทธิภาพ'
      }
    }
  },
  camera: {
    title: 'ถ่ายภาพวิเคราะห์ Bike Fitting',
    subtitle: 'ตั้งกล้องด้านข้างขนานกับตัวรถ 90° เพื่อความแม่นยำสูงสุด',
    frameGuide: '🚲 จัดตำแหน่งจักรยานให้อยู่ในกรอบ และบันไดอยู่ในตำแหน่ง 6 นาฬิกา (BDC)',
    switchCam: 'สลับกล้องหน้า/หลัง',
    timer3s: '3 วินาที',
    timer5s: '5 วินาที',
    snapNow: 'ถ่ายภาพทันที',
    permissionDenied: 'กรุณาอนุญาตให้เข้าถึงกล้องในเบราว์เซอร์',
    cameraNotFound: 'ไม่พบอุปกรณ์กล้อง หรือกล้องกำลังถูกใช้งานโดยแอปอื่น',
    tryAgain: 'ลองใหม่อีกครั้ง'
  },
  report: {
    title: 'รายงานผลการวิเคราะห์ Bike Fitting',
    printPdf: 'พิมพ์รายงาน / PDF',
    subtitle: 'ระบบวิเคราะห์องศาจักรยานอัจฉริยะและการปรับท่าทางตามหลักสรีรศาสตร์',
    tableJoint: 'จุดวัดข้อต่อ',
    tableMeasured: 'ค่าที่วัดได้',
    tableTarget: 'เกณฑ์มาตรฐาน',
    tableStatus: 'สถานะ',
    tableRec: 'คำแนะนำการปรับ',
    actionPlanTitle: 'สรุปขั้นตอนการปรับตั้งจักรยาน (Action Plan):'
  },
  disciplines: {
    modalTitle: 'เลือกประเภทการปั่นจักรยาน (Discipline)',
    road_endurance: {
      name: 'หมอบสไตล์ทางไกล (Road Endurance)',
      desc: 'เน้นความสบาย ปั่นต่อเนื่องนานหลายชั่วโมง ลดความล้าของคอ บ่า ไหล่ และหลังส่วนล่าง'
    },
    road_race: {
      name: 'หมอบสายแข่ง / สปอร์ต (Road Race)',
      desc: 'เน้นความลู่ลม (Aero) ส่งกำลังรอบขาสูง ท่าก้มมากขึ้น'
    },
    triathlon_tt: {
      name: 'ไตรกีฬา / แอโร่บาร์ (TT & Triathlon)',
      desc: 'วางแขนบนแอร์โร่บาร์ ก้มต่ำมากที่สุด ลำตัวขนานกับพื้นเพื่อลดแรงต้านลมสูงสุด'
    },
    gravel_commute: {
      name: 'กราเวล / ท่องเที่ยว / สัญจร (Gravel & Commute)',
      desc: 'เน้นการควบคุมรถบนทางขรุขระ วิสัยทัศน์เปิดกว้าง ลำตัวตั้งขึ้น สบายตัวที่สุด'
    }
  },
  guide: {
    title: 'หลักการวัดองศา Bike Fitting',
    p1: 'Bike Fitting คือการปรับแต่งระยะและมุมองศาของจักรยานให้สอดคล้องกับโครงสร้างกระดูก ความยืดหยุ่น และวัตถุประสงค์ในการปั่นของผู้ขี่ เพื่อให้เกิด 3 ประการสำคัญ: 1. ความสบายสูงสุด (Comfort) 2. ป้องกันการบาดเจ็บเรื้อรัง (Injury Prevention) 3. ถ่ายทอดกำลังวัตต์ได้เต็มประสิทธิภาพ (Optimal Power Output)',
    hierarchyTitle: 'ลำดับการปรับตั้งจักรยาน (Fit Hierarchy):',
    step1Title: 'Cleat & Foot:',
    step1Desc: 'ตั้งคลีตใต้รองเท้าให้ตรงแนวกระดูกฝ่าเท้า (Ball of foot)',
    step2Title: 'Saddle Height:',
    step2Desc: 'ปรับความสูงหลักอานให้มุมข้อเข่าจุดต่ำสุด (BDC) อยู่ที่ 140°-145°',
    step3Title: 'Saddle Fore/Aft & Tilt:',
    step3Desc: 'ตั้งระยะเยื้องหน้า-หลังให้ลูกสะบ้าตรงกับแกนบันได (KOPS) และเบาะขนานพื้น 0°',
    step4Title: 'Cockpit Reach & Drop:',
    step4Desc: 'ปรับความยาว Stem และแหวนรองคอ เพื่อให้ข้อศอกงอสบาย 150°-160°',
    painTitle: 'อาการเจ็บปวดที่พบบ่อยและวิธีแก้:',
    pain1Title: 'เจ็บสะบ้าหัวเข่าด้านหน้า:',
    pain1Desc: 'เบาะอาจต่ำเกินไป หรือเยื้องไปข้างหน้ามากเกินไป',
    pain2Title: 'ตึงข้อพับเข่าด้านหลัง/เอ็นร้อยหวาย:',
    pain2Desc: 'เบาะสูงเกินไป ทำให้กล้ามเนื้อแฮมสตริงเหยียดตึง',
    pain3Title: 'ชามือ / ปวดคอบ่าไหล่:',
    pain3Desc: 'ระยะเอื้อมยาวเกินไป หรือแฮนด์ต่ำเกินไป แขนล็อกตึง'
  },
  status: {
    detecting: '🤖 AI กำลังค้นหาข้อต่อและคำนวณองศา...',
    detectSuccess: '✅ ตรวจจับข้อต่อสำเร็จ (มุมมองด้าน{{side}}) - สามารถคลิกลากจุดเพื่อปรับให้แม่นยำยิ่งขึ้น',
    detectNotFound: '⚠️ ไม่พบโครงร่างคนชัดเจนในภาพ กำลังใช้ตำแหน่งเริ่มต้น คุณสามารถคลิกลากจุดเองได้',
    detectDefault: 'ℹ️ ใช้ตำแหน่งจุดเริ่มต้น (สามารถคลิกลากปรับบนตัวรถได้โดยตรง)'
  }
};

