import { NgStyle } from "@angular/common";
import { Component, input } from "@angular/core";
import { boxView } from "@qubix-editor/core/adapter";

import { QubixRootDirective, RenderBlockChildren } from "../renderer.js";

import { Builtin } from "./Builtin.js";

import type { QubixNode } from "@qubix-editor/core/validation";

@Component({
  selector: "qubix-box",
  standalone: true,
  host: { style: "display:contents" },
  imports: [QubixRootDirective, RenderBlockChildren, NgStyle],
  template: `
    <div class="qubix-layout-root" [qubixRoot]="rootProps()">
      @if (view().href) {
        <a
          qubixChildren
          class="qubix-layout-container"
          [ngStyle]="view().boxStyle"
          [attr.href]="view().href"
          [attr.target]="view().target"
          rel="noopener noreferrer"
          data-qubix-drop-parent=""
          [attr.data-qubix-layout]="view().direction"
          [attr.data-qubix-reverse]="view().reverse ? '' : null"
          [children]="children() || []"
          [dropCells]="true"
          [row]="view().row"
        ></a>
      } @else {
        <div
          qubixChildren
          class="qubix-layout-container"
          [ngStyle]="view().boxStyle"
          data-qubix-drop-parent=""
          [attr.data-qubix-layout]="view().direction"
          [attr.data-qubix-reverse]="view().reverse ? '' : null"
          [children]="children() || []"
          [dropCells]="true"
          [row]="view().row"
        ></div>
      }
    </div>
  `,
})
export class Box extends Builtin {
  readonly view = this.resolveView(boxView);

  readonly children = input<QubixNode[]>();
}
