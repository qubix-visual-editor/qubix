import { filterHiddenQubixNodes, resolveVariables } from "@qubix-editor/core/integration";

import { listenForLinks } from "./links.js";
import { blockProps, rowFlex } from "./presentation.js";
import { observeViewport } from "./viewport.js";

import type { CanvasRuntime } from "./catalog.js";
import type { EditorHost } from "./editorHost.js";
import type { Device, Editing, PageInput, Controls } from "./types.js";
import type { QubixNode } from "@qubix-editor/core/validation";

let nextScope = 0;

// One controller per Page. The host supplies a fresh snapshot after each framework update.
export class PageCanvas<C> {
  readonly scope = "qubix-native-" + ++nextScope;
  private requested: string | null = null;
  private editing?: Editing;
  private preview?: Device;
  private measured?: Device;
  private viewport?: ReturnType<typeof observeViewport>;
  private removeLinks?: () => void;
  private editor?: EditorHost;
  private readonly track: () => void;
  private readonly notify: () => void;
  private readonly getRuntime: () => CanvasRuntime<C>;
  get runtime() {
    return this.getRuntime();
  }

  readonly input: () => PageInput;
  constructor(
    runtime: () => CanvasRuntime<C>,
    input: () => PageInput,
    notify: () => void,
    track: () => void = () => {},
  ) {
    this.track = track;
    this.getRuntime = runtime;
    this.input = input;
    this.notify = notify;
  }

  get openedModalId() {
    this.track();

    const modals = this.input().config.modals;

    return this.requested && modals && Object.hasOwn(modals, this.requested)
      ? this.requested
      : null;
  }

  openModal = (id: string) => {
    this.requested = id;
    this.invalidate();
  };

  closeModal = () => {
    this.requested = null;
    this.editing?.clearModalSelection(this.input().config);
    this.invalidate();
  };

  get mode() {
    this.track();

    return this.preview ?? this.measured ?? this.input().mode ?? "desktop";
  }

  get active() {
    this.track();

    return !!this.editing;
  }

  get data() {
    return this.input().providerData ?? this.runtime.options.providerData;
  }

  get page() {
    const config = this.input().config;
    const page = config.modals ? config : { ...config, modals: {} };

    return resolveVariables(this.editing?.reveal(page) ?? page);
  }

  blocks(nodes: QubixNode[]) {
    return filterHiddenQubixNodes(nodes, this.mode);
  }

  props(node: QubixNode) {
    return blockProps(node, this.mode);
  }

  rowFlex(node: QubixNode) {
    return rowFlex(node, this.mode);
  }

  private invalidate() {
    this.notify();
    this.sync();
  }

  private setEditing = (value?: Editing) => {
    this.editing = value;
    this.notify();
  };

  private setPreview = (value?: Device) => {
    if (this.preview !== value) {
      this.preview = value;
      this.viewport?.measure();
      this.invalidate();
    }
  };

  mount(root: HTMLElement) {
    this.removeLinks?.();
    this.viewport?.disconnect();
    this.removeLinks = listenForLinks(root, this.scope, this.input, this.openModal);
    this.viewport = observeViewport(
      root,
      () => this.preview,
      (device) => {
        if (this.measured === device) return;

        this.measured = device;
        this.invalidate();
      },
    );
    this.viewport.measure();
  }

  connect(
    editor: EditorHost,
    host: HTMLElement,
    controls: Controls,
    load: () => Promise<{ registerEditor: () => void }>,
  ) {
    if (this.editor !== editor) this.detach();

    this.editor = editor;

    return this.editor.attach(host, controls, () => this.sync(), load);
  }

  sync() {
    if (!this.editor?.mounted) return;

    const { config, ...input } = this.input();
    const { catalog, validateConfig, createBlock, options } = this.runtime;
    const { scope, setEditing, setPreview, mode, openedModalId, openModal, closeModal } = this;
    const canvas = {
      scope,
      setEditing,
      setPreview,
      device: this.preview ?? mode,
      params: { mode, openedModalId, openModal, closeModal },
    };
    const page = {
      canvas,
      options: {
        ...input,
        catalog,
        validateConfig,
        createBlock,
        pageConfig: config,
        actionNames: options.actionNames,
        colorPresets: options.colorPresets,
        templates: options.templates,
        supportsHeight: options.supportsHeight,
        providerData: this.data,
      },
    };

    this.editor.update(page);
  }

  detach() {
    this.editor?.detach();
    this.editor = undefined;
  }

  destroy() {
    this.removeLinks?.();
    this.removeLinks = undefined;
    this.viewport?.disconnect();
    this.viewport = undefined;
    this.detach();
  }
}
