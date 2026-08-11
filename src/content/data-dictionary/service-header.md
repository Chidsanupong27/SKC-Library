ตารางหลัก (fact) ฝั่งบริการ เก็บ **1 แถว = 1 งานบริการที่ปิดแล้ว** ใช้ตอบเรื่องประวัติซ่อม/เข้าเช็ค ค่าใช้จ่ายงาน ประเภทงาน และเป็นตัวกลาง join ไปยังรายการย่อย (Service_Item) และข้อมูลรถ (VIN_Master)

- **Full name:** `[Service Data].[dbo].[Service_Header]`
- **Database (MCP `database` arg):** `Service Data`
- **Grain:** 1 row per `DBM Order Number` (~4.8 ล้านแถว ณ มิ.ย. 2026)
- **Primary key:** `DBM Order Number`
- **Join keys:** `DBM Order Number` → Service_Item · `VIN` → VIN_Master
- **ขอบเขตข้อมูล:** เก็บ **เฉพาะงานที่ปิดแล้ว** — ส่วนใหญ่ปิดสมบูรณ์ (`Z090`/`Z095`) แต่มีปิดบางส่วน (`Z080`, ~1.7%) ปนด้วย · งาน WIP อยู่ในตาราง `Service_Header_WIP`

> หมายเหตุสิทธิ์: ตาราง `Service Data` ต้องใช้ SQL login ที่มีสิทธิ์ db_datareader
> (Azure AD account หลักอาจไม่มีสิทธิ์อ่าน) ถ้า query แล้ว permission error ให้สลับ login

## Schema (live + meaning)

Type เป็นค่าจริงจาก live schema (มิ.ย. 2026) · ✅ = ใช้บ่อย/แนะนำ · ⛔ = ไม่เอา · ⚠️ = ใช้อย่างระวัง

