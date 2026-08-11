ตารางลูก (detail) ฝั่งบริการ เก็บ **1 แถว = 1 รายการย่อยในงานบริการ** (อะไหล่ 1 รายการ / ค่าแรง / ค่าบริการอื่นๆ) 1 งานบริการ (`DBM Order Number`) มีได้หลายแถว ใช้ตอบเรื่องว่างานหนึ่ง ๆ มีรายการอะไหล่/ค่าแรง/ค่าบริการอะไรบ้าง และเป็นต้นทางของ Warranty Category รายบรรทัด (ก่อนถูกรวมเป็น comma ใน Service_Header)

- **Full name:** `[Service Data].[dbo].[Service_Item]`
- **Database (MCP `database` arg):** `Service Data`
- **Grain:** 1 row per line item (`DBM Order Number` + `Item Number`) — แถวมากกว่า Service_Header หลายเท่า (เพราะ 1 งานมีหลายรายการ)
- **Primary key (logical):** `DBM Order Number` + `Item Number`
- **Join keys:** `DBM Order Number` → Service_Header · `VIN` → VIN_Master
- **ขอบเขตข้อมูล:** เป็นรายการย่อยของงานที่อยู่ใน Service_Header (งานที่ปิดแล้ว) — ค่ารวมทั้งงาน/Order Type/สถานะ/วันปิดงาน ให้ยึด **Service_Header** เป็น authoritative

> หมายเหตุสิทธิ์: ตาราง `Service Data` ต้องใช้ SQL login ที่มีสิทธิ์ db_datareader
> (Azure AD account หลักอาจไม่มีสิทธิ์อ่าน) ถ้า query แล้ว permission error ให้สลับ login

## Schema (live + meaning)

Type เป็นค่าจริงจาก live schema (มิ.ย. 2026) · ✅ = ใช้บ่อย/แนะนำ · ⛔ = ไม่เอา · ⚠️ = ใช้อย่างระวัง

| Column | Type | คำอธิบาย / วิธีใช้ |
|---|---|---|
| `DBM Order Number` | VARCHAR(10) | **Key หลัก** รหัสงาน ใช้ join กลับไป Service_Header (ซ้ำได้ — 1 งานหลายแถว) |
| `Item Number` | VARCHAR(6) | ✅ ลำดับรายการย่อยภายในงาน — คู่กับ DBM Order Number = unique 1 แถว |
| `Short text for sales order item` | NVARCHAR(150) | ✅ ชื่อ/คำอธิบายรายการย่อย (ชื่ออะไหล่, รายการค่าแรง ฯลฯ) |
| `Item Category` | NVARCHAR(50) | ✅ ประเภทรายการ — มี **3 ค่าจริง**: `อะไหล่` / `ค่าแรง` / `ค่าบริการอื่นๆ` (ดูส่วนค่าจริงด้านล่าง) |
| `Material` | VARCHAR(18) | ✅ Part no. ของอะไหล่ (รายการที่ไม่ใช่อะไหล่อาจว่าง) |
| `Quantity` | DECIMAL | ✅ จำนวนชิ้นที่เปลี่ยน/รายการ |
| `Sales unit` | VARCHAR(3) | ⛔ หน่วยนับ ไม่ค่อยใช้ |
| `Subtotal 5` | DECIMAL | ราคาก่อนหักส่วนลด (รายบรรทัด) |
| `Subtotal 6` | DECIMAL | ส่วนลด (รายบรรทัด) |
| `Net Price` | DECIMAL | ✅ มูลค่าสุทธิหลังหักส่วนลด (รายบรรทัด) |
| `Currency` | NVARCHAR(10) | ⛔ หน่วยเงิน ไม่เอา |
| `Warranty Category` | VARCHAR(2) | ✅ **ค่าเดี่ยวรายบรรทัด** (F1–F3, K1–K2, E1–E9, B1–B4, P1–P7, W, WI, WD, WX, '') — ⚠️ ต่างจาก Service_Header ที่รวมเป็น comma · ความหมายของค่าดู skill `service-header` |
| `Order Type` | NVARCHAR(50) | ⚠️ ประเภทงาน — **ให้ยึดจาก Service_Header** (field ระดับงาน) ตัวนี้ซ้ำมาเฉย ๆ |
| `Sales Org Code` | VARCHAR(4) | รหัส Dealer ที่บริการ (เหมือน Service_Header) |
| `Sales Org Name` | NVARCHAR(80) | ชื่อ Dealer ที่บริการ (เหมือน Service_Header) |
| `Plant Code` | VARCHAR(4) | รหัสสาขาย่อยของ Dealer (เหมือน Service_Header) |
| `Plant Name` | NVARCHAR(80) | ชื่อสาขาย่อยของ Dealer (เหมือน Service_Header) |
| `Sold-to party` | VARCHAR(10) | ⛔ รหัสลูกค้า SAP — ใช้ฝั่ง Service_Header (Customer ID/KUBOTA ID) แทน |
| `VIN` | VARCHAR(25) | ✅ หมายเลขรถ ใช้ join ไป `VIN_Master` (เหมือน Service_Header) |
| `Vehicle Type Text` | NVARCHAR(150) | ประเภทสินค้า เช่น รถแทรกเตอร์ (เหมือน Service_Header) |
| `LV Main Type` | VARCHAR(20) | รุ่นรถ เช่น L4708SP (เหมือน Service_Header) |
| `Billing Date` | DATE | ✅ **วันปิดงาน** — ใช้เป็น reference date หลัก + ใส่ WHERE ช่วงวันที่กัน timeout |
| `Document Date` | DATE | ⛔ วันเปิดงาน ไม่ค่อยใช้ |
| `Usage Hours` | INT | ชั่วโมงรถ ณ วันเข้าบริการ (เหมือน Service_Header) |
| `Usage Hour Unit` | VARCHAR(2) | ⛔ ไม่เอา |
| `Symptom` | NVARCHAR(MAX) | อาการ/รายละเอียดงาน (free text) — หลีกเลี่ยง ORDER BY/GROUP BY |
| `UpdateTime` | DATETIME2 | ⛔ เวลาที่อัพเดท ไม่เอา |

