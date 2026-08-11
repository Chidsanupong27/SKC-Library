ตาราง **แผน** ฝั่งบริการ เก็บ **1 แถว = 1 milestone การเช็คตามระยะของรถ 1 คัน** (เช่น รถแทรกเตอร์ 1 คันมีแถว F1, F2, F3, K1, K2… คนละแถว) ใช้ตอบว่ารถคันไหน **ครบกำหนด / เลยกำหนด / ใกล้ถึงกำหนด / ทำไปแล้ว** ของการเช็คแต่ละครั้ง เป็นด้าน "ควรจะเข้า" ที่คู่กับ Service_Header ซึ่งเป็นด้าน "เข้าจริง"

- **Full name:** `[Service Data].[dbo].[Service_Plan]`
- **Database (MCP `database` arg):** `Service Data`
- **Grain:** 1 row per (`VIN` × `Service Type`) = 1 นัดเช็ค (~1.96 ล้านแถว ณ ก.ค. 2026)
- **Join keys:** `VIN` → VIN_Master / Service_Header · `DBM Order Number` → Service_Header (เฉพาะแถวที่ถูก fulfill แล้ว)
- **ตารางพี่น้อง:** `Service_Plan_Transfer` = แผนที่ถูกโอนย้าย (คู่กับ `Plan Status='Tran'`)

> หมายเหตุสิทธิ์: database `Service Data` ต้องใช้ SQL login ที่มีสิทธิ์ db_datareader
> (Azure AD account หลักอาจไม่มีสิทธิ์อ่าน) ถ้า query แล้ว permission error ให้สลับ login

## แนวคิดหลัก: Plan (ตารางนี้) vs Actual (Service_Header)

- **Service_Plan** = "รถคันนี้ *ควร* เข้าเช็คครั้งไหนบ้าง เมื่อไหร่" (milestone ที่ระบบวางไว้ตั้งแต่ขายรถ)
- **Service_Header** = "รถคันนี้ *เข้าจริง* งานอะไรบ้าง" (1 แถว = 1 งานปิดแล้ว)
- เมื่อแผน 1 นัดถูกทำจริง → แถวนั้นจะมี `DBM Order Number` ชี้กลับไปงานใน Service_Header, `Closed='X'`, `Plan Status='Y'`
- `Service Type` ในตารางนี้ ≈ `Warranty Category` ใน Service_Header ตอน `Order Type='ZIO1'` (ใช้รหัสชุดเดียวกัน F1/K2/E5…) → เชื่อมสองตารางเข้าใจ milestone เดียวกันได้

## Schema (live + meaning)

