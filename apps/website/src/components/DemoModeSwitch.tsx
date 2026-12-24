import { Link, useLocation } from "react-router-dom";

const segments = [
  { to: "/", label: "Site" },
  { to: "/demo", label: "Editor demo" },
] as const;

export function DemoModeSwitch() {
  const { pathname } = useLocation();

  return (
    <div
      role="tablist"
      aria-label="View mode"
      className="fixed right-4 bottom-4 z-50 rounded-xl border border-site-line bg-site-surface p-1 shadow-lg"
    >
      <div className="flex items-center gap-0.5">
        {segments.map((segment) => {
          const isSelected =
            segment.to === "/" ? pathname === "/" : pathname.startsWith(segment.to);
          const isDemoActive = isSelected && segment.to === "/demo";

          return (
            <Link
              key={segment.to}
              to={segment.to}
              role="tab"
              aria-selected={isSelected}
              className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                isSelected
                  ? `bg-site-accent text-site-accent-foreground${isDemoActive ? " ring-2 ring-site-accent/30" : ""}`
                  : "text-site-muted hover:text-site-ink"
              }`}
            >
              {segment.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
