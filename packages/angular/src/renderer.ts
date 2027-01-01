import { NgComponentOutlet } from "@angular/common";
import {
  Component,
  Directive,
  ElementRef,
  InjectionToken,
  Input,
  Renderer2,
  RendererStyleFlags2,
  computed,
  inject,
  input,
  reflectComponentType,
  type Type,
} from "@angular/core";
import { PageCanvas } from "@qubix-editor/core/adapter";
import { type QubixRootProps } from "@qubix-editor/core/integration";

import type { QubixNode } from "@qubix-editor/core/validation";

export type NativeComponent = Type<unknown>;

export const QubixModalRuntime = new InjectionToken<PageCanvas<NativeComponent>>("QubixPage");

export { slotItems } from "@qubix-editor/core/adapter";

export const QubixContext = QubixModalRuntime;

@Directive({ selector: "[qubixRoot]", standalone: true })
export class QubixRootDirective {
  private el = inject(ElementRef).nativeElement;
  private renderer = inject(Renderer2);
  private styles = new Set<string>();
  @Input() set qubixRoot(props: QubixRootProps) {
    for (const name of ["data-qubix-root", "data-layout", "data-type"] as const) {
      const value = props[name];

      if (value == null) this.renderer.removeAttribute(this.el, name);
      else this.renderer.setAttribute(this.el, name, String(value));
    }

    const previous = this.styles;

    this.styles = new Set();

    for (const [key, value] of Object.entries(props.style)) {
      if (value == null) continue;

      const css = key.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());

      this.styles.add(css);
      this.renderer.setStyle(
        this.el,
        css,
        typeof value === "number" &&
          !["opacity", "z-index", "font-weight", "line-height"].includes(css)
          ? value + "px"
          : String(value),
        RendererStyleFlags2.DashCase,
      );
    }

    for (const key of previous)
      if (!this.styles.has(key))
        this.renderer.removeStyle(this.el, key, RendererStyleFlags2.DashCase);
  }
}

export function declaredInputs(type: NativeComponent, values: Record<string, unknown>) {
  const mirror = reflectComponentType(type);

  if (!mirror) throw Error("Expected Angular component: " + type.name);

  return Object.fromEntries(
    mirror.inputs
      .filter((i) => i.templateName in values)
      .map((i) => [i.templateName, values[i.templateName]]),
  );
}

@Component({
  selector: "qubix-children,[qubixChildren]",
  standalone: true,
  imports: [NgComponentOutlet],
  template: `
    @for (entry of entries(); track entry.node.id) {
      <div
        [style.display]="dropCells() ? 'block' : 'contents'"
        [style.flex]="row() ? canvas.rowFlex(entry.node) : null"
        [attr.data-qubix-drop-cell]="dropCells() || root() ? '' : null"
      >
        <div
          style="display:contents"
          [attr.data-qubix-node-id]="entry.node.id"
          [attr.data-qubix-node-scope]="scope"
          [attr.data-overlay-max-width]="entry.layout.maxWidth"
          [attr.data-overlay-alignment]="entry.layout.alignment"
        >
          <ng-container *ngComponentOutlet="entry.component; inputs: entry.inputs" />
        </div>
      </div>
    }
  `,
})
export class RenderBlockChildren {
  readonly children = input<QubixNode[]>([]);
  readonly dropCells = input(false);
  readonly row = input(false);
  readonly root = input(false);
  readonly canvas = inject(QubixContext);
  get scope() {
    return this.canvas.active ? this.canvas.scope : null;
  }

  readonly entries = computed(() =>
    this.children().map((node) => {
      const component = this.canvas.runtime.components.get(node.type);

      if (!component) throw Error("Unknown block " + node.type);

      const props = this.canvas.props(node);
      const values = { ...props, blockProps: props, device: this.canvas.mode };

      return { component, node, layout: props.layout, inputs: declaredInputs(component, values) };
    }),
  );
}