| Column | Type | คำอธิบาย / วิธีใช้ |
|---|---|---|
| `VIN` | VARCHAR(30) | ✅ **Key รถ** ใช้ join VIN_Master / Service_Header |
| `Service Type` | VARCHAR(2) | ✅ **รหัส milestone การเช็ค** (F/K/E/Q/L/P/B/C + เลขครั้ง) — ดูตาราง mapping ด้านล่าง |
| `Service Type Description` | VARCHAR(50) | ⛔ **ว่างเปล่าทุกแถว** — อย่าใช้ ให้ map รหัสเอง |
| `Plan Status` | VARCHAR(6) | ✅ สถานะแผน: `Y`/`N`/`Cancel`/`WIP`/`Tran` — ดูตารางค่าจริง |
| `Closed` | VARCHAR(1) | ✅ `X` = เช็คครั้งนี้ทำเสร็จแล้ว · `''` = ยังเปิดอยู่ |
| `Plan Date` | DATE | ✅ **วันนัดตามแผน** (เป็นอนาคตได้) — reference date หลักสำหรับ overdue/upcoming |
| `Sales Date` | DATE | ⚠️ วันขายรถ — มี `1900-01-01` เป็น **null placeholder** ต้องกรองออกก่อนคำนวณอายุ |
| `Counter for Next Service` | INT | ✅ ระยะที่ต้องเข้าเช็คครั้งถัดไป (คู่กับ Unit เช่น 400 HR) — `0` = ไม่ระบุ |
| `Unit of Counter for Next Service` | VARCHAR(3) | หน่วยของ Counter เช่น `HR` (ชั่วโมง) · `''` = ไม่ระบุ |
| `Mileage` | INT | ⚠️ ระยะสะสม (ไม่ค่อยใช้) |
| `Mileage Unit` | VARCHAR(3) | หน่วย Mileage (ไม่ค่อยใช้) |
| `Billing Date` | DATE | วันวางบิลของงานจริงที่ทำตามแผนนี้ (มีเมื่อ fulfill แล้ว) |
| `DBM Order Number` | VARCHAR(10) | ✅ เลขงานจริงใน Service_Header (มีเมื่อแผนถูกทำ · `''` = ยังไม่ทำ) |
| `Order Status` | VARCHAR(4) | รหัสสถานะงานจริง (ไม่ค่อยใช้) |
| `Order Status Description` | VARCHAR(40) | ข้อความสถานะงานจริง เช่น "Closed (Claim created)" |
| `Product` | VARCHAR(30) | ✅ กลุ่มสินค้า เช่น `TRACTOR - L`, `MINI EXCAVATOR (KIS)`, `DRONE` |
| `Vehicle Type Text` | VARCHAR(30) | ประเภทสินค้าแบบข้อความ เช่น `Tractor`, `Excavator` |
| `LV Main Type` | VARCHAR(20) | รุ่นรถ (ไม่ค่อยใช้ — เอาแม่นๆ จาก VIN_Master) |
| `Customer` | VARCHAR(10) | ⚠️ รหัสลูกค้า SAP (1 คนมีได้หลาย ID — อย่าใช้นับคน ใช้ KUBOTA ID จาก VIN_Master/Service_Header) |
| `Sales Organization` | VARCHAR(4) | ✅ รหัส Dealer (ใช้กฎ prefix `0/1/9` + skill `filter-th-dealer`) |
| `Sales Organization Name` | NVARCHAR(40) | ✅ ชื่อ Dealer |
| `Contract Plant` / `Contract Plant Name` | VARCHAR(4) / NVARCHAR(30) | สาขา/คลังตามสัญญา (ไม่ค่อยใช้) |
| `Approved Amount` | DECIMAL | ⚠️ วงเงิน incentive ที่อนุมัติให้ดีลเลอร์สำหรับงานนี้ |
| `Currency` | VARCHAR(3) | ⛔ หน่วยเงิน ไม่เอา |
| `Country` | VARCHAR(2) | ✅ กรอง `'TH'` เมื่อวิเคราะห์เฉพาะไทย |
| `Remark` | NVARCHAR(400) | หมายเหตุ free text (ไม่ค่อยใช้) |
| `Engine Code` / `Vehicle Type` / `Vehicle GUID` / `Product GUID` | — | ⛔ รหัสภายใน ไม่เอา |
| `Request Plant` / `Request Plant Name` / `Request Sales Organization` / `Request Sales Organization Name` / `Request Status` | — | ⛔ ฟิลด์ชุดคำขอโอน (ไม่ค่อยใช้ — เกี่ยวกับ Transfer) |
| `Valid From` / `Valid To` | DATETIME | ⛔ ช่วง validity ภายใน ไม่เอา |
| `Date of Last Change` | DATE | วันแก้ไข record ล่าสุด (ไม่ค่อยใช้) |

## ค่าจริงของ field สำคัญ

### Plan Status × Closed — สถานะของแผนแต่ละนัด

| Plan Status | Closed | ความหมาย | Volume (ก.ค. 2026) |
|---|---|---|---|
| `Y` | `X` | ✅ **ทำแล้ว** — เข้าเช็คตามแผนสำเร็จ (มี DBM Order) | 1,547,613 |
| `N` | `''` | **ยังไม่ทำ** — ถ้า Plan Date เลยแล้ว = overdue / ยังไม่ถึง = pipeline | 292,465 |
| `N` | `X` | ⚠️ ปิดแต่ยังไม่มาร์ค Y (เคสก้ำกึ่ง ~79k) — พิจารณาเป็น "ทำแล้ว" ถ้าดูจาก Closed | 79,340 |
| `Cancel` | `''` | ❌ แผนถูกยกเลิก — **ตัดออกจากฐานการนับเสมอ** | 35,287 |
| `WIP` | mixed | กำลังทำอยู่ | ~3,426 |
| `Tran` | `''` | โอนแผนไปที่อื่น (ดู `Service_Plan_Transfer`) | ~1,379 |
| `Expired` | — | ⏳ **แผนหมดอายุ** (เลย window ที่ทำได้ จะไม่ถูกทำแล้ว) — เป็นสถานะที่ระบบนิยามไว้ **แต่ยังไม่ปรากฏใน data** ณ ก.ค. 2026 · เมื่อโผล่มาให้ handle เผื่อไว้ | 0 (ยังไม่มี) |

