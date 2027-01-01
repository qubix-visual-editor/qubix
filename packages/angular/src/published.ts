import { NgComponentOutlet } from "@angular/common";
import {
  Component,
  ViewEncapsulation,
  ElementRef,
  DestroyRef,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
  untracked,
} from "@angular/core";
import {
  PageCanvas,
  prepare,
  coreQubixNodesCatalog,
  withCatalogComponents,
  type RenderPageOptions,
  type NodesFor,
  type Actions,
  type Device,
  type Item,
  type Renderer,
  type RendererOptions,
  type BoundItem,
  type CanvasRuntime,
} from "@qubix-editor/core/adapter";

import {
  Box,
  Text,
  RichText,
  Image,
  RenderBlockChildren,
  QubixContext,
  declaredInputs,
  type NativeComponent,
} from "./integration.js";

import type { CoreQubixNode } from "@qubix-editor/core/catalog";
import type { PageConfig } from "@qubix-editor/core/validation";

export {
  defineBlock,
  defineCatalog,
  mergeQubixNodeCatalogs,
  withCatalogComponents,
  coreQubixNodesCatalog,
} from "@qubix-editor/core/adapter";

export const builtInCatalog: Item<NativeComponent, CoreQubixNode>[] = withCatalogComponents(
  coreQubixNodesCatalog,
  { box: Box, text: Text, richText: RichText, image: Image },
);

export type RenderedPage = {
  component: typeof QubixPage;
  inputs: RenderPageOptions & { runtime: CanvasRuntime<NativeComponent>; config: PageConfig };
};

export function createRendererFromCatalog<const I extends readonly BoundItem<NativeComponent>[]>({
  mode,
  ...options
}: RendererOptions<NativeComponent, I>): Renderer<NodesFor<I>, RenderedPage> {
  const runtime = prepare<NativeComponent, I>(options);

  return {
    validateConfig: runtime.validateConfig,
    renderPage: (config, params) => ({
      component: QubixPage,
      inputs: { mode, ...params, runtime, config },
    }),
  };
}

@Component({
  selector: "qubix-page",
  // ngc embeds the stylesheet. Dynamic blocks and projected dialogs share these rules.
  styleUrl: "../../core/dist/styles.css",
  encapsulation: ViewEncapsulation.None,
  standalone: true,
  imports: [RenderBlockChildren, NgComponentOutlet],
  providers: [{ provide: QubixContext, useFactory: () => inject(QubixPage).canvas }],
  template: ` <div data-qubix-viewport style="min-width:0">
      <div
        #root
        data-qubix-container
        style="container:qubix / inline-size"
        [attr.data-qubix-canvas]="scope()"
        [attr.data-editor-editing]="scope() ? '' : null"
        [attr.data-preview-device]="scope() ? canvas.mode : null"
      >
        <div
          [attr.data-qubix-drop-root]="scope()"
          data-qubix-drop-parent=""
          data-qubix-layout="column"
          qubixChildren
          [children]="blocks()"
          [root]="true"
        ></div>
        @if (modal(); as m) {
          <div #content style="display:contents">
            <div
              [attr.data-qubix-owner]="canvas.scope"
              [attr.data-qubix-drop-root]="scope()"
              [attr.data-qubix-drop-modal]="scope() ? m.id : null"
              data-qubix-drop-parent=""
              data-qubix-layout="column"
              qubixChildren
              [children]="m.blocks"
              [root]="true"
            ></div>
          </div>
          <ng-container *ngComponentOutlet="m.component; inputs: m.inputs; content: [[content]]" />
        }
      </div>
    </div>
    <ng-content />`,
})
export class QubixPage {
  readonly runtime = input.required<CanvasRuntime<NativeComponent>>();
  readonly config = input.required<PageConfig>();
  readonly configChange = output<PageConfig>();
  readonly actions = input<Actions>();
  readonly mode = input<Device>();
  readonly providerData = input<Record<string, unknown>>();
  readonly root = viewChild.required<ElementRef<HTMLElement>>("root");
  private version = signal(0);
  private controller?: PageCanvas<NativeComponent>;
  get canvas() {
    this.version();

    return (this.controller ??= new PageCanvas(
      () => this.runtime(),
      () => ({
        config: this.config(),
        actions: this.actions(),
        providerData: this.providerData(),
        mode: this.mode(),
        onChange: (page) => this.configChange.emit(page),
      }),
      () => this.version.update((x) => x + 1),
      () => this.version(),
    ));
  }

  readonly scope = computed(() => (this.canvas.active ? this.canvas.scope : null));
  readonly blocks = computed(() => this.canvas.blocks(this.canvas.page.blocks));
  readonly modal = computed(() => {
    const c = this.canvas;
    const id = c.openedModalId;
    const component = this.runtime().options.modalComponent;

    if (!id || !component) return null;

    const modals = c.page.modals;
    const blocks = c.blocks(modals[id].blocks);

    return {
      id,
      component,
      blocks,
      inputs: declaredInputs(component, {
        modalId: id,
        isOpen: true,
        mode: c.mode,
        modals,
        blocks,
        onClose: c.closeModal,
      }),
    };
  });

  constructor() {
    afterNextRender(() => this.canvas.mount(this.root().nativeElement));
    effect(() => {
      this.config();
      this.actions();
      this.version();
      this.providerData();
      untracked(() => this.canvas.sync());
    });
    inject(DestroyRef).onDestroy(() => this.controller?.destroy());
  }
}