| Column | Type | คำอธิบาย / วิธีใช้ |
|---|---|---|
| `DBM Order Number` | VARCHAR(10) | **Key หลัก** รหัสงาน ไม่ซ้ำ ใช้ join ไป Service_Item |
| `Order Type` | VARCHAR(4) | ✅ รหัสประเภทงาน (8 ค่า — ดูตาราง Order Type ด้านล่าง) |
| `Order Type Description` | NVARCHAR(35) | ชื่อประเภทงาน (pair กับ Order Type) |
| `Warranty Category` | NVARCHAR(20) | ✅ ความหมายต่างกันตาม Order Type — ดูส่วน "Order Type x Warranty Category" (⚠️ บางงานมีหลายค่าคั่น comma เช่น `W,WI`) |
| `ECC Number` | VARCHAR(10) | ⛔ ไม่เอา |
| `Sales Org Code` | VARCHAR(4) | ✅ รหัส Dealer |
| `Sales Org Name` | NVARCHAR(150) | ✅ ชื่อ Dealer |
| `Plant Code` | VARCHAR(4) | รหัสสาขาย่อยของ Dealer |
| `Plant Name` | NVARCHAR(150) | ชื่อสาขาย่อยของ Dealer |
| `Document Date` | DATE | วันที่เปิดงาน (ไม่ค่อยใช้) |
| `Created On Time` | TIME | ⛔ ไม่เอา |
| `Billing Date` | DATE | ✅ **วันปิดงาน** — ใช้เป็น reference date หลักในการวิเคราะห์ |
| `Billing Time` | TIME | ⛔ ไม่เอา |
| `Billing Created On` | DATE | ⛔ ไม่เอา |
| `KADS Mobile` | VARCHAR(11) | ⛔ ไม่เอา |
| `Service Status Code` | VARCHAR(4) | ⚠️ `Z090`/`Z095` = ปิดสมบูรณ์ (ส่วนใหญ่) แต่มี `Z080` = ปิด**บางส่วน** (~1.7%) ปนอยู่ด้วย — ถ้าต้องการเฉพาะปิดสมบูรณ์ต้องกรอง Z080 ออก |
| `Service Status` | NVARCHAR(50) | ข้อความสถานะ: "ปิดงานสมบูรณ์" (Z090/Z095) / "ปิดงานบางส่วน" (Z080) |
| `Order Reason Code` | VARCHAR(3) | เหตุผลการเปิดงาน (ไม่ค่อยใช้) |
| `Order Reason` | NVARCHAR(150) | ชื่อเหตุผลการเปิดงาน (ไม่ค่อยใช้) |
| `VIN` | VARCHAR(25) | ✅ หมายเลขรถ ใช้ join ไป `VIN_Master` (Service_Data_SI) |
| `Engine Code` | VARCHAR(50) | ⛔ ไม่เอา |
| `Vehicle Type Text` | NVARCHAR(150) | ประเภทสินค้า เช่น รถแทรกเตอร์, รถขุด |
| `LV Main Type` | VARCHAR(20) | รุ่นรถ เช่น L4708SP |
| `Vehicle Model` | VARCHAR(15) | รหัส part no. ของรุ่น |
| `Material description` | NVARCHAR(150) | ⛔ ไม่เอา |
| `Sale Date` | DATE | วันขายรถ (ของรถคันนี้) — ถ้าต้องการแม่นยำใช้จาก VIN_Master แทน |
| `Warranty End Date` | DATE | วันหมดประกันของรถ |
| `Usage Hours` | INT | ชั่วโมงรถ ณ วันเข้าบริการ |
| `Customer ID` | VARCHAR(10) | รหัสลูกค้า SAP (⚠️ 1 คนมีได้หลาย ID — อย่าใช้นับคน) |
| `Cust Fullname` | NVARCHAR(255) | ชื่อลูกค้า (PII — ระวังการเปิดเผย) |
| `KUBOTA ID` | VARCHAR(10) | ✅ **1 คน = 1 ID (Unique)** — ใช้ตัวนี้นับจำนวนลูกค้า |
| `Customer ID Card` | NVARCHAR(20) | ⛔ ไม่เอา (PDPA) |
| `Subdistrict` | NVARCHAR(150) | ตำบลของลูกค้า |
| `District` | NVARCHAR(150) | อำเภอของลูกค้า |
| `Province` | NVARCHAR(100) | จังหวัดของลูกค้า ✅ ใช้เป็นพื้นที่ลูกค้า |
| `Technician Name` | NVARCHAR(400) | ชื่อช่าง (⚠️ อาจมีหลายชื่อในช่องเดียว คั่นด้วย comma) |
| `Pick Up Truck No.` | NVARCHAR(50) | ทะเบียนรถกระบะที่ออกบริการ |
| `Symptom` | NVARCHAR(MAX) | อาการ/รายละเอียดงาน (free text) |
| `Labor Base` | DECIMAL | ✅ ค่าแรง ก่อนหักส่วนลด |
| `Parts Base` | DECIMAL | ✅ ค่าอะไหล่ ก่อนหักส่วนลด |
| `Transport Base` | DECIMAL | ✅ ค่ารถ/ค่าขนส่ง ก่อนหักส่วนลด |
| `Other Base` | DECIMAL | ✅ ค่าอื่นๆ ก่อนหักส่วนลด |
| `Labor Discount` | DECIMAL | ส่วนลดค่าแรง (ไม่ค่อยใช้) |
| `Parts Discount` | DECIMAL | ส่วนลดค่าอะไหล่ (ไม่ค่อยใช้) |
| `Transport Discount` | DECIMAL | ส่วนลดค่ารถ (ไม่ค่อยใช้) |
| `Other Discount` | DECIMAL | ส่วนลดอื่นๆ (ไม่ค่อยใช้) |
| `Labor Net` | DECIMAL | ค่าแรงสุทธิหลังหักส่วนลด (ไม่ค่อยใช้) |
| `Parts Net` | DECIMAL | ค่าอะไหล่สุทธิ (ไม่ค่อยใช้) |
| `Transport Net` | DECIMAL | ค่ารถสุทธิ (ไม่ค่อยใช้) |
| `Other Net` | DECIMAL | ค่าอื่นๆ สุทธิ (ไม่ค่อยใช้) |
| `Net Base` | DECIMAL | รวม Base ทุกหมวด (ไม่ค่อยใช้) |
| `Net Discount` | DECIMAL | รวมส่วนลดทุกหมวด (ไม่ค่อยใช้) |
| `Net Value` | DECIMAL | มูลค่าสุทธิรวมทั้งงาน (ไม่ค่อยใช้) |
| `Closure Date (T022)` | DATE | ⛔ ไม่เอา |
| `Mobile Result` | NVARCHAR(255) | ⛔ ไม่เอา |
| `Service Day Event` | VARCHAR(6) | ⛔ ไม่เอา |
| `Service Day Event Description` | NVARCHAR(50) | ⛔ ไม่เอา |
| `Service Day Place` | VARCHAR(6) | ⛔ ไม่เอา |
| `Service Day Place Description` | NVARCHAR(150) | ⛔ ไม่เอา |
| `Dealer Service Day Place` | VARCHAR(4) | ⛔ ไม่เอา |
| `Cust Interest` | NVARCHAR(255) | ⛔ สินค้าที่ลูกค้าสนใจ ไม่เอา |
| `Vehicle Interest` | NVARCHAR(50) | ⛔ ไม่เอา |
| `Vehicle Interest ID` | VARCHAR(10) | ⛔ ไม่เอา |
| `WelcomeHome Status` | NVARCHAR(50) | ลูกค้าที่หายไปปีก่อนแต่กลับมาเข้าบริการปีนี้ |
| `Model Line` | VARCHAR(20) | กลุ่มสินค้า เช่น TRACTOR-L, MINI EXCAVATOR, COMBINE HARVESTER (ไม่ค่อยใช้) |
| `Purchase Order No.` | VARCHAR(20) | เลข PO |
| `UpdateTime` | DATETIME2 | ⛔ เวลาที่อัพเดท ไม่เอา |
| `Place of Repair` | VARCHAR(16) | ⛔ ไม่เอา |
| `Currency` | VARCHAR(3) | ⛔ หน่วยเงิน ไม่เอา |
| `Total ECoupon` | DECIMAL | ⛔ ไม่เอา |
| `Total Cash Coupon` | DECIMAL | ⛔ ไม่เอา |
| `Planned start date` | DATE | วันนัดหมายเริ่มงาน |
| `Telephone` | NVARCHAR(20) | ⛔ ไม่เอา (PDPA) |
| `Booking Amount` | DECIMAL | ⛔ ไม่เอา |

