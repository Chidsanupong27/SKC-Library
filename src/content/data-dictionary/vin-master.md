ตารางหลัก (dimension) ที่เก็บข้อมูลรถทุกคันที่ขายโดย Siam Kubota **1 แถว = 1 VIN = รถ 1 คัน**
ใช้สำหรับตอบเรื่องเจ้าของรถ/การขาย/รุ่น/พื้นที่ และเป็นตัวกลาง join ไปยังตารางงานบริการ

- **Full name:** `[Service_Data_SI].[dbo].[VIN_Master]`
- **Database (MCP `database` arg):** `Service_Data_SI`
- **Grain:** 1 row per `VIN` (key สะอาด — 904,164 แถว = 904,164 VIN ไม่ซ้ำ ณ มิ.ย. 2026)
- **Primary key สำหรับ join:** `VIN`

> หมายเหตุสิทธิ์: ตาราง `Service_Data_SI` ต้องใช้ SQL login ที่มีสิทธิ์ db_datareader
> (Azure AD account หลักอาจไม่มีสิทธิ์อ่าน) ถ้า query แล้ว permission error ให้สลับ login

## Schema (live + meaning)

| Column | Type | คำอธิบาย / วิธีใช้ |
|---|---|---|
| `VIN` | nvarchar | **Key หลัก** เลขตัวถังรถ ไม่ซ้ำ ใช้ join ไป Service_Header/Service_Item |
| `First Sale Date` | date | **วันที่ขายรถครั้งแรก** ใช้คำนวณอายุรถ (เกือบทุกเคสควรใช้ตัวนี้) |
| `First Sales Org Name` | nvarchar | Dealer ที่ขายรถครั้งแรก |
| `First Sales Org Code` | nvarchar | รหัส Dealer ที่ขายรถครั้งแรก |
| `Last Sale Date` | date | วันที่ขายต่อ (**เฉพาะมือสอง/ยึดขายต่อ** — มือหนึ่งเป็น NULL) |
| `Last Sales Org Name` | nvarchar | Dealer ที่ขายต่อ (เฉพาะกรณีขายต่อ) |
| `Last Sales Org Code` | nvarchar | รหัส Dealer ที่ขายต่อ (เฉพาะกรณีขายต่อ) |
| `Last Service Date` | date | ⛔ **ห้ามใช้** — ดึงจาก `Service_Header` แทน |
| `Last Service Org Name` | nvarchar | ⛔ **ห้ามใช้** — ดึงจาก `Service_Header` แทน |
| `Last Service Org Code` | nvarchar | ⛔ **ห้ามใช้** — ดึงจาก `Service_Header` แทน |
| `Product Type` | nvarchar | ประเภทสินค้า (ดูค่าจริงด้านล่าง) |
| `LV Main Type` | nvarchar | รุ่นสินค้า |
| `Price` | float | ราคาขายสินค้า (มี 0/NULL ~4.9% → กรองออกตอนหา avg) |
| `Name` | nvarchar | ชื่อลูกค้าที่ซื้อ (PII — ระวังการเปิดเผย) |
| `Phone` | nvarchar | เบอร์ลูกค้า (PII; ว่าง ~21%) |
| `Subdistrict` | nvarchar | ตำบลล่าสุด (ที่ AD อัพเดท) |
| `District` | nvarchar | อำเภอล่าสุด (ที่ AD อัพเดท) |
| `Province` | nvarchar | จังหวัดล่าสุด (ที่ AD อัพเดท) ✅ ใช้ field ชุดนี้เป็นพื้นที่ลูกค้า |
| `KADS Subdistrict` | nvarchar | ⚠️ ตำบลตาม check-in ในระบบ — ไม่ใช้งาน |
| `KADS District` | nvarchar | ⚠️ อำเภอตาม check-in ในระบบ — ไม่ใช้งาน |
| `KADS Province` | nvarchar | ⚠️ จังหวัดตาม check-in ในระบบ ว่าง ~38% — ไม่ใช้งาน (ใช้ `Province` แทน) |
| `KIS` | nvarchar | ติดตั้ง Telematic: `KIS` / `Non-KIS` |
| `Vehicle Status` | nvarchar | สถานะรถตอนซื้อ — **ต้องคอนเฟิร์มก่อนใช้ทุกครั้งว่าจะรวมสถานะไหน** |
| `Note` | nvarchar | ⛔ ไม่ใช้ |

## ค่าจริงของ field สำคัญ (ณ มิ.ย. 2026)

**Vehicle Status** (default งานวิเคราะห์ทั่วไปมักใช้เฉพาะ `1st Hand`):
- `1st Hand` 858,258 (95%) = รถมือหนึ่ง
- `2nd Hand` 11,138 = รถมือสอง
- `Confiscated and Sold` 30,704 · `Confiscated` 1,848 · `Abnormal` 2,216 = **ข้อมูลการยึด แต่ตารางนี้ไม่อัพเดทให้** → ดูข้อ "กฎรถยึด" ด้านล่าง

