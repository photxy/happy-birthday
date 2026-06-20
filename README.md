# Happy Birthday Website

เว็บอวยพรวันเกิดแบบหน้าเดียวสำหรับ GitHub Pages

## มีอะไรในโปรเจกต์นี้

- เป่าเทียนด้วยไมโครโฟน
- คลิกเทียนเพื่อดับทีละเล่ม
- เอฟเฟกต์คอนเฟ็ตติ
- Popup คำอวยพร
- ช่องกรอก "อยากได้อะไรเป็นของขวัญ" แล้วส่งเข้าอีเมลผ่าน Google Apps Script

## ไฟล์สำคัญ

- `index.html` = ไฟล์เว็บหลัก เอาไปอัปโหลดขึ้น GitHub Pages
- `apps-script/Code.gs` = โค้ด Google Apps Script สำหรับส่งเมล

## วิธีตั้งค่าอีเมลด้วย Google Apps Script

1. เข้า https://script.google.com
2. สร้าง New project
3. ลบโค้ดเดิม แล้ววางโค้ดจาก `apps-script/Code.gs`
4. แก้บรรทัดนี้ให้เป็นอีเมลของคุณ

```js
const RECIPIENT_EMAIL = 'YOUR_EMAIL_HERE@gmail.com';
```

5. กด Deploy > New deployment
6. เลือก Web app
7. ตั้งค่า Execute as: Me
8. ตั้งค่า Who has access: Anyone
9. กด Deploy แล้วอนุญาตสิทธิ์ส่งอีเมล
10. Copy Web app URL ที่ลงท้ายด้วย `/exec`
11. เปิดไฟล์ `index.html` แล้วเปลี่ยนบรรทัดนี้

```js
const GOOGLE_SCRIPT_URL = 'PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE';
```

เป็น URL ที่ copy มา

## วิธีอัปขึ้น GitHub Pages

1. สร้าง repository ใหม่ใน GitHub
2. อัปโหลดไฟล์ `index.html` ขึ้นไปที่ root ของ repository
3. เข้า Settings > Pages
4. Source เลือก Deploy from a branch
5. Branch เลือก `main` และ folder เลือก `/root`
6. กด Save
7. รอ GitHub สร้างเว็บ แล้วเข้า URL ที่ GitHub Pages แสดงให้

