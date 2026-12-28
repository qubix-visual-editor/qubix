import {
  createQubixNodeFactory,
  type DocumentCatalogItem,
} from "../../qubix/src/catalog/documentCatalog";
import { deserializeCatalog, type PortableCatalog } from "../../qubix/src/catalog/portable";
import { createPageConfigValidatorFromCatalog } from "../../qubix/src/catalog/validate";
import { createCoreSession } from "../../qubix/src/editor/core/createEditorCore";
import { slotTitles } from "../../qubix/src/lib/slotChildTitles";
import { affectedBlocks } from "./selection";
import { execute } from "./execute";

import type { PageConfig } from "../../qubix/src/validation";
import type { Operation } from "./operation";

function resultValue(value: ReturnType<typeof execute>) {
  if (typeof value !== "object" || Array.isArray(value)) {
    return value;
  }

  if ("error" in value) {
    if (value.error.code === "unchanged") {
      return "unchanged";
    }

    throw new Error(value.error.message);
  }

  return value.id;
}

function batchReferences() {
  const entries = new Map<string, string>();

  function resolve(value: string) {
    if (!value.startsWith("$")) {
      return value;
    }

    const id = entries.get(value.slice(1));

    if (!id) {
      throw new Error("Unresolved reference: " + value);
    }

    return id;
  }

  function register(name: string, id: ReturnType<typeof resultValue>) {
    if (typeof id !== "string" || entries.has(name)) {
      throw new Error("Invalid reference: " + name);
    }

    entries.set(name, id);
  }

  return { resolve, register, snapshot: () => Object.fromEntries(entries) };
}

function openCore(catalog: DocumentCatalogItem[], page: PageConfig) {
  const validateConfig = createPageConfigValidatorFromCatalog({ catalog });
  const parsed = validateConfig(page);

  // Keep an invalid snapshot so a later batch can repair it. The result is still validated.
  return createCoreSession(
    {
      pageConfig: parsed.success ? parsed.data : page,
      validateConfig,
      slotTitles: slotTitles(catalog),
      onChange: () => {},
      resolvedCatalog: catalog,
      createBlock: createQubixNodeFactory(catalog),
    },
    () => {},
  ).core;
}

// Reuse the room's schemas. Each batch starts from the latest synchronized page.
export function createBatchRunner(meta: PortableCatalog) {
  const catalog = deserializeCatalog(meta);

  return function runBatch(page: PageConfig, operations: Operation[]) {
    const core = openCore(catalog, page);
    const affected = new Set<string>();
    const refs = batchReferences();
    const results: ReturnType<typeof resultValue>[] = [];

    try {
      const result = core.batch(() => {
        for (const op of operations) {
          const value = resultValue(execute(core, meta, op, refs.resolve));

          if ("ref" in op && op.ref && value !== "unchanged") {
            refs.register(op.ref, value);
          }

          for (const id of affectedBlocks(op, value, refs.resolve, page, core.getConfig)) {
            affected.add(id);
          }

          results.push(value);
        }
      });

      if (result !== true) {
        throw new Error(result.error.message);
      }

      return { page: core.getConfig(), results, refs: refs.snapshot(), affected: [...affected] };
    } finally {
      core.dispose();
    }
  };
}
