import { locate } from "../../qubix/src/document/canvas";

import type { PortableCatalog } from "../../qubix/src/catalog/portable";
import type { EditorCore, EditorPatch, Position } from "../../qubix/src/editor/core/types";
import type { PageConfig } from "../../qubix/src/validation";
import type { Operation } from "./operation";

export function requireBlock(page: PageConfig, id: string) {
  const match = locate(page, id);

  if (!match) {
    throw new Error("Missing block: " + id);
  }

  return match.block;
}

function checkProps(meta: PortableCatalog, type: string, props?: Record<string, unknown>) {
  if (!Object.hasOwn(meta.catalog, type)) {
    throw new Error("Unknown component: " + type);
  }

  for (const key of Object.keys(props ?? {})) {
    if (!Object.hasOwn(meta.catalog[type].props, key)) {
      throw new Error("Unknown property: " + type + "." + key);
    }
  }
}

type Resolve = (value: string) => string;

function position({ after, modalId }: Position, resolve: Resolve) {
  return { after: after && resolve(after), modalId: modalId && resolve(modalId) };
}

function insert(core: EditorCore, op: Extract<Operation, { op: "insert" }>, resolve: Resolve) {
  const target = position(op, resolve);

  if (!op.inside) {
    return core.insert(op.type, op.props, target);
  }

  if (op.after) {
    throw new Error("Specify either after or inside");
  }

  const created = core.drop(
    { type: "component", componentType: op.type },
    { side: "inside", id: resolve(op.inside), modalId: target.modalId },
  );

  if (typeof created === "string" && op.props) {
    const result = core.update(created, op.props);

    if (result !== true && result.error.code !== "unchanged") {
      return result;
    }
  }

  return created;
}

function drop(
  core: EditorCore,
  { item, target }: Extract<Operation, { op: "drop" }>,
  resolve: Resolve,
) {
  const source =
    item.type === "layer" ? { ...item, id: resolve(item.id), ids: item.ids.map(resolve) } : item;

  return core.drop(source, {
    ...target,
    id: target.id && resolve(target.id),
    modalId: target.modalId && resolve(target.modalId),
  });
}

export function execute(core: EditorCore, meta: PortableCatalog, op: Operation, resolve: Resolve) {
  const block = (id: string) => requireBlock(core.getConfig(), id);

  switch (op.op) {
    case "insert":
      checkProps(meta, op.type, op.props);

      return insert(core, op, resolve);
    case "paste":
      return core.paste(block(resolve(op.id)), position(op, resolve));
    case "drop":
      return drop(core, op, resolve);
    case "insertTemplate": {
      const section = meta.templates.find((t) => t.id === op.templateId && t.kind !== "page");

      if (!section) {
        throw new Error("Unknown section template");
      }

      return core.insertTemplate(
        { kind: "section", blocks: section.blocks },
        position(op, resolve),
      );
    }

    case "update":
    case "patch": {
      const id = resolve(op.id);
      const changes = op.op === "update" ? { props: op.props } : op.changes;

      checkProps(meta, block(id).type, changes.props);

      return core.patch(id, changes as EditorPatch);
    }

    case "patchMany": {
      const ids = op.ids.map(resolve);

      for (const id of ids) {
        checkProps(meta, block(id).type, op.changes.props);
      }

      return core.patchMany(ids, op.changes as EditorPatch);
    }

    case "duplicate":
    case "remove":
    case "ungroup":
    case "removeModal":
      return core[op.op](resolve(op.id));
    case "duplicateMany":
    case "removeMany":
    case "group":
      return core[op.op](op.ids.map(resolve));
    case "move":
      return core.move(resolve(op.id), op.direction);
    case "moveMany":
      return core.moveMany(op.ids.map(resolve), op.direction);
    case "toggleVisibility":
      return core.toggleVisibility(resolve(op.id), op.mode, op.ids?.map(resolve));

    case "rename":
    case "renameModal":
      return core[op.op](resolve(op.id), op.title);
    case "createModal":
      return core.createModal(op.title);
    case "saveVariable":
      return core.saveVariable({ name: op.name, value: op.value, original: op.original });
    case "removeVariable":
      return core.removeVariable(op.name);
  }
}
