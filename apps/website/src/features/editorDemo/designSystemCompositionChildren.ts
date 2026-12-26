import type { CreateQubixNodeFromCatalog } from "@qubix-editor/editor/runtime";
import type { QubixNode } from "@qubix-editor/editor/validation";

function withLayerTitle<Node extends QubixNode>(node: Node, title: string): Node {
  return { ...node, layerTitle: title };
}

/**
 * Seed tree for the Design System landing section:
 * Card → Tabs (form primitives) + Accordion (FAQ + Dialog).
 */
export function createDesignSystemCompositionChildren(
  create: CreateQubixNodeFromCatalog,
): QubixNode[] {
  const profileTab = withLayerTitle(
    create("box", {
      props: { gap: ["8"] },
      children: [
        create("shadcnInput", { props: { placeholder: "Display name", value: "Alex Rivera" } }),
        create("shadcnTextarea", {
          props: {
            placeholder: "Bio",
            value: "Product designer. Nest your own kit inside slots.",
          },
        }),
        create("shadcnButton", { props: { label: "Save profile", variant: "default" } }),
      ],
    }),
    "Profile",
  );

  const preferencesTab = withLayerTitle(
    create("box", {
      props: { gap: ["8"] },
      children: [
        create("shadcnSwitch", { props: { label: "Email digests", checked: true } }),
        create("shadcnCheckbox", { props: { label: "Marketing tips" } }),
        create("shadcnSelect", {
          props: {
            placeholder: "Timezone",
            options: [
              { label: "UTC", value: "utc" },
              { label: "Europe/Berlin", value: "berlin" },
              { label: "America/New_York", value: "nyc" },
            ],
          },
        }),
      ],
    }),
    "Preferences",
  );

  const alertsTab = withLayerTitle(
    create("box", {
      props: { gap: ["8"] },
      children: [
        create("shadcnAlert", {
          props: {
            title: "Composable alerts",
            description: "Primitives drop into tab slots like any other catalog block.",
          },
        }),
        create("shadcnDialog", {
          props: {
            triggerLabel: "Confirm email",
            title: "Verify email",
            description: "Dialog body is another slot — same nesting rules as Card.",
            footerLabel: "Done",
          },
          children: [
            create("shadcnInput", { props: { placeholder: "you@company.com" } }),
            create("shadcnButton", { props: { label: "Send link", variant: "default" } }),
          ],
        }),
      ],
    }),
    "Alerts",
  );

  const settingsCard = withLayerTitle(
    create("shadcnCard", {
      props: {
        title: "Account settings",
        description: "shadcn here is just an example kit — swap for yours.",
      },
      children: [create("shadcnTabs", { children: [profileTab, preferencesTab, alertsTab] })],
    }),
    "Settings card",
  );

  const faqAccordion = withLayerTitle(
    create("shadcnAccordion", {
      props: { type: "single" },
      children: [
        withLayerTitle(
          create("box", {
            props: { gap: ["8"] },
            children: [
              create("text", {
                props: {
                  text: "Wrap each UI primitive as a catalog node. Slots compose them into pages.",
                },
              }),
              create("shadcnBadge", { props: { label: "Catalog", variant: "secondary" } }),
            ],
          }),
          "Why not one big component?",
        ),
        withLayerTitle(
          create("box", {
            props: { gap: ["8"] },
            children: [
              create("text", {
                props: {
                  text: "Editors reorder and nest the same tree you ship — no parallel page models.",
                },
              }),
              create("shadcnBadge", { props: { label: "Slots", variant: "outline" } }),
            ],
          }),
          "How do slots help?",
        ),
      ],
    }),
    "FAQ",
  );

  return [create("box", { props: { gap: ["24"] }, children: [settingsCard, faqAccordion] })];
}
