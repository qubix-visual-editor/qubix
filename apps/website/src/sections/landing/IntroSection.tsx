import { getQubixRootProps } from "@qubix-editor/editor/integration";
import { clsx } from "clsx";
import { MousePointer2 } from "lucide-react";

import inlineEditingVideo from "../../assets/demos/01-inline-editing.mp4";

import { DemoToken } from "./DemoToken";
import { DemoVideo } from "./DemoVideo";
import type { IntroProps } from "./fields";
import { IntroLinks } from "./LandingActions";
import { Navigation } from "./Navigation";

const demoToken = import.meta.env.VITE_DEMO_TOKEN?.trim();

export function IntroSection({
  menu,
  headerButtons,
  buttons,
  heading,
  highlight,
  description,
  layout,
  className,
}: IntroProps) {
  return (
    <section
      {...getQubixRootProps(layout, { type: "landingIntro" })}
      className={clsx("landing-intro", className)}
      id="home"
    >
      <Navigation menu={menu} headerButtons={headerButtons} />

      <div className="intro-copy">
        <h1>
          <span data-editable-text="heading">{heading}</span>{" "}
          <span className="highlight">
            <span data-editable-text="highlight">{highlight}</span>
            <svg aria-hidden="true" viewBox="0 0 480 24" preserveAspectRatio="none">
              <path d="M4 20Q191 -5 474 12Q246 6 50 23" fill="currentColor" />
            </svg>
            <span aria-hidden="true" className="demo-cursor">
              <MousePointer2 size={39} fill="currentColor" stroke="white" strokeWidth={1.4} />
            </span>
          </span>
        </h1>
        <p data-editable-text="description">{description}</p>
        <div className="landing-actions">
          <IntroLinks field="buttons" items={buttons} />
        </div>
        {demoToken && <DemoToken token={demoToken} />}
      </div>

      <div className="hero-window">
        <div className="window-bar" aria-hidden="true">
          <i />
          <span>orbit.travel</span>
        </div>
        <DemoVideo src={inlineEditingVideo} label="Edit a headline directly on the page" />
      </div>
    </section>
  );
}
