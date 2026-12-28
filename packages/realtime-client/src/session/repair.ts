import type { Api } from "../types";

type Page = ReturnType<Api["getConfig"]>;
type Block = Page["blocks"][number] & { children?: Block[] };
type Issue = { path: PropertyKey[]; message: string };

export function describeIssues(page: Page, issues: Issue[]) {
  return issues.map((issue) => {
    let node: unknown = page;
    let blockId: string | undefined;

    for (const key of issue.path) {
      if (!node || typeof node !== "object" || !Object.hasOwn(node, key)) {
        break;
      }

      node = (node as Record<PropertyKey, unknown>)[key];

      if (
        typeof node === "object" &&
        node &&
        "id" in node &&
        typeof node.id === "string" &&
        "props" in node &&
        "layout" in node
      ) {
        blockId = node.id;
      }
    }

    return { blockId, path: issue.path.map(String).join("."), message: issue.message };
  });
}

function visit(page: Page, fn: (list: Block[], index: number, block: Block) => boolean) {
  function walk(list: Block[]): boolean {
    for (let index = 0; index < list.length; index++) {
      const block = list[index];

      if (fn(list, index, block) || (block.children && walk(block.children))) {
        return true;
      }
    }

    return false;
  }

  if (walk(page.blocks)) {
    return true;
  }

  for (const modal of Object.values(page.modals)) {
    if (walk(modal.blocks)) {
      return true;
    }
  }

  return false;
}

function affected(page: Page, ids: Set<string>) {
  const found: Block[] = [];

  visit(page, (_list, _index, block) => {
    if (ids.has(block.id)) {
      found.push(block);
    }

    return false;
  });

  return found;
}

function replaceBlock(page: Page, id: string, next: Block) {
  return visit(page, (list, index, block) => {
    if (block.id !== id) {
      return false;
    }

    list[index] = next;

    return true;
  });
}

function removeBlock(page: Page, id: string) {
  return visit(page, (list, index, block) => {
    if (block.id !== id) {
      return false;
    }

    list.splice(index, 1);

    return true;
  });
}

function parseObject(text: string) {
  const value = JSON.parse(text);

  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new SyntaxError();
  }

  return value as Record<string, unknown>;
}

function finish(
  draft: Page,
  validate: NonNullable<Api["validateRemote"]>,
  commit: (page: Page) => void,
) {
  // Persist the attempt so remaining errors can be fixed in a later step.
  commit(draft);

  const result = validate(draft);

  if (!result.success) {
    return result.error.issues.map((i) => i.path.join(".") + " " + i.message).join("\n");
  }
}

export function prepareRepair(
  page: Page,
  issues: Issue[],
  validate: NonNullable<Api["validateRemote"]>,
  commit: (page: Page) => void,
) {
  const errors = describeIssues(page, issues);

  const ids = new Set(errors.flatMap((e) => (e.blockId ? [e.blockId] : [])));

  const blocks = affected(page, ids).map((block) => structuredClone(block));

  const pageLevel = errors.some((error) => !error.blockId);

  return {
    errors,
    blocks,
    page: pageLevel ? structuredClone(page) : undefined,
    apply(values: Record<string, string>, document?: string) {
      if (document !== undefined) {
        const draft = parseObject(document) as Page;

        return finish(draft, validate, commit);
      }

      const draft = structuredClone(page);

      for (const block of blocks) {
        const next = parseObject(values[block.id]) as Block;

        if (!replaceBlock(draft, block.id, { ...next, id: block.id })) {
          throw new Error("Missing block: " + block.id);
        }
      }

      return finish(draft, validate, commit);
    },
    remove(id: string) {
      const draft = structuredClone(page);

      if (!removeBlock(draft, id)) {
        throw new Error("Missing block: " + id);
      }

      return finish(draft, validate, commit);
    },
  };
}

export type Repair = ReturnType<typeof prepareRepair>;
