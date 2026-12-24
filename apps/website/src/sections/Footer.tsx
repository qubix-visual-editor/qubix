/* eslint-disable react-refresh/only-export-components */

import {
  getQubixRootProps,
  buildListEditableTextPath,
  responsiveClass,
} from "@qubix-editor/editor/integration";
import type { DeviceLayout } from "@qubix-editor/editor/schema";
import {
  createSchemaFromFields,
  field,
  type InferPropsFromFieldDefinitions,
} from "@qubix-editor/editor/schema";

import { Container } from "../components/Container";
import { QubixLogo } from "@qubix-editor/brand";
import { LINKS } from "../lib/links";
import { useLayoutMode } from "../hooks/useLayoutMode";

const footerLinkItemSchema = createSchemaFromFields({
  label: field.text({ label: "Link label", default: "Docs" }),
  href: field.link({ label: "Link URL", default: { href: LINKS.docs } }),
});

const linksDefaults = [
  { label: "Docs", href: LINKS.docs },
  { label: "GitHub", href: LINKS.github },
  { label: "npm", href: LINKS.npm },
  { label: "CLI", href: LINKS.cli },
];

export const footerSectionCatalogProps = {
  message: field.text({ label: "Footer message", default: "Visual block editor for React" }),
  links: field.list({
    label: "Footer links",
    itemSchema: footerLinkItemSchema,
    getOptionLabel: (item) => String((item as { label?: string }).label ?? "Link"),
    default: linksDefaults.map((l) => ({ label: l.label, href: { href: l.href } })),
  }),
} as const;

export type FooterSectionProps = InferPropsFromFieldDefinitions<typeof footerSectionCatalogProps>;

type FooterSectionComponentProps = FooterSectionProps & {
  layout?: DeviceLayout;
  className?: string;
};

export function FooterSection({ message, links, layout, className }: FooterSectionComponentProps) {
  const mode = useLayoutMode();
  const rootProps = getQubixRootProps(layout, { type: "docFooterSection" });
  const year = new Date().getFullYear();

  return (
    <footer
      {...rootProps}
      className={`border-t border-site-line bg-site-canvas-deep py-10 ${className ?? ""}`}
    >
      <Container
        className={responsiveClass(mode, {
          base: "flex gap-8",
          mobile: "flex-col",
          desktop: "flex-row items-center justify-between",
        })}
      >
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span className="flex size-6 items-center justify-center rounded-[4px] bg-site-accent text-site-accent-foreground">
            <QubixLogo className="size-4.5" />
          </span>
          <span className="font-mono text-xs uppercase tracking-[0.16em] text-site-ink">Qubix</span>
          <span className="text-sm text-site-muted">·</span>
          <span className="text-sm text-site-muted" data-editable-text="message">
            {message}
          </span>
        </div>

        <nav className="flex flex-wrap gap-6" aria-label="Footer">
          {links.map((link, index) => (
            <a
              key={link.label}
              href={link.href?.href ?? "#"}
              target="_blank"
              rel="noreferrer"
              className="font-mono text-xs uppercase tracking-[0.12em] text-site-muted hover:text-site-accent"
            >
              <span data-editable-text={buildListEditableTextPath("links", "label", index)}>
                {link.label}
              </span>
            </a>
          ))}
        </nav>
      </Container>

      <Container className="mt-6 border-t border-site-line-subtle pt-6">
        <p className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-site-muted">
          © {year} Qubix
        </p>
      </Container>
    </footer>
  );
}

export const footerSectionDefaultProps: FooterSectionProps = {
  message: "Visual block editor for React",
  links: linksDefaults.map((l) => ({
    label: l.label,
    href: { href: l.href },
  })),
};

export function Footer() {
  return <FooterSection {...footerSectionDefaultProps} />;
}
