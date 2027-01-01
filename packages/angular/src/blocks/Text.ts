import { Component, input } from "@angular/core";
import { textView } from "@qubix-editor/core/adapter";

import { QubixRootDirective } from "../renderer.js";

import { Builtin } from "./Builtin.js";

@Component({
  selector: "qubix-text",
  standalone: true,
  host: { style: "display:contents" },
  imports: [QubixRootDirective],
  template: `
    <div class="qubix-layout-root" [qubixRoot]="rootProps()">
      <div
        class="qubix-native-content"
        [style.color]="view().color"
        [attr.data-text-align]="view().align"
      >
        <p data-editable-text="text" data-text="" [attr.data-variant]="view().variant">
          {{ text() }}
        </p>
      </div>
    </div>
  `,
})
export class Text extends Builtin {
  readonly view = this.resolveView(textView);

  readonly text = input("");
}
