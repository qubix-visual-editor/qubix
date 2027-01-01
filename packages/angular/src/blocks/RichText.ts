import { Component, input, inject, computed } from "@angular/core";
import { DomSanitizer } from "@angular/platform-browser";
import { textView } from "@qubix-editor/core/adapter";
import { sanitizeRichTextHtml } from "@qubix-editor/core/integration";

import { QubixRootDirective } from "../renderer.js";

import { Builtin } from "./Builtin.js";

@Component({
  selector: "qubix-rich-text",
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
        <div data-rich-text="" [attr.data-variant]="view().variant" [innerHTML]="html()"></div>
      </div>
    </div>
  `,
})
export class RichText extends Builtin {
  readonly view = this.resolveView(textView);

  readonly content = input("");
  private sanitizer = inject(DomSanitizer);
  // Angular's generic HTML filter drops inline colors and custom link protocols.
  // Only trust the output of the same strict allowlist used by the editor.
  readonly html = computed(() =>
    typeof DOMParser === "undefined"
      ? this.content()
      : this.sanitizer.bypassSecurityTrustHtml(sanitizeRichTextHtml(this.content())),
  );
}
