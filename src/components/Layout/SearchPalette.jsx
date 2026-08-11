import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X, CornerDownLeft } from "lucide-react";
import { MODULES, getCategory } from "../../config/modules";
import { Icon } from "../../lib/icons.jsx";

export default function SearchPalette({ open, onClose }) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      // focus after the modal mounts
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return MODULES;
    return MODULES.filter((m) => {
      const haystack = `${m.title} ${m.titleTh} ${m.description} ${m.content}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [query]);

  useEffect(() => setActiveIndex(0), [query]);

  function go(mod) {
    if (!mod) return;
    navigate(`/skill/${mod.slug}`);
    onClose();
  }

  function handleKeyDown(e) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results[activeIndex]);
    } else if (e.key === "Escape") {
      onClose();
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-ink/40 px-4 pt-[12vh] backdrop-blur-sm">
      <button
        aria-label="Close search"
        onClick={onClose}
        className="fixed inset-0 -z-10"
      />
      <div className="w-full max-w-xl overflow-hidden rounded-xl border border-line bg-surface shadow-2xl">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <Search size={18} className="shrink-0 text-muted" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="ค้นหา skill, ตาราง, field, กฎ..."
            className="w-full bg-transparent text-[14px] text-ink placeholder:text-muted focus:outline-none"
          />
          <button
            onClick={onClose}
            className="rounded-md p-1 text-muted hover:bg-canvas"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <ul className="max-h-[60vh] overflow-y-auto p-2">
          {results.length === 0 && (
            <li className="px-3 py-8 text-center text-sm text-muted">
              ไม่พบผลลัพธ์สำหรับ "{query}"
            </li>
          )}
          {results.map((m, i) => {
            const cat = getCategory(m.category);
            const active = i === activeIndex;
            return (
              <li key={m.slug}>
                <button
                  onClick={() => go(m)}
                  onMouseEnter={() => setActiveIndex(i)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                    active ? "bg-teal-50" : "hover:bg-canvas"
                  }`}
                >
                  <Icon
                    name={m.icon}
                    size={17}
                    className={active ? "text-teal-600" : "text-muted"}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-medium text-ink">
                      {m.title}
                      <span className="ml-2 text-[11px] font-normal text-muted">
                        {cat?.title}
                      </span>
                    </span>
                    <span className="block truncate text-[12px] text-muted">
                      {m.description}
                    </span>
                  </span>
                  {active && <CornerDownLeft size={14} className="shrink-0 text-teal-500" />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
