# 🚴‍♂️ AI Bike Fitting Pro (Vibe Fitting)

> **ระบบวิเคราะห์องศาการขี่จักรยานอัจฉริยะและแนะนำการปรับตั้งรถ (Bike Fitting) ตามหลักชีวกลศาสตร์ด้วย On-Device AI**  
> Smart Biomechanical Cycling Posture, Dynamic Video Tracking & Saddle/Cockpit Adjustment Web Application.

🌐 **Live Demo:** [**https://vibe-fitting.netlify.app/**](https://vibe-fitting.netlify.app/)

[![Netlify Status](https://img.shields.io/badge/Live_Demo-vibe--fitting.netlify.app-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](https://vibe-fitting.netlify.app/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![MediaPipe](https://img.shields.io/badge/MediaPipe_AI-On--Device_WASM-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://developers.google.com/mediapipe)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

---

## ✨ ฟีเจอร์หลัก (Key Features)

1. **📷 รองรับทั้งถ่ายภาพสดและอัปโหลดรูป (Camera Snapshot & Image Upload)**
   - เปิดกล้องหน้า/หลังได้ทั้งบนคอมพิวเตอร์และสมาร์ทโฟน พร้อมตัวนับเวลาถอยหลัง (**3s / 5s Self-Timer**) เพื่อให้นักปั่นขึ้นจัดท่าบนเทรนเนอร์ได้สะดวก
   - มีภาพตัวอย่างมาตรฐาน (**Sample 1 & Sample 2**) ให้ทดสอบระบบได้ทันทีใน 1 คลิก

2. **🎬 วิเคราะห์การควงขาจากวิดีโอต่อเนื่อง (Dynamic Video Bike Fit)**
   - อัปโหลดคลิปวิดีโอหรือกดอัดวิดีโอสด 5 วินาทีเพื่อตรวจจับการเคลื่อนไหวตลอดรอบขา
   - **Auto BDC & TDC Detection:** ค้นหาเฟรมที่เหยียดเข่าสูงสุด (**6 นาฬิกา / BDC**) และงอเข่าสูงสุด (**12 นาฬิกา / TDC**) อัตโนมัติ พร้อมปุ่มกระโดดไปยังเฟรมดังกล่าวใน 1 คลิก
   - คำนวณ **รอบขา (Cadence RPM)**, **ช่วงการเคลื่อนไหวข้อเข่า (Knee ROM)**, กราฟคลื่นมุมเข่าแบบเรียลไทม์ และส่งเฟรมจากวิดีโอมาวิเคราะห์ละเอียดบน Canvas หลักได้ทันที

3. **🤖 AI ตรวจจับข้อต่ออัตโนมัติ ฟรี 100% บนเบราว์เซอร์ (On-Device MediaPipe Pose AI)**
   - ใช้โมเดล Open Source **Google MediaPipe Pose (`pose_landmarker_lite`)** รันผ่าน **WebAssembly (WASM) & WebGL GPU** ในเบราว์เซอร์ของผู้ใช้โดยตรง
   - **ไม่ต้องใช้ API Key, ไม่เสียค่า Token, ไม่มี Rate Limit และไม่ส่งรูปขึ้นเซิร์ฟเวอร์ภายนอก (100% Privacy & Offline-Ready)**
   - ตรวจจับทิศทางการหันของจักรยาน (**ซ้าย / ขวา**) อัตโนมัติ

4. **🎯 Visualize แนวทางค่าที่เหมาะสม & แผนภาพจำลองการปรับเบาะ/แฮนด์ (Target Guideline & 4-Way Blueprint)**
   - **Ghost Optimal Target Skeleton:** วาดเส้นประสีเขียวมรกตบนภาพเพื่อแสดงโครงร่างท่าปั่นที่เหมาะสม เปรียบเทียบกับท่าปัจจุบันของนักปั่น
   - **ลูกศรชี้ทิศทางปรับเบาะบนภาพ (On-Canvas Directional Arrows):** แสดงลูกศรและป้ายกำกับบนภาพว่าควร **⬆️ ยกเบาะขึ้น / ⬇️ ลดเบาะลง** หรือ **➡️ เลื่อนเดินหน้า / ⬅️ เลื่อนถอยหลัง** กี่มิลลิเมตร
   - **2D Saddle & Cockpit Blueprint:** แผนภาพกราฟิกจำลองการขยับเบาะ 4 ทิศทาง และการปรับสเต็ม/แฮนด์ (Stack & Reach) พร้อมปุ่ม **`✨ จำลองท่าที่เหมาะสมบนภาพ (Simulate Optimal Fit)`**

5. **👆 ปรับแต่งจุดข้อต่อแบบ Manual ลื่นไหลทั้งบนมือถือและคอมพิวเตอร์**
   - รองรับ **Unified HTML5 Pointer Events (`onPointerDown/Move/Up`)** พร้อมรัศมีดูดจับจุดสำหรับนิ้วมือบนมือถือ
   - **ปุ่ม `🔒 ยึดภาพนิ่ง (Lock View)`** ป้องกันภาพเลื่อนหรือกระตุกขณะใช้นิ้วลากจุด
   - **แว่นขยาย 2.2x (Magnifying Loupe)** ซูมจุดข้อต่อขณะลาก และ **แถบปุ่มลูกศรขยับละเอียด (`◀ ▲ ▼ ▶`)** ด้านล่างภาพสำหรับหน้าจอมือถือ

6. **📏 ไม้บรรทัดเทียบมาตราส่วนจริง (Real-World mm/cm Scale Calibration)**
   - เทียบสเกลพิกเซลกับขนาดวัตถุจริงบนจักรยาน เช่น ล้อ 700c รวมยาง (`680 mm`), รัศมีล้อ (`340 mm`), ขาจาน (`165 / 170 / 172.5 mm`) หรือกำหนดขนาดเอง เพื่อคำนวณระยะปรับเบาะและระยะ KOPS ออกมาเป็น **มิลลิเมตร (mm)** จริง

7. **📐 เครื่องคำนวณไซส์รถและความสูงเบาะ (Inseam & Sizing Calculator)**
   - คำนวณความสูงเบาะตั้งต้นตามสูตรสากล **Greg LeMond (`Inseam × 0.883`)** และ **Hamley (`109%`)** พร้อมแนะนำความยาวขาจานและไซส์เฟรมเสือหมอบ

8. **🌏 รองรับ 2 ภาษา (Thai / English i18n) & พิมพ์รายงาน PDF (Diagnostic Report)**
   - สลับภาษาไทย/อังกฤษแบบเรียลไทม์ด้วย `react-i18next`
   - บันทึกภาพที่วาดเส้นองศาแล้วเป็นไฟล์ **PNG** หรือสั่งพิมพ์รายงานสรุปผลเป็น **PDF**

---

## 📸 คู่มือการถ่ายภาพให้ได้ค่าที่แม่นยำที่สุด (Shooting Best Practices)

เพื่อให้การคำนวณองศาและระยะปรับเบาะแม่นยำเทียบเท่าสตูดิโอ Bike Fitting แนะนำให้เตรียมภาพถ่ายตามหลักดังนี้:

### 1. ตำแหน่งขาจานและบันได (12, 3 หรือ 6 นาฬิกา?)
ขาข้างที่ใช้วัดจะต้องเป็น **ขาฝั่งที่หันเข้าหากล้องเสมอ** โดยแต่ละตำแหน่งใช้วัดค่าดังนี้:

| ตำแหน่งขาจาน (ฝั่งใกล้กล้อง) | ความสำคัญ | ใช้สำหรับวัดค่าใดในแอป? | เกณฑ์ค่าที่เหมาะสม |
| :--- | :---: | :--- | :---: |
| **🕕 6 นาฬิกา (หรือ ~5:30 น.)**<br>*(จุดต่ำสุด / แนวเดียวกับท่อนั่ง)* | **⭐️⭐️⭐️ สำคัญที่สุด**<br>*(ใช้เป็นภาพหลัก)* | • **ความสูงเบาะ (ยกขึ้น/ลดลง)** จากมุมข้อเข่าเหยียดสุด (BDC)<br>• **มุมข้อเท้า (Ankling)** ว่าเขย่งปลายเท้าหรือส้นห้อยไหม<br>• **มุมก้มลำตัว (Torso)** และ **มุมข้อศอก/หัวไหล่ (Reach & Drop)** | • มุมเข่า: **`140° – 145°`**<br>• มุมข้อศอก: **`150° – 160°`**<br>• มุมลำตัว: **`35° – 50°`** |
| **🕒 3 นาฬิกา**<br>*(ขาจานขนานพื้นชี้ไปล้อหน้า)* | **⭐️⭐️ ภาพเสริมที่ 2**<br>*(เช็กระยะเบาะหน้า-หลัง)* | • **ระยะเบาะเดินหน้า-ถอยหลัง (Saddle Fore/Aft)**<br>• ดูเส้นแนวดิ่ง **KOPS (Knee Over Pedal Spindle)** ว่าลูกสะบ้าหัวเข่าตรงกับแกนบันไดหรือไม่ | • เส้นแนวดิ่งจากเข่าตรงกับแกนบันไดพอดี (**`0 ± 10 มม.`**) |
| **🕛 12 นาฬิกา**<br>*(จุดสูงสุดของการยกเข่า)* | **⭐️ ภาพเสริมที่ 3**<br>*(เช็กมุมสะโพก & ขาจาน)* | • **มุมพับสะโพกแคบสุด (Closed Hip Angle)**<br>• เช็กว่าต้นขาติดหน้าท้อง หรือขาจานยาวเกินไปหรือไม่ | • มุมสะโพกไม่ควรแคบกว่า **`55° – 60°`**<br>• มุมเข่างอสุด **`65° – 70°`** |

> 💡 **Tip:** หากใช้โหมด **"วิเคราะห์วิดีโอ"** ในแอป คุณสามารถปั่นควงขาตามธรรมชาติได้เลย ระบบจะตรวจจับเฟรมที่ขาอยู่จุดต่ำสุด **6 นาฬิกา (BDC)** และสูงสุด **12 นาฬิกา (TDC)** ให้โดยอัตโนมัติ

### 2. การตั้งกล้อง (Camera Positioning)
* **ตั้งฉากกับตัวรถ 90°:** กล้องต้องหันเข้าด้านข้างของรถแบบตั้งฉาก ล้อหน้าและล้อหลังอยู่ในระนาบเดียวกัน
* **ความสูงของกล้อง = ระดับท่อนอนจักรยาน (สูงจากพื้น ~80–100 ซม.):** ห้ามถ่ายกดจากมุมสูงหรือแหงนจากพื้น เพื่อป้องกันมุมเพี้ยนจาก Perspective Distortion
* **ระยะห่าง 2.5 – 3.5 เมตร (ใช้เลนส์ 1x หรือ 1.5x–2x):** หลีกเลี่ยงเลนส์มุมกว้าง (`0.5x Ultra-Wide`) เพราะขอบภาพจะโค้งทำให้มุมคลาดเคลื่อน

### 3. ท่าทางและการแต่งกายของนักปั่น (Rider Setup)
* วางมือจับที่ **ฮู้ดมือเกียร์ (Brake Hoods)** และผ่อนคลายข้อศอกตามธรรมชาติ
* สวมชุดปั่นจักรยานที่กระชับลำตัว (Bib shorts & Jersey)
* *(ทางเลือกเสริม)* แปะสติกเกอร์จุดเล็กๆ 3 จุดที่ **1. ปุ่มกระดูกสะโพกด้านข้าง (Greater Trochanter)**, **2. กึ่งกลางข้อเข่าด้านข้าง**, และ **3. ตาตุ่มข้อเท้า** จะช่วยให้วางจุดมาร์กเกอร์ได้แม่นยำระดับมิลลิเมตร

---

## 📊 มาตรฐานองศาตามประเภทจักรยาน & แหล่งอ้างอิงวิชาการ

ระบบรองรับการวิเคราะห์ 4 สไตล์การปั่น (Discipline Presets) โดยอ้างอิงจากระบบ **Retül 3D Motion Capture**, **Body Geometry Fit (Dr. Andy Pruitt)**, **Shimano Bikefitting** และงานวิจัยทางชีวกลศาสตร์การกีฬา (*Holmes et al., 1994; Peveler et al., 2005, 2007*):

| จุดวัดข้อต่อ (Joint Angle) | Road Endurance<br>*(หมอบทางไกล)* | Road Race<br>*(หมอบแข่งขัน)* | Triathlon / TT<br>*(ไตรกีฬา/แอโร่บาร์)* | Gravel / Commute<br>*(กราเวล/ท่องเที่ยว)* | ผลกระทบทางชีวกลศาสตร์หากอยู่นอกเกณฑ์ |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Knee Extension (BDC)**<br>*(สะโพก ➔ เข่า ➔ ข้อเท้า)* | `140° – 145°` | `141° – 146°` | `142° – 147°` | `138° – 144°` | • **< 138° (เบาะต่ำ):** แรงกดสะสมที่ลูกสะบ้าเข่าด้านหน้า<br>• **> 146° (เบาะสูง):** ตึงเอ็นหลังเข่า (Hamstring) สะโพกโยก |
| **Hip Angle**<br>*(ไหล่ ➔ สะโพก ➔ เข่า)* | `65° – 85°` | `55° – 75°` | `50° – 70°` | `70° – 90°` | • **แคบเกินไป:** หายใจอึดอัด ข้อสะโพกติดขัด (Hip Impingement) ปวดหลังส่วนล่าง |
| **Torso / Back Angle**<br>*(ลำตัวเทียบแนวราบ)* | `44° – 50°` | `35° – 42°` | `22° – 30°` | `50° – 60°` | • **ก้มต่ำเกินไป:** ต้องแหงนคอมาก ปวดเกร็งคอบ่าไหล่<br>• **ตั้งชันเกินไป:** ต้านลม (CdA สูง) |
| **Elbow Angle**<br>*(ไหล่ ➔ ศอก ➔ ข้อมือ)* | `150° – 160°` | `148° – 158°` | `85° – 95°`<br>*(บน Aero Pads)* | `152° – 162°` | • **> 165° (แขนตึงล็อกศอก):** แรงกระแทกสะท้านเข้าไหล่และคอ ชามือ |
| **Shoulder Angle**<br>*(สะโพก ➔ ไหล่ ➔ ศอก)* | `80° – 90°` | `80° – 90°` | `85° – 95°` | `80° – 90°` | • **> 92° (เอื้อมเกินไป):** น้ำหนักกดลงฝ่ามือและไหล่ ควรลดความยาวสเต็ม |
| **Ankle Angle**<br>*(เข่า ➔ ข้อเท้า ➔ ปลายเท้า)* | `115° – 130°` | `115° – 130°` | `115° – 135°` | `115° – 130°` | • **จิกปลายเท้ามากไป:** มักเกิดจากเบาะสูงเกินไป หรือตั้งคลีตเดินหน้าเกินไป |

---

## 🧠 หลักการทำงานของระบบ AI & คณิตศาสตร์เวกเตอร์

1. **On-Device Pose Estimation:** โมเดล `pose_landmarker_lite.task` (เก็บอยู่ใน `public/models/`) และชุดรันไทม์ WebAssembly (`public/wasm/`) จะสแกนหาจุด Landmark 33 จุดบนร่างกาย แล้วเปรียบเทียบค่า Visibility ระหว่างซีกซ้ายและขวาเพื่อเลือกด้านที่หันเข้าหากล้องอัตโนมัติ
2. **Vector Dot-Product Geometry:** คำนวณมุมภายในระหว่างเวกเตอร์ 2 แกน ($\vec{u} = A - B$ และ $\vec{v} = C - B$) ด้วยสมการ:
   $$\theta = \arccos\left(\frac{\vec{u} \cdot \vec{v}}{\|\vec{u}\| \|\vec{v}\|}\right) \times \frac{180}{\pi}$$
3. **Inverse Kinematics Guideline Projection:** คำนวณหาตำแหน่งเป้าหมายของสะโพก เข่า และไหล่ (`computeOptimalTargetLandmarks`) โดยยึดความยาวกระดูกหน้าแข้ง (Tibia), ต้นขา (Femur) และลำตัว (Torso) เดิมของนักปั่น เพื่อจำลองตำแหน่งเบาะและแฮนด์ที่ทำให้ทุกมุมเข้าสู่ช่วง Optimal พอดี

---

## 🚀 การติดตั้งและรันโปรเจกต์ (Getting Started)

### 1. รันบนเครื่อง (Local Development)
```bash
# 1. ติดตั้ง Dependencies
npm install

# 2. รัน Development Server (เปิดที่ http://localhost:3000)
npm run dev

# 3. บิลด์สำหรับ Production (สร้างโฟลเดอร์ dist/)
npm run build
```

### 2. การ Deploy ขึ้น Netlify (`https://vibe-fitting.netlify.app/`)
โปรเจกต์นี้ตั้งค่าไฟล์ [`netlify.toml`](./netlify.toml) เตรียมไว้ให้พร้อมใช้งานแล้ว (รวมถึงการตั้งค่า `Content-Type: application/wasm` และ `Cache-Control` สำหรับไฟล์โมเดล AI ใน `public/models/` และ `public/wasm/`):

* **วิธีที่ 1 (เชื่อม GitHub CI/CD):**
  1. อัปโหลดโค้ดขึ้น GitHub Repository
  2. เข้าไปที่ [Netlify Dashboard](https://app.netlify.com/) ➔ **Add new site** ➔ **Import an existing project**
  3. เลือก Repository นี้ โดยใช้ค่า:
     - **Build command:** `npm run build`
     - **Publish directory:** `dist`
  4. ตั้งชื่อ Site เป็น `vibe-fitting` เพื่อใช้งานผ่าน URL **[https://vibe-fitting.netlify.app/](https://vibe-fitting.netlify.app/)**

* **วิธีที่ 2 (Netlify Drop):**
  1. รัน `npm run build` บนเครื่อง
  2. ลากโฟลเดอร์ `dist` ไปวางที่ [https://app.netlify.com/drop](https://app.netlify.com/drop)

---

## 📁 โครงสร้างโปรเจกต์ (Project Structure)

```text
bike-fitting/
├── public/
│   ├── models/
│   │   └── pose_landmarker_lite.task     # โมเดล MediaPipe Pose AI (On-Device)
│   ├── wasm/                             # ไฟล์ WebAssembly runtime สำหรับ AI
│   └── samples/                          # ภาพตัวอย่างสำหรับทดสอบใน 1 คลิก
├── src/
│   ├── components/
│   │   ├── FittingCanvas.tsx             # Interactive HTML5 Canvas, Target Guideline, Loupe & Touch Controls
│   │   ├── SaddleAdjustmentVisualizer.tsx# แผนภาพ 2D Blueprint จำลองการปรับเบาะ 4 ทิศทาง & แฮนด์
│   │   ├── FittingAnalysis.tsx           # การ์ดแสดงผลองศาและคำแนะนำทางชีวกลศาสตร์
│   │   ├── FittingChecklist.tsx          # เช็คลิสต์ลำดับการปรับตั้งรถ (Bike Fit Guidelines)
│   │   ├── VideoFittingModal.tsx         # ระบบวิเคราะห์วิดีโอควงขาต่อเนื่อง (BDC/TDC & Cadence)
│   │   ├── CalibrationModal.tsx          # เครื่องมือไม้บรรทัดเทียบสเกลจริง (mm/cm)
│   │   ├── SizingCalculatorModal.tsx     # เครื่องคำนวณ Inseam, ความสูงเบาะ LeMond & ขาจาน
│   │   ├── CameraModal.tsx               # ระบบเปิดกล้องถ่ายภาพพร้อมตัวนับเวลาถอยหลัง
│   │   ├── FitSummaryModal.tsx           # รายงานสรุปผลสำหรับสั่งพิมพ์ / บันทึก PDF
│   │   ├── DisciplineModal.tsx           # ตัวเลือกประเภทจักรยาน 4 สไตล์
│   │   └── Navbar.tsx                    # แถบเมนูหลักแบบ Responsive
│   ├── i18n/                             # ระบบแปลภาษา ไทย (th) / อังกฤษ (en)
│   ├── types/
│   │   └── bikeFitting.ts                # TypeScript Interfaces ทั้งหมด
│   ├── utils/
│   │   ├── bikeFitting.ts                # เกณฑ์องศา, คำแนะนำการปรับ และฟังก์ชันคำนวณโครงร่างเป้าหมาย
│   │   ├── geometry.ts                   # ฟังก์ชันคณิตศาสตร์เวกเตอร์และเรขาคณิต 2D
│   │   └── poseDetector.ts               # ตัวเชื่อมต่อ MediaPipe PoseLandmarker
│   ├── App.tsx
│   └── main.tsx
├── netlify.toml                          # คอนฟิกสำหรับ Deploy ขึ้น Netlify
├── package.json
└── vite.config.ts
```

---

## 📜 License
พัฒนาขึ้นเพื่อส่งเสริมการปั่นจักรยานอย่างถูกหลักสรีรศาสตร์ ลดอาการบาดเจ็บ และเพิ่มประสิทธิภาพการปั่น โมเดล AI ขับเคลื่อนโดย Google MediaPipe (Apache License 2.0)
