import { Menu, Search } from "lucide-react";

export default function Topbar({ onMenuClick, onSearchClick, breadcrumb }) {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-line bg-surface/90 px-4 backdrop-blur lg:px-8">
      <button
        onClick={onMenuClick}
        className="rounded-md p-1.5 text-muted hover:bg-canvas lg:hidden"
        aria-label="Open menu"
      >
        <Menu size={19} />
      </button>

      <div className="min-w-0 flex-1 text-[13px] text-muted">{breadcrumb}</div>

      <button
        onClick={onSearchClick}
        className="flex items-center gap-2 rounded-md border border-line bg-canvas px-2.5 py-1.5 text-[12.5px] text-muted transition hover:border-teal-200 hover:text-ink"
      >
        <Search size={14} />
        <span className="hidden sm:inline">ค้นหา</span>
        <kbd className="hidden rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted sm:inline">
          ⌘K
        </kbd>
      </button>
    </header>
  );
}