## ค่าจริงของ field สำคัญ

### Order Type — 8 ประเภท

| Order Type | ชื่อ | ลักษณะ |
|---|---|---|
| `ZIO1` | ตรวจเช็คตามระยะ | งานหลักตามสัญญา warranty |
| `ZIO2` | เปลี่ยนถ่าย | เปลี่ยนถ่ายน้ำมัน/filter |
| `ZIS1` | ซ่อมก่อนขายรถ | Pre-delivery ก่อนส่งมอบรถใหม่ |
| `ZOH1` | ซ่อม Service Care | งานภายใต้แพ็กเกจ Service Care |
| `ZOO1` | อื่นๆ | งานเบ็ดเตล็ด |
| `ZRO1` | ปรับสภาพรถมือสอง | Recondition ก่อนขาย |
| `ZRO2` | ส่งคืน-ปรับสภาพรถมือสอง | คืนงาน ZRO1 |
| `ZSW1` | ซ่อมทั่วไป | ซ่อมทั่วไป รวมงานเคลม warranty |

### Warranty Category — มีบทบาท 2 แบบ ต่างกันตาม Order Type

**กรณี `ZIO1` → Warranty Category = ครั้งที่ตรวจ** (ทุก record ของ ZIO1 มีค่าเสมอ)

| กลุ่ม | ค่า | ความหมาย | Volume |
|---|---|---|---|
| F | F1, F2, F3 | Free service "1-5-12" = ครั้งที่ 1–3 (ปกติปีที่ 1 แต่เลยได้) | สูงสุด |
| K | K1, K2 | Free service "คุ้มอุ่นใจ" = ครั้งที่ 4–5 (ปกติปีที่ 2 แต่เลยได้) | สูง |
| E | E1–E9 | เฉพาะรถขุด — Free service "แคร์อุ่นใจ" = ครั้งที่ 1–9 | กลาง |
| B | B1–B4 | — | น้อย |
| P | P1–P7 | — | น้อย |

**กรณี `ZSW1` → Warranty Category = เคลมประกันหรือไม่**

| ค่า | ความหมาย | ลูกค้าจ่ายไหม |
|---|---|---|
| W | Warranty ทั่วไป | ไม่จ่าย |
| WI | Warranty Implement | ไม่จ่าย |
| WD | Warranty Drone | ไม่จ่าย |
| WX | Warranty KUBOTA MAX | ไม่จ่าย |
| NULL / 'None' / 'NaN' | ไม่อยู่ในประกัน | ลูกค้าจ่ายเอง |

→ `W` เป็น majority ของ ZSW1 (~82% ปี 2023+)

**Order Type อื่น (ZIO2, ZIS1, ZOH1, ZOO1, ZRO1/2):** Warranty Category แทบไม่มีความหมาย

