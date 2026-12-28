import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const steps = ["Copy the token", "Open the editor", "Paste it and Join"] as const;

export function DemoToken({ token }: { token: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const code = useRef<HTMLElement>(null);
  const timeout = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timeout.current), []);

  async function copy() {
    window.clearTimeout(timeout.current);

    try {
      await navigator.clipboard.writeText(token);
      setStatus("copied");
      timeout.current = window.setTimeout(() => setStatus("idle"), 1800);
    } catch {
      if (code.current) window.getSelection()?.selectAllChildren(code.current);
      setStatus("manual");
    }
  }

  return (
    <aside className="demo-token-onboarding">
      <strong className="demo-token-title">Join live collaboration</strong>
      <ol className="demo-token-steps">
        {steps.map((step, index) => (
          <li key={step}>
            <span aria-hidden="true">{index + 1}</span>
            {step}
          </li>
        ))}
      </ol>
      <button
        className="demo-token"
        type="button"
        onClick={copy}
        aria-label="Copy demo token"
        data-status={status}
      >
        <code ref={code}>{token}</code>
        {status === "copied" ? <Check size={15} /> : <Copy size={15} />}
        <span className="sr-only" role="status">
          {status === "copied"
            ? "Copied"
            : status === "manual"
              ? "Select and copy the token manually"
              : ""}
        </span>
      </button>
    </aside>
  );
}
