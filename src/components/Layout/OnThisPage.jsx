import { useEffect, useState } from "react";

export default function OnThisPage({ headings }) {
  const [activeSlug, setActiveSlug] = useState(headings[0]?.slug);

  useEffect(() => {
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          setActiveSlug(visible[0].target.id);
        }
      },
      { rootMargin: "-96px 0px -70% 0px" }
    );

    headings.forEach((h) => {
      const el = document.getElementById(h.slug);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;

  return (
    <nav className="sticky top-20 hidden max-h-[calc(100vh-6rem)] w-56 shrink-0 overflow-y-auto pl-2 xl:block">
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-muted">
        ในหน้านี้
      </p>
      <ul className="space-y-0.5 border-l border-line">
        {headings.map((h) => (
          <li key={h.slug}>
            <a
              href={`#${h.slug}`}
              className={`block border-l-2 py-1 pl-3 text-[12.5px] leading-snug transition-colors ${
                h.depth === 3 ? "ml-3" : ""
              } ${
                activeSlug === h.slug
                  ? "border-teal-500 font-medium text-teal-700"
                  : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
