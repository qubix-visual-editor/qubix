/* eslint-disable react-refresh/only-export-components */

import { Copy } from "lucide-react";

import { getQubixRootProps } from "@qubix-editor/editor/integration";
import type { DeviceLayout } from "@qubix-editor/editor/schema";
import { field, type InferPropsFromFieldDefinitions } from "@qubix-editor/editor/schema";

import { Button } from "../components/Button";
import { Container } from "../components/Container";
import { INSTALL_COMMAND } from "../lib/links";

export const ctaSectionCatalogProps = {
  eyebrowLabel: field.text({ label: "Eyebrow label", default: "Get started" }),
  heading: field.text({
    label: "Heading",
    default: "Install it. Put the editor on a page.",
  }),
  description: field.text({
    label: "Description",
    default:
      "Add the package, register your catalog, and open the editor on a route you already own.",
  }),
  installCommand: field.text({ label: "Install command", default: INSTALL_COMMAND }),
  primaryButtonLabel: field.text({ label: "Primary button label", default: "Edit this page" }),
  primaryButtonHref: field.link({
    label: "Primary button URL",
    default: { href: "#/" },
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
      className={`relative overflow-clip bg-site-canvas py-[120px] text-center ${className ?? ""}`}
    >
      <Container className="max-w-3xl">
        <p className="eyebrow" data-editable-text="eyebrowLabel">
          {eyebrowLabel}
        </p>
        <h2 className="display cta-title mx-auto mt-4 text-site-ink" data-editable-text="heading">
          {heading}
        </h2>
        <p className="lede mx-auto mt-4" data-editable-text="description">
          {description}
        </p>

        <div className="mx-auto mt-9 inline-flex max-w-full items-center gap-2.5 rounded-[10px] border border-[#09090b24] bg-site-surface-muted py-1.5 pl-3.5 pr-1.5">
          <code
            className="min-w-0 overflow-x-auto whitespace-nowrap text-left font-mono text-[13px] text-site-ink"
            data-editable-text="installCommand"
          >
            {installCommand}
          </code>
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(installCommand)}
            className="inline-flex h-[26px] shrink-0 items-center gap-1.5 rounded-[7px] bg-site-hover px-2.5 text-[12px] font-medium text-site-muted transition-colors hover:bg-site-line hover:text-site-ink"
          >
            <Copy className="size-3.5" aria-hidden />
            Copy
          </button>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href={primaryUrl} external={isPrimaryExternal}>
            <span data-editable-text="primaryButtonLabel">{primaryButtonLabel}</span>
          </Button>
          <Button href={secondaryUrl} variant="secondary" external={isSecondaryExternal}>
            <span data-editable-text="secondaryButtonLabel">{secondaryButtonLabel}</span>
          </Button>
        </div>
      </Container>
    </section>
  );
}
