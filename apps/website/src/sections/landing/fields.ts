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
  label: "Start for free",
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
      { label: "Pricing", href: { href: "#/pricing" } },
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
  heading: text("Headline", "The visual editor for"),
  highlight: text("Highlight", "your React app"),
  description: field.textarea({
    label: "Description",
    default:
      "Give your team the freedom to edit text, move blocks and style pages right on your website, using the React components you already have. With collaboration on, an agent can join the same room and edit the page from chat.",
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
    label: "React page",
    default:
      "Qubix renders your React components from a JSON page. The visual editor loads when you open it.",
  }),
  core: field.textarea({
    label: "Editor core",
    default:
      "Qubix Core runs the same editing commands in Node.js, without React or a browser. It validates changes and handles undo and redo.",
  }),
};

export const pricingFields = {
  heading: text("Heading", "Pricing"),
  description: text(
    "Description",
    "Run real-time collaboration on your own server or let Qubix host it for you.",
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
    default: "A visual editor for building pages with your own React components.",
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
