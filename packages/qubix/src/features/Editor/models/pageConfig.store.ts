import { combine, createEvent, createStore } from "effector";

import { VERSION } from "../../../version";
import { updatePageSettings } from "../lib/pageConfigReducers";

import {
  prepareEditorPageConfig,
  type EditorPageConfig,
  type IncomingEditorPageConfig,
} from "./editorPageConfig";
import { bindPageConfigMutations } from "./pageConfig.mutations";
import {
  $activeModalId,
  bindPageConfigModals,
  getCanvasBlocks,
  getModals,
} from "./pageConfigModals";

export const $pageConfig = createStore<EditorPageConfig>({
  version: VERSION,
  blocks: [],
  modals: {},
  pageSettings: {
    layout: undefined,
  },
});

export const $pageBlockTree = combine([$pageConfig, $activeModalId]).map(
  ([pageConfig, activeModalId]) => getCanvasBlocks(pageConfig, activeModalId),
);

export const $pageConfigModals = $pageConfig.map((pageConfig) => pageConfig.modals);

export const pageConfigSettled = createEvent<IncomingEditorPageConfig>();
export const pageSettingsChanged = createEvent<Partial<EditorPageConfig["pageSettings"]>>();

$pageConfig
  .on(pageConfigSettled, (_, config) => prepareEditorPageConfig(config))
  .on(pageSettingsChanged, (config, settings) => ({
    ...config,
    ...updatePageSettings(config, settings),
    modals: getModals(config),
  }));

bindPageConfigModals($pageConfig);
bindPageConfigMutations($pageConfig);