**Product Type:**
- `รถแทรกเตอร์` 772,352 (85%) · `รถเกี่ยวนวดข้าว` 83,943 · `รถขุด` 29,070 · `รถดำนา` 11,522 · `DRONE` 7,048 · `รถตัดหญ้า` · `WHEEL LOADER` · `รถตัดอ้อย` · `รถปลูกผัก` · `GREENHOUSE` (รุ่นปลาย ๆ หลักสิบ)

**KIS:** `Non-KIS` 880,944 · `KIS` 23,220 (รถติด Telematic มีแค่ ~2.6%)

## Business rules / กฎสำคัญ

0. **⚠️ กฎรถยึด (ต้องแจ้งทุกครั้งที่เริ่มเรียก VIN_Master มาใช้ครั้งแรกในแต่ละงาน):**
   สถานะ `Confiscated and Sold`, `Confiscated`, `Abnormal` ในตารางนี้ **ไม่ได้อัพเดทข้อมูลการยึดให้**
   ดังนั้นก่อนวิเคราะห์ทุกครั้ง ต้องไปดึงข้อมูลรถยึดจาก **SKL** มา filter ออกเองก่อน
   อย่าเชื่อสถานะยึดในตารางนี้ว่าครบถ้วน
1. **First vs Last Sale:** `First Sale Date/Org` = การขายครั้งแรก (ใช้เป็นค่าหลักเสมอ).
   `Last Sale*` มีค่า **เฉพาะรถที่ขายต่อ**: 2nd Hand มีครบทุกคัน, Confiscated and Sold มีบางส่วน (3,176), มือหนึ่งเป็น NULL ทั้งหมด.
   → คำนวณอายุรถ/ยอดขาย dealer ให้ใช้ `First Sale Date`/`First Sales Org Code` เว้นแต่ตั้งใจวิเคราะห์ตลาดมือสอง
2. **อายุรถ:** `DATEDIFF(YEAR, [First Sale Date], GETDATE())` — เชื่อมกับ Service Care cohort (รถอายุ 2 ปีขึ้นไป)
3. **พื้นที่:** ใช้ `Province/District/Subdistrict` (ที่อยู่ลูกค้า) **ไม่ใช้** `KADS *` (ว่างเยอะ)
4. **Placeholder date:** `First Sale Date = '1900-01-01'` มี 14 แถว = ค่า dummy ให้กรองออก
5. **PII:** `Name`, `Phone` เป็นข้อมูลส่วนบุคคล — ไม่ดึงออกมาแสดงเป็นรายคน เว้นแต่ผู้ใช้ขอชัดเจนและมีเหตุผลทางธุรกิจ
6. **กรองไทย:** ถ้าวิเคราะห์เฉพาะลูกค้าในไทย ใช้ร่วมกับ skill `filter-th-dealer`

## ตัวอย่าง query

ยอดขายรถใหม่ราย dealer ปี 2025 (เฉพาะมือหนึ่ง):
```sql
SELECT [First Sales Org Code], [First Sales Org Name],
       COUNT(*) AS units, AVG(NULLIF([Price],0)) AS avg_price
FROM [Service_Data_SI].[dbo].[VIN_Master]
WHERE [Vehicle Status] = '1st Hand'
  AND [First Sale Date] >= '2025-01-01' AND [First Sale Date] < '2026-01-01'
GROUP BY [First Sales Org Code], [First Sales Org Name]
ORDER BY units DESC;
```

รถอายุ 2 ปีขึ้นไป แยกตามรุ่น (ฐานสำหรับ Service Care):
```sql
SELECT [Product Type], [LV Main Type], COUNT(*) AS machines
FROM [Service_Data_SI].[dbo].[VIN_Master]
WHERE [Vehicle Status] = '1st Hand'
  AND [First Sale Date] <> '1900-01-01'
  AND DATEDIFF(YEAR, [First Sale Date], GETDATE()) >= 2
GROUP BY [Product Type], [LV Main Type]
ORDER BY machines DESC;
```

Map VIN -> เจ้าของ/รุ่น/พื้นที่ แล้ว join งานบริการ:
```sql
SELECT v.VIN, v.[LV Main Type], v.[Province], v.[First Sale Date], v.[KIS]
FROM [Service_Data_SI].[dbo].[VIN_Master] v
WHERE v.VIN = @vin;
-- จากนั้น join Service_Header ON Service_Header.VIN = v.VIN เพื่อดูประวัติซ่อม
```

## JOIN หลัก

```sql
JOIN [Service Data].[dbo].[Service_Header] h ON h.VIN = v.VIN
JOIN [Service Data].[dbo].[Service_Item]   i ON i.VIN = v.VIN
JOIN [Service Data].[dbo].[Service_Plan]   p ON p.VIN = v.VIN
```

## ข้อควรระวัง performance
- query GROUP BY แบบ aggregation บน 9 แสนแถวบางครั้งทำ MCP server timeout — ถ้า timeout ให้ restart server แล้วลองใหม่ / ใส่ WHERE จำกัดช่วงให้แคบลง
- column ส่วนใหญ่เป็น NVARCHAR(MAX) — หลีกเลี่ยง ORDER BY/GROUP BY บน field ที่ไม่จำเป็น