## ค่าจริงของ field สำคัญ (ณ มิ.ย. 2026)

### Item Category — มี 3 ค่าเท่านั้น (สัดส่วนจากตัวอย่าง มิ.ย. 2025)

| ค่า | ความหมาย | สัดส่วน |
|---|---|---|
| `อะไหล่` | ค่าอะไหล่ที่เปลี่ยน (มี Part no. ใน `Material`) | สูงสุด (~78%) |
| `ค่าแรง` | ค่าแรงช่าง | กลาง (~14%) |
| `ค่าบริการอื่นๆ` | ค่าบริการเบ็ดเตล็ด **รวมค่ารถ/ค่าขนส่ง** ไว้ในนี้ | น้อย (~7%) |

> ⚠️ ไม่มี Item Category แยกชื่อ "ค่ารถ" — ค่ารถ/ค่าขนส่งถูกจัดอยู่ใน `ค่าบริการอื่นๆ`
> ถ้าต้องแยกค่ารถออกมาตรง ๆ ให้ดูชุด `Transport Base` ใน **Service_Header** แทน

### Warranty Category — ค่าเดี่ยวรายบรรทัด (ต่างจาก Service_Header)

ที่ระดับ item เก็บ **ค่าเดียวต่อแถว** (`VARCHAR(2)`) ไม่มีการคั่น comma:
`F1–F3`, `K1–K2`, `E1–E9`, `B1–B4`, `P1–P7`, `W`, `WI`, `WD`, `WX` และค่าว่าง `''` (ส่วนใหญ่)
→ Service_Header เป็นตัว **รวมค่าเหล่านี้ของทุกบรรทัดในงานเดียว** เป็น string คั่น comma (เช่น `W,WI`)
→ ความหมายของแต่ละค่า (F=ตรวจฟรี, W=เคลมประกัน ฯลฯ) ดูที่ skill `service-header`

## Business rules / กฎสำคัญ

