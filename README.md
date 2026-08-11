# SKC Skill Library

เว็บสำหรับเก็บ "skill" / data dictionary / business context ของทีมข้อมูล Siam
Kubota ไว้ที่เดียว อ่านง่าย ค้นหาได้ ดูแลต่อเองได้ในระยะยาว

Stack: **React (Vite) + Tailwind CSS + React Router** · เนื้อหาเป็นไฟล์ Markdown
ล้วน ๆ ไม่มี backend / database — deploy เป็น static site ผ่าน **Netlify**

---

## เริ่มต้นใช้งาน (local dev)

```bash
npm install
npm run dev        # http://localhost:5173
```

```bash
npm run build       # build production ไปที่ dist/
npm run preview     # ลองรัน production build บนเครื่อง
```

---

## โครงสร้างโปรเจกต์

```
src/
  content/                     ← เนื้อหาจริงของแต่ละ skill (ไฟล์ .md ล้วน ๆ)
    business/
      service-division.md
    data-dictionary/
      vin-master.md
      service-plan.md
      service-header.md
      service-item.md
    rules/
      filter-th-dealer.md
    design/
      kubota-brand-design-guidelines.md

  config/
    modules.js                 ← "สารบัญ" กลาง: ลงทะเบียนทุก skill ที่จะโชว์บนเว็บ

  components/
    Layout/                    ← Sidebar, Topbar, SearchPalette, OnThisPage, AppShell
    Markdown/                  ← ตัว render .md (ตาราง, code block พร้อมปุ่ม copy, callout)
    ui/                        ← ชิ้นส่วนเล็ก ๆ ที่ใช้ซ้ำ (Badge ฯลฯ)
    ModuleCard.jsx              ← การ์ดโมดูลบนหน้าแรก
    RelationshipDiagram.jsx     ← แผนภาพความสัมพันธ์ของตาราง (หน้าแรก)

  pages/
    Home.jsx                   ← หน้าแรก (รวม category + diagram)
    ModulePage.jsx              ← หน้ารายละเอียดของแต่ละ skill (route: /skill/:slug)
    NotFound.jsx

  lib/
    icons.jsx                  ← map ชื่อไอคอน (string) → lucide-react component
    toc.js                      ← ดึง heading จาก markdown มาทำ "ในหน้านี้" (TOC)

  index.css                    ← Tailwind + สไตล์ของเนื้อหา .md (.doc-content)

tailwind.config.js              ← สีและฟอนต์ทั้งหมดของเว็บ (ดูหัวข้อ "ธีมสี" ด้านล่าง)
netlify.toml                    ← ตั้งค่า deploy + SPA redirect ให้ Netlify
```

---

## วิธีเพิ่ม skill / module ใหม่ (ทำตามนี้ทุกครั้ง)

1. สร้างไฟล์ `.md` ใหม่ใน `src/content/<หมวด>/<ชื่อ-slug>.md`
   (ถ้าเป็นหมวดใหม่ ให้สร้างโฟลเดอร์ใหม่ได้เลย)
2. เปิด `src/config/modules.js`:
   - `import` ไฟล์ .md ที่สร้าง ด้วย suffix `?raw` เช่น
     ```js
     import myNewSkill from "../content/data-dictionary/my-new-skill.md?raw";
     ```
   - เพิ่ม object ใหม่ใน array `MODULES` (มี `slug`, `category`, `title`,
     `titleTh`, `description`, `icon`, `content` — ดู field อื่น ๆ อย่าง
     `database`/`grain` เป็น optional สำหรับ data dictionary)
   - ถ้าเป็นหมวดใหม่ ให้เพิ่มเข้า `CATEGORIES` ด้วย (ลำดับใน array = ลำดับที่โชว์ใน sidebar)
3. ถ้าอยากได้ไอคอนใหม่ที่ยังไม่มี ให้เปิด `src/lib/icons.jsx` แล้ว import
   ไอคอนจาก [lucide-react](https://lucide.dev/icons) เพิ่มใน object `ICONS`
4. เสร็จแล้ว — Sidebar, หน้าแรก, และ search (⌘K) จะอัปเดตให้เองอัตโนมัติ
   ไม่ต้องแก้ที่อื่น

> เนื้อหาเขียนเป็น Markdown ปกติ รองรับตาราง (GFM), code block (แสดงพร้อม
> ปุ่ม copy อัตโนมัติ), และ `> blockquote` จะถูกสไตล์เป็นกล่องคำเตือนสีส้ม
> โดยอัตโนมัติ — เหมาะกับข้อความแบบ "ข้อควรระวัง"

---

## ธีมสี (มาจาก Kubota brand guideline)

กำหนดไว้ที่ `tailwind.config.js` — แก้ทีเดียวมีผลทั้งเว็บ:

| Token | Hex | ใช้ทำอะไร |
|---|---|---|
| `teal-500` | `#00A8A9` | Kubota Blue — สีหลัก, ลิงก์, active state |
| `amber-500` | `#FF6600` | Kubota Orange — accent, callout เตือน |
| `canvas` | `#F6F7F5` | พื้นหลังเว็บ |
| `ink` | `#13211D` | สีตัวอักษรหลัก |
| `muted` | `#5C6B63` | ตัวอักษรรอง / คำอธิบาย |
| `line` | `#E3E7E2` | เส้นขอบ, ตัวคั่น |

ฟอนต์: **IBM Plex Sans Thai** (เนื้อหา/หัวข้อ — รองรับไทย+อังกฤษในตระกูลเดียวกัน)
และ **IBM Plex Mono** (โค้ด, ชื่อ field, ชื่อตาราง) โหลดจาก Google Fonts ใน
`src/index.css` — ถ้าจะ self-host ฟอนต์แทน ให้แก้ที่ `@import` บรรทัดแรกของไฟล์นั้น

---

## Deploy ขึ้น Netlify

1. Push โปรเจกต์นี้ขึ้น Git repo (GitHub/GitLab/Bitbucket)
2. ที่ Netlify: **Add new site → Import an existing project** แล้วเลือก repo
3. Netlify จะอ่านค่า build จาก `netlify.toml` ให้เองอัตโนมัติ:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Deploy ได้เลย — ไม่ต้องตั้งค่า environment variable ใด ๆ เพิ่ม เพราะเว็บนี้
   ไม่มี backend/API call ภายนอก

หลังจากนั้นทุกครั้งที่ push โค้ดใหม่ขึ้น branch ที่ผูกไว้ Netlify จะ build/deploy ให้อัตโนมัติ

---

## ทำไมเลือกโครงสร้างนี้

- **เนื้อหาแยกจากโค้ด UI เด็ดขาด** (`src/content/*.md`) — แก้ไข/เพิ่ม skill
  ได้โดยแทบไม่ต้องแตะ React เลย เหมาะกับการดูแลระยะยาวคนเดียว
- **`modules.js` เป็นจุดเดียว** ที่ควบคุมว่าอะไรโชว์ที่ไหน — ไม่ต้องไล่แก้
  sidebar/search/home ทีละที่
- **ไม่มี backend** — เป็น static site ล้วน ๆ เหมาะกับ Netlify free tier, deploy
  เร็ว ไม่มีต้นทุน hosting
