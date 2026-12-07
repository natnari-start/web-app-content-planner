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

`App_Posts` เป็นตารางต้นทางของเว็บและ AppSheet ในไฟล์ที่ตั้งค่าสูตรเชื่อมแล้ว แท็บ `01`–`12` แสดงโพสต์ของเดือนนั้นในคอลัมน์ `X:AC` ส่วน `Monthly Plan`, `Smart Calendar`, `Feed Review` และ `Dashboard` ดึงข้อมูลจากทั้งแผนกรอกมือและตารางแอป ตัวกรองรวมแพลตฟอร์มและสถานะของทั้งสองแหล่ง

- แก้โพสต์จากแอปใน `App_Posts` หรือ AppSheet ส่วนรายการที่กรอกมือให้แก้ในแท็บรายเดือน
- `Performance` ใช้ `PostID` ของโพสต์จากแอปได้ หากรหัสชนกับรายการในแผน รายงานใช้รายการกรอกมือ หากซ้ำกันใน `App_Posts` ระบบงดนำรายการรหัสซ้ำนั้นเข้ารายงานจนกว่าจะแก้ไข
- `Dashboard!K20` นับแถวจากแอปที่ต้องตรวจ เช่น รหัสซ้ำหรือวันที่ผิด รายการที่ไม่ระบุวันหรือใช้วันที่ผิดยังปรากฏใน `Monthly Plan` เมื่อเว้นตัวกรองเดือนว่าง โพสต์นอกปีแผนไม่รวมในรายงานของปีนั้น
- สูตรเชื่อมอ่าน `App_Posts!A2:E1000` รองรับ 999 โพสต์จากแอป สำหรับไฟล์ที่ติดตั้งแล้ว ดูคู่มือและสูตรได้ที่ `Set up` ตั้งแต่แถว 143

สูตรรายงานอยู่ใน Google Sheets ผู้ติดตั้งในไฟล์ใหม่ควรตรวจว่ามีสูตรเชื่อมแล้วก่อนใช้รายงาน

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

## บันทึกการ Deploy และผลทดสอบ

บันทึกวันที่ 7 ธันวาคม 2569

| การตรวจ | ผล |
| --- | --- |
| Apps Script เวอร์ชัน 1 | Deploy เว็บแอปแบบ `Only myself` และตั้ง `CONTENT_PLANNER_SPREADSHEET_ID` ให้ชี้ไปยังไฟล์ที่ใช้กับแอป |
| เว็บ → Google Sheets → AppSheet | เพิ่มโพสต์ทดสอบผ่านเว็บ ตรวจ `PostID` ใน `App_Posts` และพบโพสต์สถานะ `Draft` หลัง Sync ใน AppSheet เมื่อล้างโพสต์แล้ว Sync อีกครั้ง รายการทดสอบหาย |
| Google Sheets → แผนและรายงาน | ทดสอบการแสดงตามเดือน การย้ายเดือนหลังเปลี่ยนวัน ตัวกรองแพลตฟอร์มและสถานะ การจับคู่ `Performance` และการป้องกันนับรหัสซ้ำ ล้างแถวทดสอบแล้ว |
| ขอบเขตการทดสอบหลังเชื่อมรายงาน | ทดสอบจาก `App_Posts` โดยตรงใน Google Sheets การส่งผ่านเว็บและการกด Sync ใน AppSheet เป็นผลจากรอบ Deploy ก่อนเพิ่มสูตรเชื่อม |

ผู้ดูแลดู URL ของเว็บแอปและเวอร์ชันได้ที่ **Apps Script → Deploy → Manage deployments** ส่วนค่า `CONTENT_PLANNER_SPREADSHEET_ID` ให้ตั้งใน **Project Settings → Script Properties** ก่อนทดสอบการบันทึก
