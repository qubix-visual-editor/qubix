import type { CreateQubixNodeFromCatalog } from "@qubix-editor/editor/runtime";
import type { QubixNode } from "@qubix-editor/editor/validation";

import type { WebsiteAppQubixNode } from "./types";

function withLayerTitle<Node extends QubixNode>(node: Node, title: string): Node {
  return { ...node, layerTitle: title };
}

type LooseCreate = (
  type: string,
  props?: Record<string, unknown>,
  layout?: Record<string, unknown>,
  children?: QubixNode[],
) => QubixNode;

/**
 * Seed tree for the Design System landing section:
 * Card → Tabs (form primitives) + Accordion (FAQ + Dialog).
 */
export function createDesignSystemCompositionChildren(
  createQubixNode: CreateQubixNodeFromCatalog,
): QubixNode[] {
  const create = createQubixNode as CreateQubixNodeFromCatalog<WebsiteAppQubixNode>;
  const c = create as unknown as LooseCreate;

  const profileTab = withLayerTitle(
    c("box", { gap: ["8"] }, {}, [
      c("shadcnInput", { placeholder: "Display name", value: "Alex Rivera" }),
      c("shadcnTextarea", {
        placeholder: "Bio",
        value: "Product designer. Nest your own kit inside slots.",
      }),
      c("shadcnButton", { label: "Save profile", variant: "default" }),
    ]),
    "Profile",
  );

  const preferencesTab = withLayerTitle(
    c("box", { gap: ["8"] }, {}, [
      c("shadcnSwitch", { label: "Email digests", checked: true }),
      c("shadcnCheckbox", { label: "Marketing tips" }),
      c("shadcnSelect", {
        placeholder: "Timezone",
        options: [
          { label: "UTC", value: "utc" },
          { label: "Europe/Berlin", value: "berlin" },
          { label: "America/New_York", value: "nyc" },
        ],
      }),
    ]),
    "Preferences",
  );

  const alertsTab = withLayerTitle(
    c("box", { gap: ["8"] }, {}, [
      c("shadcnAlert", {
        title: "Composable alerts",
        description: "Primitives drop into tab slots like any other catalog block.",
      }),
      c(
        "shadcnDialog",
        {
          triggerLabel: "Confirm email",
          title: "Verify email",
          description: "Dialog body is another slot — same nesting rules as Card.",
          footerLabel: "Done",
        },
        {},
        [
          c("shadcnInput", { placeholder: "you@company.com" }),
          c("shadcnButton", { label: "Send link", variant: "default" }),
        ],
      ),
    ]),
    "Alerts",
  );

  const settingsCard = withLayerTitle(
    c(
      "shadcnCard",
      {
        title: "Account settings",
        description: "shadcn here is just an example kit — swap for yours.",
      },
      {},
      [c("shadcnTabs", {}, {}, [profileTab, preferencesTab, alertsTab])],
    ),
    "Settings card",
  );

  const faqAccordion = withLayerTitle(
    c(
      "shadcnAccordion",
      { type: "single" },
      {},
      [
        withLayerTitle(
          c("box", { gap: ["8"] }, {}, [
            c("text", {
              text: "Wrap each UI primitive as a catalog node. Slots compose them into pages.",
            }),
            c("shadcnBadge", { label: "Catalog", variant: "secondary" }),
          ]),
          "Why not one big component?",
        ),
        withLayerTitle(
          c("box", { gap: ["8"] }, {}, [
            c("text", {
              text: "Editors reorder and nest the same tree you ship — no parallel page models.",
            }),
            c("shadcnBadge", { label: "Slots", variant: "outline" }),
          ]),
          "How do slots help?",
        ),
      ],
    ),
    "FAQ",
  );

  return [
    c("box", { gap: ["24"] }, {}, [settingsCard, faqAccordion]),
  ];
}
