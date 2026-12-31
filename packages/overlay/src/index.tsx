import { lazy, Suspense } from "react";
import { createRoot, type Root } from "react-dom/client";

import { AttachedEditor } from "../../qubix/src/editor/react/AttachedEditor";
import { slotTitles } from "../../qubix/src/lib/slotChildTitles";
import { withCatalogComponents } from "../../qubix/src/runtime/blockCatalog";

import type { QubixEditorProps } from "../../qubix/src/runtime/createQubix";
import type { PageState } from "../../qubix/src/runtime/prepareCatalog";
import type { QubixNode } from "../../qubix/src/validation";
import type { CollaborationProps } from "../../realtime-client/src/types";

const Collaboration = lazy(async () => ({
  default: (await import("../../realtime-client/src/index")).Collaboration,
}));

type Options = {
  page: PageState<QubixNode>;
  controls: Omit<QubixEditorProps, "collaboration"> & {
    collaboration?: Omit<CollaborationProps, "api">;
  };
};

export function registerEditor() {
  if (customElements.get("qubix-editor")) return;

  customElements.define(
    "qubix-editor",
    class extends HTMLElement {
      private root?: Root;
      private state?: Options;
      private catalog?: Options["page"]["options"]["catalog"];
      private decorated?: Options["page"]["options"]["catalog"];
      // React can render again before the native framework has flushed its inputs.
      // Keep the emitted snapshot current and ignore delayed echoes of older edits.
      private pending = new WeakSet<object>();
      set sessionOptions(value: Options) {
        const config = value.page.options.pageConfig;

        if (
          this.pending.has(config) &&
          this.state &&
          config !== this.state.page.options.pageConfig
        ) {
          this.pending.delete(config);

          return;
        }

        this.pending = new WeakSet();
        this.state = value;
        this.draw();
      }

      connectedCallback() {
        this.root ??= createRoot(this);
        this.draw();
      }

      disconnectedCallback() {
        this.root?.unmount();
        this.root = undefined;
        this.pending = new WeakSet();
      }

      private draw() {
        if (!this.root || !this.state) return;

        const { page, controls } = this.state;
        const { collaboration, ...props } = controls;

        // Only metadata crosses this boundary. The host owns the actual components.
        if (this.catalog !== page.options.catalog) {
          this.catalog = page.options.catalog;
          this.decorated = withCatalogComponents(
            this.catalog,
            Object.fromEntries(this.catalog.map((item) => [item.type, () => null])),
          );
        }

        const catalog = this.decorated!;

        const onChange: NonNullable<typeof page.options.onChange> = (config) => {
          if (!this.state) return;

          this.pending.add(config);

          const current = this.state.page;

          this.state = {
            ...this.state,
            page: { ...current, options: { ...current.options, pageConfig: config } },
          };
          this.draw();
          current.options.onChange?.(config);
        };
        const attached = {
          ...page,
          options: { ...page.options, catalog, onChange, titles: slotTitles(catalog) },
        };

        this.root.render(
          <AttachedEditor
            page={attached}
            {...props}
            active
            collaboration={
              collaboration
                ? (api) => (
                    <Suspense fallback={null}>
                      <Collaboration {...collaboration} api={api} />
                    </Suspense>
                  )
                : undefined
            }
          />,
        );
      }
    },
  );
}
