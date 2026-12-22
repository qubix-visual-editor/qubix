/** Gzip sizes from `packages/qubix` lib build (peers externalized). */
const BUNDLE_SIZES = {
  publicSite: {
    label: "Public site",
    entry: "@qubix-editor/editor/runtime",
    totalKb: 20,
  },
  adminApp: {
    label: "Admin app",
    entry: "@qubix-editor/editor/editor",
    totalKb: 408,
  },
} as const;

/**
 * Illustrative chunk strips — convey code-splitting, not a published chunk map.
 * Relative widths only; total still matches the measured gzip figure.
 */
const ADMIN_CHUNKS = [
  { id: "core", label: "core", flex: 5 },
  { id: "canvas", label: "canvas", flex: 4 },
  { id: "panels", label: "panels", flex: 3 },
  { id: "fields", label: "fields", flex: 3 },
  { id: "rest", label: "…", flex: 2 },
  { id: "css", label: "css", flex: 2, tone: "css" as const },
];

function PublicSizeBar() {
  return (
    <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-site-line">
      <div className="h-full w-[8%] rounded-full bg-site-accent transition-[width] duration-500" />
    </div>
  );
}

function AdminChunkStrip({ showLabels }: { showLabels: boolean }) {
  return (
    <div className="mt-2.5 space-y-1.5">
      <div className="flex h-1.5 gap-0.5" aria-hidden>
        {ADMIN_CHUNKS.map((chunk) => (
          <div
            key={chunk.id}
            className={`min-w-1 rounded-full ${
              chunk.tone === "css" ? "bg-site-ink/20" : "bg-site-ink/50"
            }`}
            style={{ flex: chunk.flex }}
            title={chunk.label}
          />
        ))}
      </div>
      {showLabels ? (
        <div className="flex gap-0.5 font-mono text-[9px] leading-none text-site-muted">
          {ADMIN_CHUNKS.map((chunk) => (
            <span
              key={chunk.id}
              className="min-w-0 truncate text-center"
              style={{ flex: chunk.flex }}
            >
              {chunk.label}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function BundleSizePreview({ layout = "compact" }: { layout?: "compact" | "hero" }) {
  const isHero = layout === "hero";

  return (
    <div className={isHero ? "space-y-3" : "mt-5 space-y-2.5"}>
      <div className="rounded-[12px] border border-site-line bg-site-surface-muted p-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-site-ink">{BUNDLE_SIZES.publicSite.label}</p>
            <p className="mt-1 truncate font-mono text-[11px] text-site-muted">
              {BUNDLE_SIZES.publicSite.entry}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p
              className={`font-semibold tabular-nums tracking-tight text-site-ink ${
                isHero ? "text-2xl" : "text-xl"
              }`}
            >
              {BUNDLE_SIZES.publicSite.totalKb}
              <span className="ml-0.5 text-xs font-medium text-site-muted">kB</span>
            </p>
            <p className="mt-0.5 text-[12px] text-site-muted">gzip · runtime</p>
          </div>
        </div>
        <PublicSizeBar />
      </div>

      <div className="rounded-[12px] border border-site-line bg-site-surface p-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-site-ink">{BUNDLE_SIZES.adminApp.label}</p>
            <p className="mt-1 truncate font-mono text-[11px] text-site-muted">
              {BUNDLE_SIZES.adminApp.entry}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p
              className={`font-semibold tabular-nums tracking-tight text-site-muted ${
                isHero ? "text-lg" : "text-base"
              }`}
            >
              {BUNDLE_SIZES.adminApp.totalKb}
              <span className="ml-0.5 text-xs font-medium">kB</span>
            </p>
            <p className="mt-0.5 text-[12px] text-site-muted">gzip · lazy chunks</p>
          </div>
        </div>
        <AdminChunkStrip showLabels={isHero} />
        <p className="mt-2 text-[12px] text-site-muted">Loaded as you use each feature</p>
      </div>
    </div>
  );
}
