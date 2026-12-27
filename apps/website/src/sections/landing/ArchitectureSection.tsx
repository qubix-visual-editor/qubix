import { getQubixRootProps } from "@qubix-editor/editor/integration";
import { clsx } from "clsx";
import { ArrowUpRight } from "lucide-react";

import { LINKS } from "../../lib/links";

import { CodePreview } from "./CodePreview";
import type { ArchitectureProps } from "./fields";

export function ArchitectureSection({ heading, page, core, layout, className }: ArchitectureProps) {
  return (
    <section
      {...getQubixRootProps(layout, { type: "landingArchitecture" })}
      id="architecture"
      className={clsx("landing-architecture", className)}
    >
      <div className="architecture-inner">
        <div className="architecture-copy">
          <h2 data-editable-text="heading">{heading}</h2>
          <p data-editable-text="page">{page}</p>
          <p data-editable-text="core">{core}</p>

          <a href={`${LINKS.docs}/overview/architecture.html`}>
            Explore the architecture <ArrowUpRight size={17} />
          </a>
        </div>

        <CodePreview />
      </div>
    </section>
  );
}
