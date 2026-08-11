// ============================================================================
// modules.js — the ONE file you touch to add a new skill/module to the site.
//
// How to add a new module later:
//   1. Drop a .md file into  src/content/<category-slug>/<module-slug>.md
//   2. Import it below (Vite turns "?raw" imports into plain strings).
//   3. Add one entry to MODULES with slug/title/description/category/icon.
//   4. Add the category to CATEGORIES if it's a new one.
// That's it — the sidebar, home page, search, and routing all read from
// this file automatically.
// ============================================================================

import serviceDivision from "../content/business/service-division.md?raw";
import vinMaster from "../content/data-dictionary/vin-master.md?raw";
import servicePlan from "../content/data-dictionary/service-plan.md?raw";
import serviceHeader from "../content/data-dictionary/service-header.md?raw";
import serviceItem from "../content/data-dictionary/service-item.md?raw";
import filterThDealer from "../content/rules/filter-th-dealer.md?raw";
import brandGuidelines from "../content/design/kubota-brand-design-guidelines.md?raw";

// Ordered list of categories (controls sidebar group order).
export const CATEGORIES = [
  {
    slug: "business",
    title: "ภาพรวมธุรกิจ",
    subtitle: "Business context",
  },
  {
    slug: "data-dictionary",
    title: "พจนานุกรมข้อมูล",
    subtitle: "Data dictionary — tables & fields",
  },
  {
    slug: "rules",
    title: "กฎการใช้ข้อมูล",
    subtitle: "Data rules",
  },
  {
    slug: "design",
    title: "ดีไซน์ & แบรนด์",
    subtitle: "Design system",
  },
];

// Every module/skill on the site.
export const MODULES = [
  {
    slug: "service-division",
    category: "business",
    title: "Service Division",
    titleTh: "ภาพรวมธุรกิจบริการหลังการขาย",
    description:
      "แผนที่บริบทธุรกิจบริการ — สินค้า 5 กลุ่ม, วงจรบริการ, แพ็กเกจตรวจเช็ค, Service Care",
    icon: "Compass",
    content: serviceDivision,
  },
  {
    slug: "vin-master",
    category: "data-dictionary",
    title: "VIN_Master",
    titleTh: "ข้อมูลรถ / เจ้าของ",
    description: "Dimension table หลัก — 1 แถวต่อ 1 คัน (VIN), การขาย, เจ้าของ, รุ่น",
    icon: "Car",
    database: "Service_Data_SI",
    grain: "1 row / VIN",
    content: vinMaster,
  },
  {
    slug: "service-plan",
    category: "data-dictionary",
    title: "Service_Plan",
    titleTh: "แผนตรวจเช็คตามระยะ",
    description: "1 แถว = 1 milestone การเช็ค — ครบกำหนด / เลยกำหนด / ใกล้ถึงกำหนด",
    icon: "CalendarClock",
    database: "Service Data",
    grain: "1 row / VIN × Service Type",
    content: servicePlan,
  },
  {
    slug: "service-header",
    category: "data-dictionary",
    title: "Service_Header",
    titleTh: "ประวัติการเข้ารับบริการ",
    description: "Fact table หลัก — 1 แถว = 1 งานบริการที่ปิดแล้ว, ค่าใช้จ่าย, ประเภทงาน",
    icon: "FileText",
    database: "Service Data",
    grain: "1 row / DBM Order Number",
    content: serviceHeader,
  },
  {
    slug: "service-item",
    category: "data-dictionary",
    title: "Service_Item",
    titleTh: "รายการย่อยของงานบริการ",
    description: "ตารางลูกของ Service_Header — รายการอะไหล่/ค่าแรง/ค่าบริการรายบรรทัด",
    icon: "ListTree",
    database: "Service Data",
    grain: "1 row / line item",
    content: serviceItem,
  },
  {
    slug: "filter-th-dealer",
    category: "rules",
    title: "Filter TH Dealer",
    titleTh: "กรองเฉพาะ Dealer ในประเทศไทย",
    description: "กฎการตัดดีลเลอร์ต่างประเทศออกจากทุกการวิเคราะห์",
    icon: "Filter",
    content: filterThDealer,
  },
  {
    slug: "kubota-brand-design-guidelines",
    category: "design",
    title: "Brand Design Guidelines",
    titleTh: "สีและดีไซน์แบรนด์คูโบต้า",
    description: "สี ธีม และกฎการออกแบบให้ตรงแบรนด์ Kubota / Siam Kubota",
    icon: "Palette",
    content: brandGuidelines,
  },
];

export function getModule(slug) {
  return MODULES.find((m) => m.slug === slug);
}

export function getCategory(slug) {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function modulesByCategory(categorySlug) {
  return MODULES.filter((m) => m.category === categorySlug);
}
