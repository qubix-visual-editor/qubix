import { Copy } from "lucide-react";
import { useCallback, useRef, useState, type ReactNode } from "react";

type CodeBlockSize = "default" | "compact" | "showcase";

type CodeBlockProps = {
  children: ReactNode;
  filename?: string;
  size?: CodeBlockSize;
  copyText?: string;
};

const sizeStyles: Record<CodeBlockSize, { header: string; pre: string; title: string }> = {
  compact: {
    header: "px-3 py-2",
    pre: "px-4 py-3 text-[11px] leading-6",
    title: "text-[10px]",
  },
  default: {
    header: "px-4 py-2.5",
    pre: "px-5 py-4 text-[13px] leading-7",
    title: "text-[11px]",
  },
  showcase: {
    header: "px-5 py-3",
    pre: "px-6 py-5 text-sm leading-7",
    title: "text-xs",
  },
};

export function CodeBlock({
  children,
  filename = "catalog.tsx",
  size = "default",
  copyText,
}: CodeBlockProps) {
  const styles = sizeStyles[size];
  const preRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    const text = copyText ?? preRef.current?.textContent ?? "";
    if (!text) return;

    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }, [copyText]);

  return (
    <div className="code-block-scroll product-window relative">
      <div
        className={`grid grid-cols-[auto_1fr_auto] items-center border-b border-site-line bg-site-surface-muted ${styles.header}`}
      >
        <div className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </div>
        <span
          className={`truncate px-3 text-center font-sans font-medium text-site-muted ${styles.title}`}
        >
          {filename}
        </span>
        <button
          type="button"
          onClick={() => void handleCopy()}
          className="inline-flex h-7 items-center gap-1 rounded-[7px] px-2 text-[12px] font-medium text-site-muted transition-colors hover:bg-site-hover hover:text-site-ink"
          aria-label="Copy code"
        >
          <Copy className="size-3" aria-hidden />
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <div className="relative overflow-x-auto bg-site-surface">
        <pre ref={preRef} className={`font-mono text-site-ink ${styles.pre}`}>
          <code>{children}</code>
        </pre>
      </div>
    </div>
  );
}

export function Kw({ children }: { children: ReactNode }) {
  return <span className="text-[#4f46e5]">{children}</span>;
}

export function Str({ children }: { children: ReactNode }) {
  return <span className="text-[#047857]">{children}</span>;
}

export function Cm({ children }: { children: ReactNode }) {
  return <span className="text-site-muted">{children}</span>;
}

export function Fn({ children }: { children: ReactNode }) {
  return <span className="text-site-ink">{children}</span>;
}
