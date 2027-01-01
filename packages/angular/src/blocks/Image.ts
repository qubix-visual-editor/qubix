import { NgTemplateOutlet } from "@angular/common";
import { Component } from "@angular/core";
import { imageView } from "@qubix-editor/core/adapter";

import { QubixRootDirective } from "../renderer.js";

import { Builtin } from "./Builtin.js";

@Component({
  selector: "qubix-image",
  standalone: true,
  host: { style: "display:contents" },
  imports: [QubixRootDirective, NgTemplateOutlet],
  template: `
    @if (view().src) {
      <div class="qubix-layout-root" [qubixRoot]="rootProps()">
        <div class="qubix-layout-container">
          @if (view().href) {
            <a [attr.href]="view().href" [attr.target]="view().target" rel="noopener noreferrer">
              <ng-container *ngTemplateOutlet="image" />
            </a>
          } @else {
            <ng-container *ngTemplateOutlet="image" />
          }
        </div>
        <ng-template #image>
          <img
            class="qubix-native-image"
            alt=""
            [style.object-fit]="view().fit"
            [src]="view().src"
            [attr.width]="view().width"
            [attr.height]="view().height"
            [attr.loading]="view().loading"
          />
        </ng-template>
      </div>
    }
  `,
})
export class Image extends Builtin {
  readonly view = this.resolveView(imageView);
}
