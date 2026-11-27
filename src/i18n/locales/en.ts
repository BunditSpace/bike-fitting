export const en = {
  common: {
    appName: 'AI BIKE FITTING',
    appBadge: 'PRO',
    appSubtitle: 'Biomechanical Cycling Posture & Angle Analysis',
    optimal: 'Optimal',
    adjust: 'Slight Adjust',
    attention: 'Attention Needed',
    good: 'In Spec',
    inspect: 'Inspect',
    save: 'Save',
    cancel: 'Cancel',
    close: 'Close',
    date: 'Date',
    discipline: 'Discipline',
    status: 'Status',
    recommendation: 'Recommendation',
    active: 'Active',
    passed: 'Passed'
  },
  nav: {
    camera: 'Camera',
    upload: 'Upload',
    samples: 'Samples:',
    sample1: 'Sample 1',
    sample2: 'Sample 2',
    autoAI: 'Auto AI',
    detecting: 'Detecting...',
    report: 'Report',
    language: 'Language'
  },
  canvas: {
    side: 'Side:',
    left: 'Left',
    right: 'Right',
    zoomIn: 'Zoom In',
    zoomOut: 'Zoom Out',
    resetView: 'Reset View',
    lockView: 'Lock View',
    unlockView: 'Unlock View',
    layers: 'Layers',
    layerTargetGuide: 'Target Guideline & Arrows',
    layerArcs: 'Angle Arcs',
    layerLabels: 'Angle Degrees',
    layerSkeleton: 'Skeleton Lines',
    layerPlumbLine: 'KOPS Plumb Line',
    layerGuidelines: 'Fit Guidelines Overlay',
    layerLoupe: 'Magnifying Loupe',
    exportPng: 'Export PNG',
    tipBanner: '💡 Drag any joint marker (knee, hip, shoulder, ankle) to fine-tune exact anatomy placement',
    joints: {
      shoulder: 'Shoulder',
      elbow: 'Elbow',
      wrist: 'Wrist / Hood',
      hip: 'Hip',
      knee: 'Knee',
      ankle: 'Ankle',
      toe: 'Toe / Pedal'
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
    fitScoreTitle: 'Bike Fit Alignment Score',
    fitScoreSubtitle: '{{count}} of 6 key angles within ideal range for {{discipline}}',
    selectedStyle: 'Discipline:',
    optimalTarget: 'Optimal Target:',
    angles: {
      knee: {
        name: 'Knee Extension Angle (BDC)',
        desc: 'Measured at bottom of stroke (6 o’clock) to determine optimal saddle height'
      },
      hip: {
        name: 'Hip Angle',
        desc: 'Torso to femur angle; governs breathing room and lumbar comfort'
      },
      back: {
        name: 'Torso / Back Angle to Horizontal',
        desc: 'Torso inclination relative to ground; 45°-50° optimal for endurance comfort'
      },
      elbow: {
        name: 'Elbow Angle',
        desc: 'Slight flex (150°-160°) acts as natural shock suspension for upper body'
      },
      shoulder: {
        name: 'Shoulder Angle',
        desc: 'Arm to torso angle supporting body weight without over-reaching'
      },
      ankle: {
        name: 'Ankling Angle',
        desc: 'Ankle angle at bottom of stroke; avoids excessive toe-pointing or heel drop'
      }
    }
  },
  checklist: {
    title: 'Bike Fit Guidelines Checklist',
    subtitle: 'Step-by-step tuning sequence based on biomechanical geometry',
    passedSummary: '{{passed}}/{{total}} Passed',
    recLabel: 'Adjustment Recommendation:',
    items: {
      saddle_height: {
        title: 'Saddle Height',
        good: 'Saddle height is dialed in within optimal range',
        tooHigh: 'Saddle too high: Lower saddle height by approx 5 - 10 mm',
        tooLow: 'Saddle too low: Raise saddle height by approx 5 - 10 mm'
      },
      saddle_setback_tilt: {
        title: 'Saddle Set Back and Tilt',
        adjust: 'Slide saddle back 5mm or level saddle tilt to 0°',
        good: 'Saddle fore-aft and tilt are well balanced'
      },
      cleat_setup: {
        title: 'Cleat Set up',
        adjust: 'Position cleat centered under ball of foot to balance load',
        good: 'Cleat centered over ball of foot'
      },
      crank_length: {
        title: 'Crank lengths',
        adjust: 'Consider shorter crank (165mm) to open up hip clearance at top dead center',
        good: 'Crank length suitable for current hip flexion range'
      },
      reach_drop: {
        title: 'Handlebar reach and drop',
        adjust: 'Adjust cockpit reach (shorten stem or add spacers to relieve locked elbows)',
        good: 'Cockpit reach and drop are well configured'
      },
      shifter_bar_angle: {
        title: 'Shifter Positions & Bar angles',
        good: 'Position hoods to maintain neutral, straight wrist alignment'
      },
      muscle_activation: {
        title: 'Muscle Activation',
        adjust: 'Fine-tune saddle height to optimize firing order between quads and glutes',
        good: 'Balanced muscle recruitment across glutes, hamstrings, and quads'
      }
    }
  },
  camera: {
    title: 'Capture Bike Fitting Photo',
    subtitle: 'Position camera perpendicular (90°) to bike for accurate angular analysis',
    frameGuide: '🚲 Align bike within frame with pedal at bottom stroke (6 o’clock)',
    switchCam: 'Switch Camera',
    timer3s: '3s Timer',
    timer5s: '5s Timer',
    snapNow: 'Snap Photo',
    permissionDenied: 'Camera permission denied. Please allow access in your browser settings.',
    cameraNotFound: 'Camera device not found or already in use by another application.',
    tryAgain: 'Try Again'
  },
  report: {
    title: 'Bike Fitting Diagnostic Report',
    printPdf: 'Print / Save PDF',
    subtitle: 'Smart Biomechanical Bicycle Fitting & Posture Adjustment Report',
    tableJoint: 'Joint / Segment',
    tableMeasured: 'Measured',
    tableTarget: 'Ideal Range',
    tableStatus: 'Status',
    tableRec: 'Recommendation',
    actionPlanTitle: 'Fit Tuning Action Plan:'
  },
  disciplines: {
    modalTitle: 'Select Cycling Discipline',
    road_endurance: {
      name: 'Road Endurance / Gran Fondo',
      desc: 'Focused on endurance comfort, reduced spine strain, and sustainable power output'
    },
    road_race: {
      name: 'Road Race / Aero Sport',
      desc: 'Aerodynamic, lower front-end, high cadence efficiency, aggressive flat back'
    },
    triathlon_tt: {
      name: 'Triathlon / Time Trial',
      desc: 'Aggressive aero bar position with steep seat tube angle and flat torso'
    },
    gravel_commute: {
      name: 'Gravel / Touring / Commuter',
      desc: 'Upright posture for control, bike handling, and all-terrain comfort'
    }
  },
  guide: {
    title: 'Bike Fitting Fundamentals',
    p1: 'Bike fitting harmonizes bicycle contact points with the rider’s biomechanics to achieve three vital goals: 1. Maximum comfort, 2. Overuse injury prevention, 3. Optimal aerodynamic efficiency and power output.',
    hierarchyTitle: 'Fit Tuning Hierarchy:',
    step1Title: 'Cleat & Foot:',
    step1Desc: 'Align cleats under the ball of the foot (1st-5th metatarsal heads).',
    step2Title: 'Saddle Height:',
    step2Desc: 'Set saddle height for 140°-145° knee extension at bottom of stroke.',
    step3Title: 'Saddle Fore/Aft & Tilt:',
    step3Desc: 'Set fore/aft so patella aligns over pedal spindle (KOPS) with level 0° tilt.',
    step4Title: 'Cockpit Reach & Drop:',
    step4Desc: 'Adjust stem length and headset spacers for relaxed 150°-160° elbows.',
    painTitle: 'Common Pain Symptoms & Remedies:',
    pain1Title: 'Anterior Knee Pain (Patellar):',
    pain1Desc: 'Saddle likely too low or too far forward.',
    pain2Title: 'Posterior Knee Pain (Hamstrings/Achilles):',
    pain2Desc: 'Saddle likely too high, causing excessive extension.',
    pain3Title: 'Hand Numbness & Neck Pain:',
    pain3Desc: 'Over-reaching cockpit or excessive bar drop locking arms.'
  },
  status: {
    detecting: '🤖 AI detecting landmarks...',
    detectSuccess: '✅ Detected landmarks ({{side}} side) - Drag markers to fine tune',
    detectNotFound: '⚠️ Could not detect clear human pose. Using default markers; drag them manually.',
    detectDefault: 'ℹ️ Using interactive marker positions. Drag markers to match rider.'
  }
};

