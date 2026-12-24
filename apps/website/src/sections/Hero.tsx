/* eslint-disable react-refresh/only-export-components */

import { Menu, X } from "lucide-react";
import { useMemo, useState, type MouseEventHandler, type ReactNode } from "react";

import {
  getQubixRootProps,
  responsiveClass,
  buildListEditableTextPath,
  useDevice,
  useRenderQubixNode,
  type SlotBlockProps,
} from "@qubix-editor/editor/integration";
import type { DeviceLayout } from "@qubix-editor/editor/schema";
import {
  createSchemaFromFields,
  field,
  type InferPropsFromFieldDefinitions,
} from "@qubix-editor/editor/schema";
import type { QubixNode } from "@qubix-editor/editor/validation";

import { Button } from "../components/Button";
import { Container } from "../components/Container";
import { GithubIcon } from "../components/GithubIcon";
import { HeroEditorShell } from "../components/HeroEditorShell";
import { QubixLogo } from "@qubix-editor/brand";
import { useLayoutMode } from "../hooks/useLayoutMode";
import { LINKS } from "../lib/links";

const NAV_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#workflow", label: "Workflow" },
  { href: "#integrations", label: "Developers" },
] as const;

const logoStackDefaults = ["React", "TypeScript", "Zod", "Effector", "Vite", "Tailwind"] as const;

const stackItemSchema = createSchemaFromFields({
  name: field.text({ label: "Logo name", default: "React" }),
});

export const heroSectionCatalogProps = {
  eyebrowLabel: field.text({ label: "Eyebrow label", default: "Headless visual editor for React" }),
  eyebrowHref: field.link({ label: "Eyebrow URL", default: { href: "#workflow" } }),
  headingPrefix: field.text({ label: "Heading prefix", default: "Ship pages from your" }),
  headingHighlight: field.text({ label: "Heading highlight", default: "design system" }),
  description: field.textarea({
    label: "Description",
    default:
      "Qubix embeds a visual block editor in your React app. Typed catalogs, validated JSON, and a production runtime that never bundles the editor UI.",
  }),
  primaryButtonLabel: field.text({ label: "Primary button label", default: "Try editor demo" }),
  primaryButtonHref: field.link({ label: "Primary button URL", default: { href: "/demo" } }),
  secondaryButtonLabel: field.text({ label: "Secondary button label", default: "View on GitHub" }),
  secondaryButtonHref: field.link({
    label: "Secondary button URL",
    default: { href: "https://github.com/dmitryshelomanov/qubix-editor" },
  }),
  secondaryButtonIcon: field.select({
    label: "Secondary button icon",
    options: ["github", "none"] as const,
    default: "github",
    responsive: false,
  }),
  stackEyebrow: field.text({ label: "Tech stack label", default: "Built with" }),
  stack: field.list({
    label: "Tech stack",
    itemSchema: stackItemSchema,
    getOptionLabel: (item) => String((item as { name?: string }).name ?? "Logo"),
    default: logoStackDefaults.map((name) => ({ name })),
  }),
} as const;

export type HeroSectionProps = InferPropsFromFieldDefinitions<typeof heroSectionCatalogProps>;

function SiteHeader() {
  const mode = useLayoutMode();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="absolute inset-x-0 top-0 z-50">
      <Container className="flex h-16 items-center justify-between gap-3">
        <a href="#" className="flex shrink-0 items-center gap-2.5 font-semibold text-site-ink">
          <span className="flex size-7 items-center justify-center rounded-[4px] border border-site-accent bg-site-accent text-site-accent-foreground">
            <QubixLogo className="size-5" />
          </span>
          <span className="font-mono text-xs uppercase tracking-[0.16em]">Qubix</span>
        </a>

        <nav
          className={responsiveClass(mode, {
            base: "items-center gap-8",
            mobile: "hidden",
            desktop: "flex",
          })}
          aria-label="Main"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-mono text-xs uppercase tracking-[0.13em] text-site-muted hover:text-site-ink"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href={LINKS.github}
            target="_blank"
            rel="noreferrer"
            className={responsiveClass(mode, {
              base: "h-9 items-center gap-2 rounded-[4px] border border-site-line-subtle px-3 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-site-muted hover:border-site-accent-border hover:text-site-ink",
              mobile: "hidden",
              desktop: "inline-flex",
            })}
          >
            <GithubIcon className="size-4" />
            GitHub
          </a>

          <Button
            href="#get-started"
            size="sm"
            className={responsiveClass(mode, {
              mobile: "px-3",
              desktop: "px-4",
            })}
          >
            Get started
          </Button>

          <button
            type="button"
            className={responsiveClass(mode, {
              base: "h-9 w-9 items-center justify-center rounded-[4px] border border-site-line-subtle text-site-muted hover:border-site-accent-border hover:bg-site-surface-muted hover:text-site-ink",
              mobile: "inline-flex",
              desktop: "hidden",
            })}
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </Container>

      {menuOpen && mode === "mobile" ? (
        <div className="border-t border-site-line bg-site-surface/95 backdrop-blur-sm">
          <Container className="flex flex-col gap-1 py-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-[4px] px-3 py-2.5 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-site-muted hover:bg-site-surface-muted hover:text-site-ink"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <a
              href={LINKS.github}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-[4px] px-3 py-2.5 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-site-muted hover:bg-site-surface-muted hover:text-site-ink"
              onClick={() => setMenuOpen(false)}
            >
              <GithubIcon className="size-4" />
              GitHub
            </a>
            <a
              href="#get-started"
              className="rounded-[4px] px-3 py-2.5 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-site-ink hover:bg-site-surface-muted"
              onClick={() => setMenuOpen(false)}
            >
              Get started
            </a>
          </Container>
        </div>
      ) : null}
    </header>
  );
}

