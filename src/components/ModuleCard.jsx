import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Icon } from "../lib/icons.jsx";

export default function ModuleCard({ mod }) {
  return (
    <Link
      to={`/skill/${mod.slug}`}
      className="group relative flex flex-col gap-3 rounded-xl border border-line bg-surface p-5 shadow-card transition hover:-translate-y-0.5 hover:border-teal-200 hover:shadow-md"
    >
      <div className="flex items-center justify-between">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-600 transition group-hover:bg-teal-500 group-hover:text-white">
          <Icon name={mod.icon} size={17} />
        </span>
        <ArrowUpRight
          size={16}
          className="text-line transition group-hover:text-teal-500"
        />
      </div>
      <div>
        <h3 className="font-mono text-[14.5px] font-semibold text-ink">{mod.title}</h3>
        <p className="text-[12.5px] text-muted">{mod.titleTh}</p>
      </div>
      <p className="text-[13px] leading-relaxed text-ink/70">{mod.description}</p>
    </Link>
  );
}
