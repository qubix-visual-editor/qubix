import {
  Component,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from "@angular/core";
import { EditorHost, launcherText, type Controls } from "@qubix-editor/core/adapter";

import { QubixContext } from "./renderer.js";

@Component({
  selector: "qubix-editor-controls",
  standalone: true,
  template: `
    <div #host style="display:contents"></div>
    @if (failed() || loading() || !(active() ?? local())) {
      <button
        data-qubix-launcher
        class="qubix-native-launcher"
        [attr.data-placement]="placement()"
        [disabled]="loading()"
        type="button"
        (click)="failed() ? retry() : change(true)"
      >
        {{
          label(
            loading() ? "embedded.loading" : failed() ? "embedded.retry" : "embedded.openEditor"
          )
        }}
      </button>
    }
  `,
})
export class QubixEditor {
  readonly label = launcherText;
  readonly loading = signal(false);
  readonly placement = input<Controls["placement"]>();
  readonly draggable = input<boolean>();
  readonly onSave = input<Controls["onSave"]>();
  readonly onPublish = input<Controls["onPublish"]>();
  readonly uploadFile = input<Controls["uploadFile"]>();
  readonly collaboration = input<Controls["collaboration"]>();
  readonly active = input<boolean>();
  readonly activeChange = output<boolean>();
  readonly local = signal(false);
  readonly failed = signal(false);
  readonly host = viewChild.required<ElementRef<HTMLElement>>("host");
  private readonly editor = new EditorHost();
  private canvas = inject(QubixContext);
  private ready = signal(false);
  private attempt = signal(0);
  retry() {
    this.attempt.update((x) => x + 1);
  }

  change = (value: boolean) => {
    this.local.set(value);
    this.activeChange.emit(value);
  };

  constructor() {
    afterNextRender(() => this.ready.set(true));
    effect((cleanup) => {
      this.attempt();

      if (!this.ready() || !(this.active() ?? this.local())) return;

      this.failed.set(false);

      const controls = {
        draggable: this.draggable(),
        placement: this.placement(),
        onSave: this.onSave(),
        onPublish: this.onPublish(),
        uploadFile: this.uploadFile(),
        collaboration: this.collaboration(),
        onActiveChange: this.change,
      };

      this.loading.set(true);
      this.canvas
        .connect(
          this.editor,
          this.host().nativeElement,
          controls,
          () => import("@qubix-editor/overlay"),
        )
        .catch(() => this.failed.set(true))
        .finally(() => this.loading.set(false));
      cleanup(() => this.canvas.detach());
    });
  }
}