> **นับ completion rate ยังไง:** ตัวหาร = แผนที่ยัง active (ตัด `Cancel`, `Tran`) · ตัวตั้ง = ทำแล้ว (`Closed='X'` หรือ `Plan Status='Y'`)

### Service Type — รหัส milestone map ตาม product จริง

Description ในตารางว่างเปล่า จึงต้อง map เอง (mapping นี้ live-validated จาก distribution จริง):

| กลุ่ม | รหัส | สินค้าหลัก | ความหมาย (ชื่อโปรแกรมดูที่ skill `service-division`) |
|---|---|---|---|
| **F** | F1–F3 | Tractor / Combine / Rice Transplanter | เช็คฟรีตามระยะ ครั้งที่ 1–3 (ชุดพื้นฐาน "1-5-12") |
| **K** | K1–K2 | Tractor / Combine / Rice Transplanter | เช็คฟรีตามระยะ ครั้งที่ 4–5 ("คุ้มอุ่นใจ") |
| **E** | E1–E9 | **Mini Excavator / Wheel Loader** | เช็คตามระยะรถขุด ครั้งที่ 1–9 |
| **B** | B1–B4 | **Drone** | โปรแกรม "บินอุ่นใจ" — data เก่ามี B1–B4 (4 ครั้ง) แต่ **โปรแกรมปัจจุบันเหลือ 1 ครั้ง** (โดรนใหม่มักมีแค่ B1) |
| **Q** | Q1–Q6 | Tractor (B/L/M/MU) | โปรแกรมเช็คเสริม 6 ครั้ง |
| **L** | L1–L6 | Tractor - L / M | โปรแกรมเช็คเสริม 6 ครั้ง |
| **P** | P1–P7 | KIS (Tractor-L/M/MU KIS, Combine) | โปรแกรมเช็คสาย KIS/telematic |
| **C** | C1–C2 | Mini Riding Mower | เช็คตามระยะ 2 ครั้ง |

> รหัสชุดเดียวกันนี้ปรากฏเป็น `Warranty Category` ใน Service_Header ตอน `Order Type='ZIO1'` — ใช้เชื่อม "แผน" กับ "งานจริง" ในระดับ milestone ได้

## สถานะที่คำนวณเอง (derived states) — หัวใจการใช้งาน

จากแผนที่ยัง active (`Plan Status NOT IN ('Cancel','Tran','Expired')`):

| สถานะ | เงื่อนไข |
|---|---|
| **ทำแล้ว (Completed)** | `Closed='X'` (หรือ `Plan Status='Y'`) |
| **เลยกำหนด (Overdue)** | `Plan Status='N' AND Closed='' AND Plan Date < CAST(GETDATE() AS date)` |
| **ใกล้ถึง/รอ (Upcoming pipeline)** | `Plan Status='N' AND Closed='' AND Plan Date >= CAST(GETDATE() AS date)` |
| **กำลังทำ (WIP)** | `Plan Status='WIP'` |

**H1/H2 ของปี:** แบ่งจาก `Plan Date` — H1 = ม.ค.–มิ.ย. (`MONTH([Plan Date]) BETWEEN 1 AND 6`), H2 = ก.ค.–ธ.ค.

## Business rules / กฎสำคัญ

1. **Grain = (VIN × Service Type):** รถ 1 คันมีหลายแถว (หลาย milestone) — อย่านับแถว = นับคัน · นับคันใช้ `COUNT(DISTINCT VIN)`
2. **ตัด Cancel/Tran ออกจากฐานเสมอ:** เวลาคิด completion/overdue rate ให้ `WHERE [Plan Status] NOT IN ('Cancel','Tran','Expired')` ไม่งั้นตัวหารเพี้ยน · **`Expired`** = แผนหมดอายุ (ยังไม่มีใน data ปัจจุบัน) — ถ้าโผล่มา ให้นับเป็น "พลาดไปแล้ว/ไม่ใช่ pipeline"; จะรวมในตัวหารของ completion rate หรือไม่ ขึ้นกับคำถาม (ถ้าถามว่า "ที่ครบกำหนดทำไปกี่ %" ควรรวม, ถ้าถาม pipeline ที่ยัง active ให้ตัดออก)
3. **Overdue = ยังไม่ทำ + เลยวันนัด:** `Plan Status='N' AND Closed='' AND Plan Date < today` (ยืนยันจาก data จริง ~23k คัน)
4. **`Service Type Description` ว่างทุกแถว** — อย่าดึงมาโชว์ ให้ map รหัสจากตารางด้านบน
5. **`Sales Date` มี `1900-01-01`** เป็น null placeholder — กรอง `Sales Date > '1901-01-01'` ก่อนคำนวณอายุรถ (หรือใช้ First Sale Date จาก VIN_Master แทน)
6. **นับลูกค้าอย่าใช้ `Customer`** (1 คนมีได้หลาย ID) — ถ้าต้องนับคน join ไป VIN_Master/Service_Header เอา `KUBOTA ID`
7. **กรองไทย:** วิเคราะห์รายดีลเลอร์ให้ใช้ร่วมกับ skill `filter-th-dealer` (`Country='TH'` + prefix `0/1/9` ของ Sales Organization)
8. **`N` + `Closed='X'`:** เคสก้ำกึ่ง ~79k — ถ้ายึด "ทำจริง" ให้ดูจาก `Closed='X'` เป็นหลัก มากกว่า Plan Status

