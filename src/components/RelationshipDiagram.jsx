import { Link } from "react-router-dom";

const NODES = [
  {
    slug: "vin-master",
    title: "VIN_Master",
    subtitle: "รถ 1 คัน",
    tag: "dimension",
  },
  {
    slug: "service-plan",
    title: "Service_Plan",
    subtitle: "ควรเช็คเมื่อไหร่",
    tag: "plan",
  },
  {
    slug: "service-header",
    title: "Service_Header",
    subtitle: "งานที่ปิดแล้ว",
    tag: "fact",
  },
  {
    slug: "service-item",
    title: "Service_Item",
    subtitle: "รายการย่อย",
    tag: "detail",
  },
];

const JOINS = ["VIN", "DBM Order Number", "DBM Order Number"];

export default function RelationshipDiagram() {
  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-surface p-6">
      <div className="flex min-w-[720px] items-center">
        {NODES.map((node, i) => (
          <div key={node.slug} className="flex items-center">
            <Link
              to={`/skill/${node.slug}`}
              className="group flex w-40 flex-col gap-1 rounded-lg border border-line bg-canvas px-4 py-3 transition hover:border-teal-300 hover:bg-teal-50"
            >
              <span className="w-fit rounded-full bg-white px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-wide text-muted">
                {node.tag}
              </span>
              <span className="font-mono text-[13px] font-semibold text-ink group-hover:text-teal-700">
                {node.title}
              </span>
              <span className="text-[11.5px] text-muted">{node.subtitle}</span>
            </Link>

            {i < NODES.length - 1 && (
              <div className="flex w-16 flex-col items-center justify-center px-1.5">
                <span className="font-mono text-[9.5px] text-muted">{JOINS[i]}</span>
                <div className="h-px w-full bg-line" />
                <span className="text-line">▸</span>
              </div>
            )}
          </div>
        ))}
      </div>
      <p className="mt-4 text-[12px] text-muted">
        VIN_Master คือ dimension ของตัวรถ · Service_Plan บอกว่า "ควรเข้าเช็คเมื่อไหร่" ·
        Service_Header คืองานที่ "เข้าจริงและปิดแล้ว" · Service_Item คือรายการย่อยของแต่ละงาน
      </p>
    </div>
  );
}
