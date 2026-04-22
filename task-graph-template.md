# Task Graph: Classroom Checkers Project

## Global Task

- **Goal statement:** สร้างเว็บแอปพลิเคชันเกมหมากฮอส (Checkers) ที่ทำงานบนระบบ Google Apps Script โดยเน้นระบบการเล่นแบบ Turn-based ระหว่างผู้เล่นและ AI (Minimax Algorithm)
- **Target users:** นักเรียน ครู หรือผู้ที่ต้องการเล่นเกมผ่าน Google Workspace โดยไม่ต้องติดตั้งโปรแกรมเพิ่มเติม
- **Expected value:** ระบบเกมที่เข้าถึงง่ายผ่าน Google Sheets/Web App มีกฎกติกาที่ถูกต้องแม่นยำ และมีความท้าทายจาก AI ที่ปรับระดับความยากได้

## Constraints

- **Time:** [กำหนดวันสิ้นสุดโปรเจกต์]
- **Tools:** Google Apps Script (.gs), HTML5, CSS3, JavaScript (Frontend), Google Sheets UI
- **Safety/Policy:** ปฏิบัติตามโควตา Google Apps Script (เช่น Execution time limit 6 นาที) และการจัดการสิทธิ์การเข้าถึง Spreadsheet

## Task Graph

| Task ID | Subtask | Owner | Dependency | Definition of Done |
|---|---|---|---|---|
| **T1** | **Core Game Engine** | Developer | - | ฟังก์ชัน `isValidMove` และ `executeMove` รองรับการเดิน King และการกินหมากได้ถูกต้อง |
| **T2** | **AI Logic & Minimax** | Developer | T1 | `findBestMove` สามารถเลือกทางเลือกที่คะแนนสูงสุด (Evaluate Board) ตามความลึกที่กำหนดได้ |
| **T3** | **Frontend Board UI** | Frontend Dev | - | ไฟล์ `Index.html` เรนเดอร์กระดาน 8x8 และแสดงผลหมาก (⚫, ⚪, 🔴, 🔵) ได้สวยงาม |
| **T4** | **System Integration** | Developer | T2, T3 | ผู้เล่นสามารถคลิกเดินหมาก และระบบสลับตาให้ AI เดินต่อได้โดยอัตโนมัติจนจบเกม |

## Risks and Mitigation

| Risk | Impact | Mitigation | HITL Trigger |
|---|---|---|---|
| **AI Latency** | สูง | จำกัด Depth ของ Minimax และเพิ่ม Loading state ในหน้า UI | เมื่อ AI ใช้เวลาคำนวณเกิน 3-5 วินาทีต่อเทิร์น |
| **Rule Bypass** | กลาง | ใช้ Server-side validation เสมอ (ไม่เช็คกฎที่ Client-side เพียงอย่างเดียว) | เมื่อมีการเรียกใช้ฟังก์ชันเคลื่อนที่หมากจาก Console |
| **Quota Limits** | ต่ำ | ลดการเรียกใช้ `SpreadsheetApp` บ่อยๆ โดยใช้ตัวแปร Array ใน Memory แทน | เมื่อเกิด Error "Exceeded maximum execution time" |