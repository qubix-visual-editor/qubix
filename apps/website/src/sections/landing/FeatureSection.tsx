import { getQubixRootProps } from "@qubix-editor/editor/integration";
import { clsx } from "clsx";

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
        </div>

        <DemoVideo key={video} src={video} label={film} />
      </section>
    </>
  );
}
