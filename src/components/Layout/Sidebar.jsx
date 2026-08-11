import { NavLink } from "react-router-dom";
import { X } from "lucide-react";
import { CATEGORIES, modulesByCategory } from "../../config/modules";
import { Icon } from "../../lib/icons.jsx";

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {/* Mobile scrim */}
      {open && (
        <button
          aria-label="Close menu"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-ink/30 backdrop-blur-[1px] lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 shrink-0 transform border-r border-line bg-surface transition-transform duration-200 ease-out lg:static lg:z-0 lg:translate-x-0
        ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-2 px-5 py-5">
            <NavLink to="/" className="flex items-center gap-2.5" onClick={onClose}>
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-teal-500 font-mono text-sm font-bold text-white">
                SK
              </span>
              <span className="leading-tight">
                <span className="block text-[13px] font-semibold text-ink">
                  SKC Library
                </span>
                <span className="block text-[11px] text-muted">
                  Data &amp; AI reference
                </span>
              </span>
            </NavLink>
            <button
              onClick={onClose}
              className="rounded-md p-1.5 text-muted hover:bg-canvas lg:hidden"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          </div>

          <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-6">
            {CATEGORIES.map((cat) => {
              const items = modulesByCategory(cat.slug);
              if (items.length === 0) return null;
              return (
                <div key={cat.slug}>
                  <div className="px-2.5 pb-2 pt-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      {cat.title}
                    </p>
                  </div>
                  <ul className="space-y-0.5">
                    {items.map((m) => (
                      <li key={m.slug}>
                        <NavLink
                          to={`/skill/${m.slug}`}
                          onClick={onClose}
                          className={({ isActive }) =>
                            `flex items-start gap-2.5 rounded-md px-2.5 py-2 text-[13px] transition-colors ${
                              isActive
                                ? "bg-teal-50 text-teal-700"
                                : "text-ink/80 hover:bg-canvas hover:text-ink"
                            }`
                          }
                        >
                          {({ isActive }) => (
                            <>
                              <Icon
                                name={m.icon}
                                size={16}
                                className={`mt-0.5 shrink-0 ${
                                  isActive ? "text-teal-600" : "text-muted"
                                }`}
                              />
                              <span className="min-w-0">
                                <span className="block truncate font-medium">
                                  {m.title}
                                </span>
                                <span className="block truncate text-[11.5px] text-muted">
                                  {m.titleTh}
                                </span>
                              </span>
                            </>
                          )}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </nav>

          <div className="border-t border-line px-5 py-4">
            <p className="text-[11px] leading-relaxed text-muted">
              Internal reference · Service Business Intelligence 
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
