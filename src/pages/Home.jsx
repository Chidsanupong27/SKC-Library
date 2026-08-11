import { CATEGORIES, MODULES, modulesByCategory } from "../config/modules";
import AppShell from "../components/Layout/AppShell";
import ModuleCard from "../components/ModuleCard";
import RelationshipDiagram from "../components/RelationshipDiagram";

export default function Home() {
  return (
    <AppShell breadcrumb="Skill Library">
      <div className="mx-auto max-w-6xl px-4 py-10 lg:px-8">
        <div className="mb-12 max-w-2xl">
          <p className="mb-2 font-mono text-[12px] font-medium uppercase tracking-widest text-teal-600">
            Siam Kubota · Internal reference
          </p>
          <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-ink sm:text-[32px]">
            คลัง Skill สำหรับข้อมูล &amp; AI
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            รวม context, business rules, และ schema ของข้อมูลฝั่งบริการ Siam Kubota
            ไว้ที่เดียว — ใช้เป็น reference ก่อน query จริง หรือให้ AI
            agent อ่านเพื่อเข้าใจข้อมูลก่อนตอบคำถาม มี {MODULES.length} skills ใน{" "}
            {CATEGORIES.length} หมวด
          </p>
        </div>

        <section className="mb-14">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="text-[13px] font-semibold uppercase tracking-wider text-muted">
              ความสัมพันธ์ของตารางข้อมูล
            </h2>
          </div>
          <RelationshipDiagram />
        </section>

        {CATEGORIES.map((cat) => {
          const items = modulesByCategory(cat.slug);
          if (items.length === 0) return null;
          return (
            <section key={cat.slug} className="mb-14">
              <div className="mb-4 flex items-baseline justify-between">
                <h2 className="text-[13px] font-semibold uppercase tracking-wider text-muted">
                  {cat.title}
                </h2>
                <span className="text-[12px] text-muted">{cat.subtitle}</span>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((m) => (
                  <ModuleCard key={m.slug} mod={m} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </AppShell>
  );
}
