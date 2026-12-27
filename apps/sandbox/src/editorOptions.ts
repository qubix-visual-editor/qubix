import "@qubix-editor/locale/ru";
import type { CatalogTemplate } from "@qubix-editor/editor/runtime";

import { demoPageConfig, type AppQubixNode } from "./features/customBlocks";

const appTemplates = [
  {
    id: "orbit-sections",
    title: "Орбита · Рейсы и тест",
    description: "Расписание рейсов и подбор направления",
    kind: "section",
    blocks: demoPageConfig.blocks.filter((block) => block.type !== "orbitHero"),
  },
  {
    id: "orbit-page",
    title: "Орбита · Вся страница",
    description: "Обложка, расписание рейсов и тест",
    kind: "page",
    blocks: demoPageConfig.blocks,
  },
] satisfies CatalogTemplate<AppQubixNode>[];

export const options = { templates: appTemplates };