1. **เป็นตารางลูก:** 1 งาน (`DBM Order Number`) มีหลายแถว — ถ้าจะนับ "จำนวนงาน" ต้อง `COUNT(DISTINCT [DBM Order Number])` ไม่ใช่ `COUNT(*)`
2. **ค่ารวม/ประเภทงาน/วันปิด ยึด Service_Header:** ค่าใช้จ่ายรวมทั้งงาน, Order Type, สถานะปิดงาน ให้ใช้จาก Service_Header เป็นหลัก · Service_Item ใช้เมื่อต้องการ "รายบรรทัด"
3. **Warranty Category ที่นี่ = ค่าเดี่ยว:** filter ตรง ๆ ได้เลย (เช่น `= 'W'`) ไม่ต้อง LIKE แบบ Service_Header — แต่ถ้าจะดู "ค่ารวมของทั้งงาน" ให้ไปดู Service_Header
4. **Item Category มี 3 ค่า:** `อะไหล่` / `ค่าแรง` / `ค่าบริการอื่นๆ` — "ค่ารถ" ไม่ใช่ค่าแยก (อยู่ใน ค่าบริการอื่นๆ)
5. **อะไหล่จริงดูที่ `Material`:** Part no. มีเฉพาะแถว `Item Category = 'อะไหล่'` เป็นหลัก
6. **Reference date = `Billing Date`** (วันปิดงาน) เหมือน Service_Header — **ต้องใส่ WHERE ช่วงวันที่เสมอ** เพราะตารางใหญ่มาก
7. **Thai literal:** เทียบค่าไทย (เช่น `Item Category = N'อะไหล่'`) ต้องใส่ prefix `N''` สำหรับ NVARCHAR
8. **กรองไทย:** ถ้าวิเคราะห์เฉพาะลูกค้าในไทย ใช้ร่วมกับ skill `filter-th-dealer`

## ตัวอย่าง query

แยกยอดตามประเภทรายการ (อะไหล่/ค่าแรง/ค่าบริการอื่นๆ) ในเดือนเดียว:
```sql
SELECT [Item Category],
       COUNT(*) AS lines,
       SUM([Net Price]) AS net_total
FROM [Service Data].[dbo].[Service_Item]
WHERE [Billing Date] >= '2025-06-01' AND [Billing Date] < '2025-07-01'
GROUP BY [Item Category]
ORDER BY net_total DESC;
```

อะไหล่ที่ถูกเปลี่ยนบ่อยสุด (Part no.) ในช่วงที่กำหนด:
```sql
SELECT [Material], [Short text for sales order item],
       SUM([Quantity]) AS qty, COUNT(*) AS lines
FROM [Service Data].[dbo].[Service_Item]
WHERE [Billing Date] >= '2025-06-01' AND [Billing Date] < '2025-07-01'
  AND [Item Category] = N'อะไหล่'
GROUP BY [Material], [Short text for sales order item]
ORDER BY qty DESC;
```

ดึงรายการย่อยทั้งหมดของงานหนึ่ง:
```sql
SELECT [Item Number], [Item Category], [Material],
       [Short text for sales order item], [Quantity],
       [Subtotal 5] AS before_discount, [Subtotal 6] AS discount, [Net Price]
FROM [Service Data].[dbo].[Service_Item]
WHERE [DBM Order Number] = @order
ORDER BY [Item Number];
```

## JOIN หลัก

```sql
-- ย้อนกลับไปหัวงาน (ประเภทงาน/ลูกค้า/ค่ารวม/สถานะ)
JOIN [Service Data].[dbo].[Service_Header] h
  ON i.[DBM Order Number] = h.[DBM Order Number]

-- ข้อมูลรถ/เจ้าของ/รุ่น/อายุรถ
JOIN [Service_Data_SI].[dbo].[VIN_Master] v
  ON i.[VIN] = v.[VIN]
```

## ข้อควรระวัง performance
- ตารางนี้ **ใหญ่กว่า Service_Header หลายเท่า** (หลายรายการต่องาน) — query แบบ aggregation/GROUP BY มัก MCP timeout ง่ายกว่า ให้ใส่ WHERE `Billing Date` ช่วงแคบ (ระดับเดือน) เป็นค่าเริ่มต้น แล้วค่อยขยาย
- หลีกเลี่ยง `GROUP BY` + `HAVING COUNT(DISTINCT ...)` ทั้งตารางช่วงกว้าง — หนักมากและมักไม่คืนผล ถ้าจำเป็นให้แคบช่วงวันที่ลงอีก
- `Symptom` เป็น NVARCHAR(MAX) — หลีกเลี่ยง ORDER BY/GROUP BY บน field นี้
- ถ้า timeout ให้ restart MCP server แล้วลองใหม่ด้วยช่วงวันที่ที่แคบลง
