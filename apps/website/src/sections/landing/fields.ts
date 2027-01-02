import {
  createSchemaFromFields,
  field,
  type DeviceLayout,
  type InferPropsFromFieldDefinitions,
} from "@qubix-editor/editor/schema";

import { LINKS } from "../../lib/links";

import { featureNames, features } from "./features";

type Section = { layout?: DeviceLayout; className?: string };

const text = (label: string, value: string) => field.text({ label, default: value });
const linkItemSchema = createSchemaFromFields({
  label: field.text({ label: "Link label", default: "Docs" }),
  href: field.link({ label: "Link URL", default: { href: LINKS.docs } }),
});
const demoButton = {
  label: "Try the editor",
  href: { href: "action://launchDemo" },
  style: "primary",
} as const;
const buttonItemSchema = createSchemaFromFields({
  label: text("Button label", "Button"),
  href: field.link({ label: "Action", default: { href: LINKS.docs } }),
  style: field.select({
    label: "Style",
    options: ["primary", "link"] as const,
    default: "primary",
    responsive: false,
  }),
});

const optionLabel = (item: unknown) => String((item as { label?: string }).label ?? "Link");

export const introFields = {
  menu: field.list({
    label: "Menu",
    itemSchema: linkItemSchema,
    getOptionLabel: optionLabel,
    default: [
      { label: "Features", href: { href: "#/features" } },
      { label: "Plans", href: { href: "#/pricing" } },
      { label: "Self-hosted", href: { href: LINKS.selfHosted } },
      { label: "Docs", href: { href: LINKS.docs } },
      { label: "GitHub", href: { href: LINKS.github } },
    ],
  }),
  headerButtons: field.list({
    label: "Header buttons",
    itemSchema: buttonItemSchema,
    getOptionLabel: optionLabel,
    default: [demoButton],
  }),
  buttons: field.list({
    label: "Buttons",
    itemSchema: buttonItemSchema,
    getOptionLabel: optionLabel,
    default: [demoButton, { label: "Read the docs", href: { href: LINKS.docs }, style: "link" }],
  }),
  heading: text("Headline", "One visual editor for"),
  highlight: text("Highlight", "three frameworks"),
  description: field.textarea({
    label: "Description",
    default:
      "Build pages with your own React, Vue, Angular or Svelte components. Edit together in the browser, then render the same JSON on the server or the client.",
  }),
};

const defaultFeature = features["Rich text"];

export const featureFields = {
  film: field.select({
    label: "Demo",
    options: featureNames,
    default: "Rich text",
    responsive: false,
  }),
  heading: text("Heading", defaultFeature.heading),
  description: field.textarea({ label: "Description", default: defaultFeature.description }),
};

export const architectureFields = {
  heading: text("Heading", "One core, two ways to edit"),
  page: field.textarea({
    label: "Page renderer",
    default:
      "React, Vue, Angular and Svelte render the same JSON with native components. The visual editor loads when you open it.",
  }),
  core: field.textarea({
    label: "Editor core",
    default:
      "Qubix Core runs the same editing commands in Node.js, without React or a browser. It validates changes and handles undo and redo.",
  }),
};

export const pricingFields = {
  heading: text("Heading", "Choose how to collaborate"),
  description: text(
    "Description",
    "The editor is free on every plan. For live collaboration, run your own server or let Qubix host your room.",
  ),
};

export type PricingProps = Section & InferPropsFromFieldDefinitions<typeof pricingFields>;

export const invitationFields = {
  heading: text("Heading", "Take this page for a spin"),
  description: text(
    "Description",
    "Open Qubix and try changing this very page. Close the editor to start fresh.",
  ),
};

const defaultLinks = [
  { label: "Docs", href: LINKS.docs },
  { label: "GitHub", href: LINKS.github },
  { label: "npm", href: LINKS.npm },
  { label: "CLI", href: LINKS.cli },
];

export const footerFields = {
  message: field.text({
    label: "Footer message",
    default: "A visual editor for building pages with React, Vue, Angular and Svelte.",
  }),
  links: field.list({
    label: "Footer links",
    itemSchema: linkItemSchema,
    getOptionLabel: optionLabel,
    default: defaultLinks.map(({ label, href }) => ({ label, href: { href } })),
  }),
} as const;

export type IntroProps = Section & InferPropsFromFieldDefinitions<typeof introFields>;

export type FeatureProps = Section & InferPropsFromFieldDefinitions<typeof featureFields>;

export type ArchitectureProps = Section & InferPropsFromFieldDefinitions<typeof architectureFields>;

export type InvitationProps = Section & InferPropsFromFieldDefinitions<typeof invitationFields>;

export type FooterProps = Section & InferPropsFromFieldDefinitions<typeof footerFields>;