## Business rules / กฎสำคัญ

1. **งานปิดเท่านั้น:** ตารางนี้มีเฉพาะงานปิด — `Z090`/`Z095` = ปิดสมบูรณ์, `Z080` = ปิดบางส่วน (~1.7%) ถ้าต้องการเฉพาะปิดสมบูรณ์ ให้ `WHERE [Service Status Code] IN ('Z090','Z095')` · งาน WIP ดู `Service_Header_WIP`
2. **นับลูกค้าด้วย `KUBOTA ID`** (1 คน = 1 ID) — **ห้ามใช้** `Customer ID` นับคน (1 คนมีได้หลาย ID)
3. **Reference date = `Billing Date`** (วันปิดงาน) ไม่ใช่ Document Date
4. **Null 3 แบบของ Warranty Category:** ว่างมาได้ 3 รูป — `NULL`, `'None'`, `'NaN'` ต้อง handle ครบทั้งสาม
5. **Warranty Category หลายค่า:** บางงานเก็บหลายค่าคั่น comma (เช่น `W,WI`, `WI,W`) — ถ้า filter `= 'W'` ตรงๆ จะตกงานพวกนี้ ควรใช้ `LIKE '%W%'` หรือ split comma ก่อน
6. **ค่าใช้จ่ายใช้ชุด `*Base`** (ก่อนหักส่วนลด) เป็นหลัก — ชุด Discount/Net ไม่ค่อยใช้
7. **`Technician Name`** อาจมีหลายชื่อในช่องเดียว คั่น comma — ถ้าจะนับช่างต้อง split ก่อน
8. **PII:** `Cust Fullname`, `Telephone`, `Customer ID Card` เป็นข้อมูลส่วนบุคคล — ไม่ดึงรายคนเว้นแต่มีเหตุผลทางธุรกิจชัดเจน
9. **กรองไทย:** ถ้าวิเคราะห์เฉพาะลูกค้าในไทย ใช้ร่วมกับ skill `filter-th-dealer`

## ตัวอย่าง query

งานเคลม warranty (ดีลเลอร์ไม่เก็บเงินลูกค้า):
```sql
SELECT *
FROM [Service Data].[dbo].[Service_Header]
WHERE [Order Type] = 'ZSW1'
  AND [Warranty Category] NOT IN ('None','NaN','')
  AND [Warranty Category] IS NOT NULL;
```

งานซ่อมลูกค้าจ่ายเอง (พออายุ 2 ปีขึ้นไปมักเปิดเป็น Service Care):
```sql
SELECT *
FROM [Service Data].[dbo].[Service_Header]
WHERE [Order Type] = 'ZSW1'
  AND ([Warranty Category] IS NULL OR [Warranty Category] IN ('None','NaN',''));
```

งานตรวจเช็คฟรีครั้งแรก:
```sql
SELECT * FROM [Service Data].[dbo].[Service_Header]
WHERE [Order Type] = 'ZIO1' AND [Warranty Category] = 'F1';
```

รายได้บริการราย dealer ปี 2025 (ใช้ Billing Date + Base):
```sql
SELECT [Sales Org Code], [Sales Org Name],
       COUNT(*) AS jobs,
       SUM([Labor Base]+[Parts Base]+[Transport Base]+[Other Base]) AS revenue_base
FROM [Service Data].[dbo].[Service_Header]
WHERE [Billing Date] >= '2025-01-01' AND [Billing Date] < '2026-01-01'
GROUP BY [Sales Org Code], [Sales Org Name]
ORDER BY revenue_base DESC;
```

## JOIN หลัก

```sql
-- รายละเอียดอะไหล่/ค่าแรง (รายการย่อยต่องาน)
JOIN [Service Data].[dbo].[Service_Item] i
  ON h.[DBM Order Number] = i.[DBM Order Number]

-- ข้อมูลรถ/เจ้าของ/รุ่น/อายุรถ
JOIN [Service_Data_SI].[dbo].[VIN_Master] v
  ON h.[VIN] = v.[VIN]
```

## ข้อควรระวัง performance
- query GROUP BY แบบ aggregation บน ~4.8 ล้านแถวบางครั้งทำ MCP server timeout — ถ้า timeout ให้ restart server แล้วลองใหม่ / ใส่ WHERE `Billing Date` จำกัดช่วงให้แคบลง
- `Symptom` เป็น NVARCHAR(MAX) — หลีกเลี่ยง ORDER BY/GROUP BY บน field นี้
