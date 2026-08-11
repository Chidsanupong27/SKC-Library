import { useMemo } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ChevronRight, Database, Rows3 } from "lucide-react";
import { getModule, getCategory } from "../config/modules";
import { extractHeadings } from "../lib/toc";
import { Icon } from "../lib/icons.jsx";
import AppShell from "../components/Layout/AppShell";
import MarkdownRenderer from "../components/Markdown/MarkdownRenderer";
import OnThisPage from "../components/Layout/OnThisPage";
import Badge from "../components/ui/Badge";

const LEGEND = [
  { mark: "✅", label: "ใช้บ่อย / แนะนำ" },
  { mark: "⚠️", label: "ใช้ได้ แต่ต้องระวัง" },
  { mark: "⛔", label: "อย่าใช้ / ไม่เอา" },
];

export default function ModulePage() {
  const { slug } = useParams();
  const mod = getModule(slug);
  const headings = useMemo(() => (mod ? extractHeadings(mod.content) : []), [mod]);

  if (!mod) return <Navigate to="/" replace />;

  const category = getCategory(mod.category);
  const hasFieldLegend = mod.category === "data-dictionary" || mod.category === "business";

  const breadcrumb = (
    <div className="flex items-center gap-1.5 truncate">
      <Link to="/" className="hover:text-ink">
        Skill Library
      </Link>
      <ChevronRight size={13} className="shrink-0" />
      <span className="truncate text-ink/70">{category?.title}</span>
      <ChevronRight size={13} className="shrink-0" />
      <span className="truncate font-medium text-ink">{mod.title}</span>
    </div>
  );

  return (
    <AppShell breadcrumb={breadcrumb}>
      <div className="mx-auto flex max-w-6xl gap-10 px-4 py-10 lg:px-8">
        <article className="min-w-0 flex-1">
          <header className="mb-8 border-b border-line pb-8">
            <div className="mb-3 flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
                <Icon name={mod.icon} size={18} />
              </span>
              <Badge variant="neutral">{category?.title}</Badge>
            </div>

            <h1 className="font-mono text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
              {mod.title}
            </h1>
            <p className="mt-1.5 text-[15px] text-muted">{mod.titleTh}</p>

            {(mod.database || mod.grain) && (
              <div className="mt-5 flex flex-wrap gap-2">
                {mod.database && (
                  <Badge variant="teal">
                    <Database size={12} /> {mod.database}
                  </Badge>
                )}
                {mod.grain && (
                  <Badge variant="amber">
                    <Rows3 size={12} /> {mod.grain}
                  </Badge>
                )}
              </div>
            )}

            {hasFieldLegend && (
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1.5 rounded-lg border border-line bg-surface px-4 py-2.5">
                {LEGEND.map((l) => (
                  <span key={l.mark} className="flex items-center gap-1.5 text-[12.5px] text-muted">
                    <span>{l.mark}</span>
                    {l.label}
                  </span>
                ))}
              </div>
            )}
          </header>

          <MarkdownRenderer content={mod.content} />
        </article>

        <OnThisPage headings={headings} />
      </div>
    </AppShell>
  );
}
