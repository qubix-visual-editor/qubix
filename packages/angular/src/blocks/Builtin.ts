import { Directive, computed, input, type InputSignal } from "@angular/core";
import { type BlockProps, type Device } from "@qubix-editor/core/adapter";

import type { QubixRootProps } from "@qubix-editor/core/integration";

@Directive()
export abstract class Builtin {
  readonly rootProps: InputSignal<QubixRootProps> = input.required<QubixRootProps>();
  readonly blockProps = input.required<BlockProps>();
  readonly device = input.required<Device>();

  protected resolveView<T>(resolve: (props: BlockProps, mode: Device) => T) {
    return computed(() => resolve(this.blockProps(), this.device()));
  }
}
