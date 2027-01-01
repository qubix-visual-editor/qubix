import { getQubixRootProps } from "@qubix-editor/editor/integration";
import { clsx } from "clsx";
import { MousePointer2 } from "lucide-react";

import inlineEditingVideo from "../../assets/demos/01-inline-editing.mp4";

import { useContext, useState } from "react";
import { version as reactVersion } from "../../../../../packages/react/package.json";
import { version as vueVersion } from "../../../../../packages/vue/package.json";
import { version as angularVersion } from "../../../../../packages/angular/package.json";

import { SharedDemoContext } from "../../features/editorDemo/useDemoSession";
import { DemoVideo } from "./DemoVideo";
import type { IntroProps } from "./fields";
import { IntroLinks } from "./LandingActions";
import { Navigation } from "./Navigation";

const versions = { React: reactVersion, Vue: vueVersion, Angular: angularVersion };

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
  const [framework, setFramework] = useState<keyof typeof versions>("React");
  const adapter = framework.toLowerCase();
  const shared = useContext(SharedDemoContext);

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
          {shared && (
            <button className="start-demo shared-demo" type="button" onClick={shared}>
              Edit together
            </button>
          )}
        </div>
        <div className="framework-demos" role="group" aria-label="Choose a framework">
          {(Object.keys(versions) as (keyof typeof versions)[]).map((name) => (
            <button
              type="button"
              key={name}
              aria-pressed={name === framework}
              onClick={() => setFramework(name)}
            >
              {name}
            </button>
          ))}
          <a href={`/${adapter}/`}>Open {framework} demo →</a>
        </div>
        <div className="editor-install">
          <code>npm install @qubix-editor/{adapter} zod@^4.1.5</code>
          <a
            href={`https://www.npmjs.com/package/@qubix-editor/${adapter}`}
            title="Adapter version"
          >
            v{versions[framework]}
          </a>
        </div>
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
