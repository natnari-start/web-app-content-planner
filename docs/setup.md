# ตั้งค่า Content Planner

## Google Sheets

ในไฟล์ Content Planner ให้ใช้แท็บ `App_Posts` โดยตั้งหัวแถวแรกตรงตามลำดับด้านล่าง ตั้งคอลัมน์ C เป็นรูปแบบวันที่ `yyyy-mm-dd` และตั้งเขตเวลาไฟล์เป็น Asia/Bangkok

| คอลัมน์ | ชนิด | ข้อกำหนด |
| --- | --- | --- |
| PostID | Text | คีย์ถาวรและไม่ซ้ำ |
| Title | Text | จำเป็น |
| PublishDate | Date | จำเป็น |
| Platform | Text | จำเป็น |
| Status | Enum | Draft, Planned, Published, Archived |

App_Posts เป็นตารางข้อมูลของแอป ชีตรายเดือนและ Dashboard ของเทมเพลตใช้สูตรของเดิม การซิงก์ตารางแอปเข้ารายงานเดิมเป็นงานต่อยอด

## Apps Script และ GitHub

1. สร้าง Apps Script แบบ standalone และเปิด Google Apps Script API ที่ https://script.google.com/home/usersettings
2. ติดตั้ง clasp ด้วย `npm install -g @google/clasp` และเชื่อมบัญชีด้วย `clasp login`
3. จากโฟลเดอร์ repository สร้าง `.clasp.json` ด้วยค่า `{"scriptId":"YOUR_SCRIPT_ID","rootDir":"apps-script"}` แล้วรัน `clasp push` โดยใช้โปรเจกต์ที่สร้างสำหรับแอปนี้
4. ใน Project Settings เพิ่ม Script Property ชื่อ `CONTENT_PLANNER_SPREADSHEET_ID` โดยใส่ ID ของ Google Sheets
5. ใน Deploy เลือก New deployment → Web app และใช้การเข้าถึงแบบ Only myself สำหรับทดสอบ เปิด URL แล้วลองเพิ่มโพสต์ในสำเนาชีตก่อนใช้ข้อมูลจริง
6. ทุกครั้งที่แก้โค้ด ให้ตรวจ diff ใน GitHub ก่อนส่งขึ้น Apps Script และอัปเดตเวอร์ชัน deployment เดิมจาก Manage deployments

อ้างอิง [clasp](https://developers.google.com/apps-script/guides/clasp) และ [Apps Script web apps](https://developers.google.com/apps-script/guides/web)

## AppSheet

1. สร้างแอปจาก Google Sheets เดียวกัน เพิ่มเฉพาะตาราง App_Posts จากเมนู Data และนำตารางอื่นที่ถูกเลือกอัตโนมัติออกจากตัวแอป
2. เปิด Require sign-in และทดสอบในบัญชีเจ้าของก่อนแชร์ให้ผู้ใช้ที่กำหนด
3. ตั้ง PostID เป็น Text และ Key, ปิด Editable และใช้ Initial value `UNIQUEID()` กรณีเปิดสร้างรายการผ่าน AppSheet
4. ตั้ง Title, PublishDate, Platform, Status ให้เป็น Required โดยให้ PublishDate เป็น Date และ Status เป็น Enum ตามตาราง ตั้งค่าเริ่มต้น Status เป็น `"Draft"`
5. ในระยะแรกให้ AppSheet เป็นช่องทางแก้รายการ และใช้ Archived สำหรับเก็บเข้าคลัง ตั้งตารางเป็น Updates only เพื่อให้การเพิ่มรายการทำผ่าน Apps Script เปิดมุมมองปฏิทินตาม PublishDate และใช้ slice `[Status] <> "Archived"` สำหรับโพสต์ที่ยังใช้งาน
6. เพิ่มโพสต์ทดสอบผ่านหน้าเว็บ กด Sync ใน AppSheet และตรวจรายการเดียวกันจาก PostID เปลี่ยนสถานะใน AppSheet แล้วโหลดหน้าเว็บใหม่เพื่อตรวจผล

อ้างอิง [ตารางจาก Google Sheets](https://support.google.com/appsheet/answer/10099320) และ [คีย์ของ AppSheet](https://support.google.com/appsheet/answer/10106672)
