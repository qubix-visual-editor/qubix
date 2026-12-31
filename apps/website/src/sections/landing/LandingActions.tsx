import { buildListEditableTextPath } from "@qubix-editor/editor/integration";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useContext } from "react";

import { LaunchDemoContext } from "../../features/editorDemo/useDemoSession";
import { LINKS } from "../../lib/links";

import type { IntroProps } from "./fields";

type IntroList = "menu" | "headerButtons" | "buttons";

export function IntroLinks({ field, items }: { field: IntroList; items: IntroProps[IntroList] }) {
  const launch = useContext(LaunchDemoContext);

  return items.map((item, index) => {
    const { href, isNewTab } = item.href;

    if (href === "action://launchDemo" && !launch) return null;

    const primary = "style" in item && item.style === "primary";
    const external = /^https?:/.test(href);

    return (
      <a
        key={index}
        className={primary ? "start-demo" : undefined}
        href={href}
        target={isNewTab ? "_blank" : undefined}
        rel={isNewTab ? "noreferrer" : undefined}
      >
        <span data-editable-text={buildListEditableTextPath(field, "label", index)}>
          {item.label}
        </span>
        {primary ? (
          <ArrowRight size={19} />
        ) : (
          external && <ArrowUpRight size={field === "buttons" ? 18 : 15} />
        )}
      </a>
    );
  });
}

export function StartDemoButton({ arrow = true }: { arrow?: boolean }) {
  const launch = useContext(LaunchDemoContext);

  if (!launch) return null;

  return (
    <button className="start-demo" type="button" onClick={launch}>
      Start for free {arrow && <ArrowRight size={19} />}
    </button>
  );
}

export function LandingActions() {
  return (
    <div className="landing-actions">
      <StartDemoButton />
      <a href={LINKS.docs}>
        Read the docs <ArrowUpRight size={18} />
      </a>
    </div>
  );
}
