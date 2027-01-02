import { buildListEditableTextPath, getQubixRootProps } from "@qubix-editor/editor/integration";
import { clsx } from "clsx";
import { ArrowUp } from "lucide-react";

import { CONTACT_EMAIL, LINKS } from "../../lib/links";

import { featureNames, features } from "./features";
import type { FooterProps } from "./fields";
import { StartDemoButton } from "./LandingActions";

export function FooterSection({ message, links, layout, className }: FooterProps) {
  const rootProps = getQubixRootProps(layout, { type: "docFooterSection" });
  const year = new Date().getFullYear();

  return (
    <footer {...rootProps} className={clsx("landing-footer", className)}>
      <div className="footer-card">
        <div className="footer-inner">
          <div className="footer-about">
            <a href="#/home">Qubix</a>
            <p data-editable-text="message">{message}</p>
            <StartDemoButton arrow={false} />
          </div>

          <nav aria-label="Product">
            <strong>Product</strong>
            {featureNames.map((name) => (
              <a key={name} href={`#/${features[name].anchor}`}>
                {name}
              </a>
            ))}
          </nav>

          <nav aria-label="Developers">
            <strong>Developers</strong>
            <a href="#/architecture">Architecture</a>
            <a href={LINKS.selfHosted}>Self-hosted server</a>
            <a href={LINKS.docs + "/overview/getting-started.html"}>Getting started</a>
            <a href={LINKS.docs + "/guides/frameworks.html"}>React, Vue, Angular & Svelte</a>
            <a href={LINKS.docs + "/guides/catalog.html"}>Custom blocks</a>
            <a href={LINKS.docs + "/api/editor.html"}>Editor API</a>
            <a href={LINKS.docs + "/api/runtime.html"}>Runtime API</a>
          </nav>

          <nav aria-label="Guides">
            <strong>Guides</strong>
            <a href={LINKS.docs + "/guides/inline-editing.html"}>Inline editing</a>
            <a href={LINKS.docs + "/guides/mcp.html"}>MCP</a>
            <a href={LINKS.docs + "/guides/responsive-styling.html"}>Responsive styles</a>
            <a href={LINKS.docs + "/guides/slots.html"}>Slots</a>
            <a href={LINKS.docs + "/guides/locales.html"}>Localization</a>
            <a href={LINKS.docs + "/examples/recipes.html"}>Recipes</a>
          </nav>

          <nav aria-label="Resources">
            <strong>Resources</strong>
            {links.map((link, index) => (
              <a key={index} href={link.href?.href ?? "#"} target="_blank" rel="noreferrer">
                <span data-editable-text={buildListEditableTextPath("links", "label", index)}>
                  {link.label}
                </span>
              </a>
            ))}
          </nav>
        </div>

        <div className="footer-bottom">
          <span>Copyright © {year} Qubix</span>
          <a href={LINKS.github + "/blob/main/LICENSE"}>License</a>
          <a href={LINKS.github + "/issues"}>Report an issue</a>
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          <a href="#/home" className="back-top">
            Back to top <ArrowUp size={15} />
          </a>
        </div>
      </div>
    </footer>
  );
}
