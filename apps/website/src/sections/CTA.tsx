/* eslint-disable react-refresh/only-export-components */

import { ArrowRight, Copy } from "lucide-react";

import { getQubixRootProps } from "@qubix-editor/editor/integration";
import type { DeviceLayout } from "@qubix-editor/editor/schema";
import { field, type InferPropsFromFieldDefinitions } from "@qubix-editor/editor/schema";

import { Button } from "../components/Button";
import { Container } from "../components/Container";
import { INSTALL_COMMAND } from "../lib/links";

export const ctaSectionCatalogProps = {
  eyebrowLabel: field.text({ label: "Eyebrow label", default: "Get started" }),
  heading: field.text({ label: "Heading", default: "Add visual editing to your React app" }),
  description: field.text({
    label: "Description",
    default: "Install the package, define your catalog, and embed the editor in minutes.",
  }),
  installCommand: field.text({ label: "Install command", default: INSTALL_COMMAND }),
  primaryButtonLabel: field.text({ label: "Primary button label", default: "Try editor demo" }),
  primaryButtonHref: field.link({
    label: "Primary button URL",
    default: { href: "/demo" },
  }),
  secondaryButtonLabel: field.text({ label: "Secondary button label", default: "npm package" }),
  secondaryButtonHref: field.link({
    label: "Secondary button URL",
    default: { href: "https://www.npmjs.com/package/@qubix-editor/editor" },
  }),
} as const;

export type CTASectionProps = InferPropsFromFieldDefinitions<typeof ctaSectionCatalogProps>;

type CTASectionComponentProps = CTASectionProps & {
  layout?: DeviceLayout;
  className?: string;
};

export function CTASection({
  eyebrowLabel,
  heading,
  description,
  installCommand,
  primaryButtonLabel,
  primaryButtonHref,
  secondaryButtonLabel,
  secondaryButtonHref,
  layout,
  className,
}: CTASectionComponentProps) {
  const rootProps = getQubixRootProps(layout, { type: "docCTASection" });

  const primaryUrl = primaryButtonHref?.href ?? "#";
  const secondaryUrl = secondaryButtonHref?.href ?? "#";
  const isPrimaryExternal = primaryUrl.startsWith("http");
  const isSecondaryExternal = secondaryUrl.startsWith("http");

  return (
    <section
      {...rootProps}
      id="get-started"
      className={`border-t border-site-line-subtle bg-site-canvas py-24 sm:py-28 ${className ?? ""}`}
    >
      <Container className="max-w-2xl text-center">
        <p className="eyebrow text-site-accent" data-editable-text="eyebrowLabel">
          {eyebrowLabel}
        </p>
        <h2
          className="display mx-auto mt-4 text-3xl font-bold text-site-ink sm:text-4xl"
          data-editable-text="heading"
        >
          {heading}
        </h2>
        <p
          className="mx-auto mt-4 max-w-lg text-base leading-7 text-site-muted"
          data-editable-text="description"
        >
          {description}
        </p>

        <div className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-[6px] border border-site-line bg-site-surface p-1.5 pl-4">
          <code
            className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-left font-mono text-[0.78rem] text-site-ink sm:text-[0.82rem]"
            data-editable-text="installCommand"
          >
            {installCommand}
          </code>
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(installCommand)}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[4px] border border-site-accent bg-site-accent px-3 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-site-accent-foreground hover:bg-site-accent-hover"
          >
            <Copy className="size-3.5" aria-hidden />
            Copy
          </button>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button href={primaryUrl} external={isPrimaryExternal}>
            <span data-editable-text="primaryButtonLabel">{primaryButtonLabel}</span>
            <ArrowRight className="size-4" aria-hidden />
          </Button>
          <Button href={secondaryUrl} variant="secondary" external={isSecondaryExternal}>
            <span data-editable-text="secondaryButtonLabel">{secondaryButtonLabel}</span>
          </Button>
        </div>
      </Container>
    </section>
  );
}

export const ctaSectionDefaultProps: CTASectionProps = {
  eyebrowLabel: "Get started",
  heading: "Add visual editing to your React app",
  description: "Install the package, define your catalog, and embed the editor in minutes.",
  installCommand: INSTALL_COMMAND,
  primaryButtonLabel: "Try editor demo",
  primaryButtonHref: { href: "/demo" },
  secondaryButtonLabel: "npm package",
  secondaryButtonHref: { href: "https://www.npmjs.com/package/@qubix-editor/editor" },
};

export function CTA() {
  return <CTASection {...ctaSectionDefaultProps} />;
}
