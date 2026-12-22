/* eslint-disable react-refresh/only-export-components */

import { Menu, X } from "lucide-react";
import { useEffect, useMemo, useState, type MouseEventHandler, type ReactNode } from "react";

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

const logoStackDefaults = [
  "React",
  "TypeScript",
  "Validated JSON",
  "Runtime without editor UI",
] as const;

const stackItemSchema = createSchemaFromFields({
  name: field.text({ label: "Logo name", default: "React" }),
});

export const heroSectionCatalogProps = {
  eyebrowLabel: field.text({
    label: "Eyebrow label",
    default: "Headless visual editor for React",
  }),
  eyebrowHref: field.link({ label: "Eyebrow URL", default: { href: "#workflow" } }),
  headingPrefix: field.text({ label: "Heading prefix", default: "Your components." }),
  headingHighlight: field.text({
    label: "Heading highlight",
    default: "One editor that keeps them typed.",
  }),
  description: field.textarea({
    label: "Description",
    default:
      "Qubix embeds a visual editor in your React app. Catalogs stay typed, pages save as validated JSON, and production never loads the editor UI.",
  }),
  primaryButtonLabel: field.text({ label: "Primary button label", default: "Edit this page" }),
  primaryButtonHref: field.link({ label: "Primary button URL", default: { href: "#/" } }),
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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="site-nav" data-scrolled={scrolled || menuOpen ? "true" : "false"}>
      <Container className="site-nav-inner flex h-16 items-center justify-between gap-3">
        <a href="#/" className="flex shrink-0 items-center gap-2.5 text-site-ink">
          <QubixLogo className="size-6 text-site-accent" />
          <span className="text-base font-semibold tracking-[-0.02em]">Qubix</span>
        </a>

        <nav
          className={responsiveClass(mode, {
            base: "items-center gap-7",
            mobile: "hidden",
            desktop: "flex",
          })}
          aria-label="Main"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[15px] text-site-muted transition-colors hover:text-site-ink"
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
              base: "h-10 items-center gap-2 rounded-[9px] border border-site-line px-3.5 text-[15px] font-medium text-site-ink hover:bg-site-hover",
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
              mobile: "!hidden",
              desktop: "inline-flex",
            })}
          >
            Get started
          </Button>

          <button
            type="button"
            className={responsiveClass(mode, {
              base: "h-10 w-10 items-center justify-center rounded-[9px] border border-site-line text-site-muted hover:bg-site-hover hover:text-site-ink",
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
                className="rounded-[9px] px-3 py-2.5 text-[15px] text-site-muted hover:bg-site-surface-muted hover:text-site-ink"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <a
              href={LINKS.github}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-[9px] px-3 py-2.5 text-[15px] text-site-muted hover:bg-site-surface-muted hover:text-site-ink"
              onClick={() => setMenuOpen(false)}
            >
              <GithubIcon className="size-4" />
              GitHub
            </a>
            <a
              href="#get-started"
              className="rounded-[9px] px-3 py-2.5 text-[15px] font-medium text-site-ink hover:bg-site-surface-muted"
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
      className={`hero-atmosphere hero-pad relative ${className ?? ""}`}
      onClick={onClick}
    >
      <div className="hero-light" aria-hidden />
      <SiteHeader />

      <Container className="relative">
        <div className="mx-auto max-w-3xl text-center">
          <a
            href={eyebrowUrl}
            className="animate-fade-up inline-flex items-center rounded-full border border-site-line px-3.5 py-1.5 text-sm font-medium text-site-muted transition-colors hover:border-[#09090b47] hover:bg-site-hover hover:text-site-ink"
          >
            <span data-editable-text="eyebrowLabel">{eyebrowLabel}</span>
          </a>

          <h1 className="animate-fade-up animate-delay-1 display hero-title mt-6 text-site-ink">
            <span className="block" data-editable-text="headingPrefix">
              {headingPrefix}
            </span>
            <span className="block" data-editable-text="headingHighlight">
              {headingHighlight}
            </span>
          </h1>

          <p
            className="lede animate-fade-up animate-delay-2 mx-auto mt-6"
            data-editable-text="description"
          >
            {description}
          </p>

          <div className="animate-fade-up animate-delay-3 mt-9 flex flex-wrap items-center justify-center gap-3">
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

          <p className="sr-only" data-editable-text="stackEyebrow">
            {stackEyebrow}
          </p>
          <ul className="facts-line animate-fade-up animate-delay-3 mt-4">
            {stack.map((item, index) => (
              <li key={`${item.name}-${index}`}>
                <span data-editable-text={buildListEditableTextPath("stack", "name", index)}>
                  {item.name}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="animate-fade-up animate-delay-4 mt-14">
          <HeroEditorShell>{canvasContent}</HeroEditorShell>
        </div>
      </Container>
    </section>
  );
}
