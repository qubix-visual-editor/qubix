import { createQubixNodeFactory } from "@qubix-editor/editor/runtime";
import type { PageConfigWithQubixNodes } from "@qubix-editor/editor/validation";

import { appQubixNodesCatalog } from "./catalog";
import type { AppQubixNode } from "./catalog";

const createAppQubixNode = createQubixNodeFactory<AppQubixNode>(appQubixNodesCatalog);

export const demoPageConfig: PageConfigWithQubixNodes<AppQubixNode> = {
  version: "1.0.0",
  modals: {},
  blocks: [
    createAppQubixNode("orbitHero"),
    createAppQubixNode("orbitFlights"),
    createAppQubixNode("orbitQuiz"),
  ],
};
