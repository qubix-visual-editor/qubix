import { PageCanvas } from "./canvas.js";

import type { Controls } from "./types.js";

export class EditorHost {
  private element?: HTMLElement;
  private controls?: Controls;
  private generation = 0;
  async attach(
    host: HTMLElement,
    controls: Controls,
    sync: () => void,
    load: () => Promise<{ registerEditor: () => void }>,
  ) {
    this.detach();

    const ticket = this.generation;
    const module = await load().catch((error) => {
      if (ticket === this.generation) throw error;

      return undefined;
    });

    if (!module || ticket !== this.generation) return;

    module.registerEditor();
    this.controls = controls;
    this.element = host.ownerDocument.createElement("qubix-editor");
    sync();
    host.append(this.element);
  }

  update(page: object) {
    if (this.element)
      Object.assign(this.element, { sessionOptions: { page, controls: this.controls } });
  }

  get mounted() {
    return !!this.element;
  }

  detach() {
    this.generation++;

    const element = this.element;

    this.element = undefined;
    element?.remove();
    this.controls = undefined;
  }
}

// Keep the direct Canvas.attach API for adapters that own their editor host.
export class Canvas<C> extends PageCanvas<C> {
  private readonly host = new EditorHost();

  attach(
    element: HTMLElement,
    controls: Controls,
    load: () => Promise<{ registerEditor: () => void }>,
  ) {
    return this.connect(this.host, element, controls, load);
  }
}
