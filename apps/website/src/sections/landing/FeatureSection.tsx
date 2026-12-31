import { getQubixRootProps } from "@qubix-editor/editor/integration";
import { clsx } from "clsx";
import { ArrowUpRight } from "lucide-react";

import { LINKS } from "../../lib/links";

import { DemoVideo } from "./DemoVideo";
import { features } from "./features";
import type { FeatureProps } from "./fields";

export function FeatureSection({ film, heading, description, layout, className }: FeatureProps) {
  const { video, icon: Icon, anchor } = features[film];

  // Anchor the natural flow position even when the sticky card is covered.
  return (
    <>
      <div id={anchor} className="feature-anchor" aria-hidden="true" />
      <section
        {...getQubixRootProps(layout, { type: "landingFeature" })}
        data-feature={anchor}
        className={clsx("landing-feature", className)}
      >
        <div className="feature-copy">
          <div className="feature-tag">
            <Icon size={20} />
            {film}
          </div>
          <h2 data-editable-text="heading">{heading}</h2>
          <p data-editable-text="description">{description}</p>
          {film === "Collaboration" && (
            <a className="self-host-link" href={LINKS.selfHosted}>
              Self-host with Docker Compose <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          )}
        </div>

        <DemoVideo key={video} src={video} label={film} />
      </section>
    </>
  );
}