type HeroSectionComponentProps = HeroSectionProps &
  SlotBlockProps & {
    layout?: DeviceLayout;
    className?: string;
    onClick?: MouseEventHandler<HTMLDivElement>;
  };

function isQubixNodeChildren(
  children: ReactNode | ReactNode[] | QubixNode[] | undefined,
): children is QubixNode[] {
  if (!Array.isArray(children) || children.length === 0) {
    return false;
  }

  return children.every(
    (child) => typeof child === "object" && child !== null && "id" in child && "type" in child,
  );
}

export function HeroSection({
  eyebrowLabel,
  eyebrowHref,
  headingPrefix,
  headingHighlight,
  description,
  primaryButtonLabel,
  primaryButtonHref,
  secondaryButtonLabel,
  secondaryButtonHref,
  secondaryButtonIcon,
  stackEyebrow,
  stack,
  layout,
  children,
  className,
  onClick,
}: HeroSectionComponentProps) {
  const rootProps = getQubixRootProps(layout, { type: "docHeroSection" });
  const device = useDevice();
  const renderQubixNode = useRenderQubixNode();
  const canvasContent = useMemo(() => {
    if (!isQubixNodeChildren(children)) {
      return children;
    }

    return children.map((child) => (
      <div key={child.id}>{renderQubixNode(child, { mode: device })}</div>
    ));
  }, [children, device, renderQubixNode]);

  const eyebrowUrl = eyebrowHref?.href ?? "#";
  const primaryUrl = primaryButtonHref?.href ?? "#";
  const secondaryUrl = secondaryButtonHref?.href ?? "#";
  const isSecondaryExternal = secondaryUrl.startsWith("http");

  return (
    <section
      {...rootProps}
      className={`hero-atmosphere relative overflow-hidden border-b border-site-line-subtle pb-12 pt-24 sm:pb-16 sm:pt-28 ${
        className ?? ""
      }`}
      onClick={onClick}
    >
      <SiteHeader />

      <Container className="relative pt-8 sm:pt-10">
        <div className="mx-auto max-w-3xl text-center">
          <p className="animate-fade-up font-mono text-sm uppercase tracking-[0.22em] text-site-accent">
            Qubix
          </p>

          <a
            href={eyebrowUrl}
            className="animate-fade-up animate-delay-1 eyebrow mt-4 inline-block text-site-muted hover:text-site-ink"
          >
            <span data-editable-text="eyebrowLabel">{eyebrowLabel}</span>
          </a>

          <h1 className="animate-fade-up animate-delay-1 display mt-5 text-[2.5rem] font-bold text-site-ink sm:text-5xl lg:text-6xl">
            <span data-editable-text="headingPrefix">{headingPrefix}</span>{" "}
            <span className="text-site-accent" data-editable-text="headingHighlight">
              {headingHighlight}
            </span>
          </h1>

          <p
            className="animate-fade-up animate-delay-2 mx-auto mt-5 max-w-xl text-base leading-7 text-site-muted sm:text-lg sm:leading-8"
            data-editable-text="description"
          >
            {description}
          </p>

          <div className="animate-fade-up animate-delay-3 mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button href={primaryUrl}>
              <span data-editable-text="primaryButtonLabel">{primaryButtonLabel}</span>
            </Button>
            <Button
              href={secondaryUrl}
              variant="secondary"
              external={isSecondaryExternal}
              className="gap-2.5"
            >
              {secondaryButtonIcon === "github" ? <GithubIcon className="size-4" /> : null}
              <span data-editable-text="secondaryButtonLabel">{secondaryButtonLabel}</span>
            </Button>
          </div>
        </div>

        <div className="animate-fade-up animate-delay-4 mt-12 sm:mt-14">
          <HeroEditorShell>{canvasContent}</HeroEditorShell>
        </div>

        {/* Stack kept for catalog editability; rendered below the product visual */}
        <div className="mt-10 border-t border-site-line-subtle pt-8">
          <p className="eyebrow text-center text-site-muted" data-editable-text="stackEyebrow">
            {stackEyebrow}
          </p>
          <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            {stack.map((item, index) => (
              <li key={item.name}>
                <span
                  className="font-mono text-[0.72rem] uppercase tracking-[0.12em] text-site-muted"
                  data-editable-text={buildListEditableTextPath("stack", "name", index)}
                >
                  {item.name}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}

export const heroSectionDefaultProps: HeroSectionProps = {
  eyebrowLabel: "Headless visual editor for React",
  eyebrowHref: { href: "#workflow" },
  headingPrefix: "Ship pages from your",
  headingHighlight: "design system",
  description:
    "Qubix embeds a visual block editor in your React app. Typed catalogs, validated JSON, and a production runtime that never bundles the editor UI.",
  primaryButtonLabel: "Try editor demo",
  primaryButtonHref: { href: "/demo" },
  secondaryButtonLabel: "View on GitHub",
  secondaryButtonHref: { href: LINKS.github },
  secondaryButtonIcon: "github",
  stackEyebrow: "Built with",
  stack: logoStackDefaults.map((name) => ({ name })),
};

export function Hero() {
  return <HeroSection {...heroSectionDefaultProps} />;
}