## ตัวอย่าง query

รถที่ **เลยกำหนดเช็ค (overdue)** แยกตามดีลเลอร์ (H1 2026):
```sql
SELECT [Sales Organization], [Sales Organization Name],
       COUNT(*) AS overdue_checks,
       COUNT(DISTINCT [VIN]) AS overdue_machines
FROM [Service Data].[dbo].[Service_Plan]
WHERE [Plan Status] = 'N' AND [Closed] = ''
  AND [Plan Date] < CAST(GETDATE() AS date)
  AND MONTH([Plan Date]) BETWEEN 1 AND 6 AND YEAR([Plan Date]) = 2026
  AND [Country] = 'TH'
GROUP BY [Sales Organization], [Sales Organization Name]
ORDER BY overdue_checks DESC;
```

**Pipeline** — นัดที่ยังไม่ถึงกำหนดใน 90 วันข้างหน้า (โอกาสงานบริการ):
```sql
SELECT [Product], [Service Type], COUNT(*) AS upcoming
FROM [Service Data].[dbo].[Service_Plan]
WHERE [Plan Status] = 'N' AND [Closed] = ''
  AND [Plan Date] BETWEEN CAST(GETDATE() AS date) AND DATEADD(day, 90, CAST(GETDATE() AS date))
GROUP BY [Product], [Service Type]
ORDER BY upcoming DESC;
```

**Completion rate** ของแผนรถขุด (E1–E9) ปี 2025:
```sql
SELECT [Service Type],
       COUNT(*) AS active_plans,
       SUM(CASE WHEN [Closed] = 'X' THEN 1 ELSE 0 END) AS completed,
       CAST(100.0 * SUM(CASE WHEN [Closed]='X' THEN 1 ELSE 0 END) / COUNT(*) AS decimal(5,1)) AS pct_done
FROM [Service Data].[dbo].[Service_Plan]
WHERE LEFT([Service Type],1) = 'E'
  AND [Plan Status] NOT IN ('Cancel','Tran')
  AND YEAR([Plan Date]) = 2025
GROUP BY [Service Type]
ORDER BY [Service Type];
```

## JOIN หลัก

```sql
-- งานจริงที่ทำตามแผนนี้ (เฉพาะแถวที่ fulfill แล้ว)
JOIN [Service Data].[dbo].[Service_Header] h
  ON p.[DBM Order Number] = h.[DBM Order Number]

-- ข้อมูลรถ/เจ้าของ/รุ่น/อายุ/KUBOTA ID
JOIN [Service_Data_SI].[dbo].[VIN_Master] v
  ON p.[VIN] = v.[VIN]
```

## ข้อควรระวัง performance

- ตารางนี้ ~1.96 ล้านแถว — `COUNT(*)`/aggregation แบบ full-scan **มัก timeout** ที่ MCP (60s)
- นับแถวรวมเร็วๆ ใช้ metadata แทน full scan:
  ```sql
  SELECT SUM(p.rows) FROM sys.partitions p
  JOIN sys.tables t ON p.object_id=t.object_id
  WHERE t.name='Service_Plan' AND p.index_id IN (0,1);
  ```
- เวลา GROUP BY ให้ใส่ `WHERE` จำกัดช่วง `Plan Date` หรือ Sales Organization ให้แคบ · ทำ distribution ทีละคอลัมน์ อย่ารวมหลาย scan ใน query เดียว
