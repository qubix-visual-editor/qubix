import type { CoreQubixNode, InferCatalogBlock } from "@qubix-editor/editor/catalog";

import type { tabsQubixNodesCatalog } from "../../blocks/Tabs";
import type { ShadcnDemoQubixNode } from "../../blocks/shadcn";

import type { websiteQubixNodesCatalog } from "./catalog";

export type WebsiteQubixNode = InferCatalogBlock<typeof websiteQubixNodesCatalog>;

export type WebsiteQubixNodeType = WebsiteQubixNode["type"];

export type DemoBasicQubixNode = CoreQubixNode | InferCatalogBlock<typeof tabsQubixNodesCatalog>;

export type WebsiteAppQubixNode = DemoBasicQubixNode | WebsiteQubixNode | ShadcnDemoQubixNode;
