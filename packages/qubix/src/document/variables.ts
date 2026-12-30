import { walkBlockTree } from "./blockTreeTraversal";

import type { PageConfig, QubixNode } from "../validation";

export const variableName = /^[\p{L}\p{M}\p{Nd}_.-]+$/u;

export const variableToken = /\{\{\s*([\p{L}\p{M}\p{Nd}_.-]+)\s*\}\}/gu;

type Variables = Record<string, string>;
type Counts = Map<string, number>;

function countMissing(value: unknown, vars: Variables, counts: Counts) {
  if (typeof value === "string") {
    for (const [, name] of value.matchAll(variableToken)) {
      if (Object.hasOwn(vars, name)) continue;

      counts.set(name, (counts.get(name) ?? 0) + 1);
    }

    return;
  }

  if (!value || typeof value !== "object") return;

  for (const child of Object.values(value)) countMissing(child, vars, counts);
}

export function missingVariables(value: unknown, vars: Variables = {}) {
  const counts: Counts = new Map();

  countMissing(value, vars, counts);

  return counts;
}

export function missingPageVariables(page: PageConfig) {
  const counts: Counts = new Map();
  const vars = page.vars ?? {};

  function scan(blocks: QubixNode[]) {
    walkBlockTree(blocks, ({ block }) => countMissing(block.props, vars, counts));
  }

  scan(page.blocks);

  for (const modal of Object.values(page.modals)) scan(modal.blocks);

  return counts;
}

type ReplaceToken = (token: string, name: string, html: boolean) => string;

// Lazily copy only changed lists, including responsive tuples and block children.
function mapList<T>(items: T[], transform: (item: T) => T): T[] {
  let result = items;

  items.forEach((item, index) => {
    const next = transform(item);

    if (next === item) return;

    if (result === items) result = items.slice();

    result[index] = next;
  });

  return result;
}

function replaceInValue(value: unknown, replace: ReplaceToken, html: boolean): unknown {
  if (typeof value === "string") {
    if (!value.includes("{{")) return value;

    return value.replace(variableToken, (token, name) => replace(token, name, html));
  }

  if (Array.isArray(value)) return mapList(value, (item) => replaceInValue(item, replace, false));

  if (value && typeof value === "object") return replaceInProps(value, replace);

  return value;
}

function replaceInProps(props: object, replace: ReplaceToken, richText = false) {
  let copy: Record<string, unknown> | undefined;

  for (const [key, value] of Object.entries(props)) {
    const next = replaceInValue(value, replace, richText && key === "content");

    if (next === value) continue;

    copy ??= { ...props };
    copy[key] = next;
  }

  return copy ?? props;
}

function replaceInPage<P extends PageConfig>(page: P, replace: ReplaceToken): P {
  function updateBlock(block: QubixNode): QubixNode {
    const props = block.props && replaceInProps(block.props, replace, block.type === "richText");
    const children = block.children && mapList(block.children, updateBlock);

    if (props === block.props && children === block.children) return block;

    if (children === block.children) return { ...block, props };

    return { ...block, props, children };
  }

  const blocks = mapList<QubixNode>(page.blocks, updateBlock);

  let modals = page.modals;

  for (const [id, modal] of Object.entries(page.modals)) {
    const updated = mapList<QubixNode>(modal.blocks, updateBlock);

    if (updated === modal.blocks) continue;

    if (modals === page.modals) modals = { ...modals };

    modals[id] = { ...modal, blocks: updated };
  }

  if (blocks === page.blocks && modals === page.modals) return page;

  return { ...page, blocks, modals };
}

function escapeHtml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function resolveVariables<P extends PageConfig>(page: P): P {
  const { vars } = page;

  if (!vars || !Object.keys(vars).length) return page;

  return replaceInPage(page, (token, name, html) => {
    if (!Object.hasOwn(vars, name)) return token;

    const value = vars[name];

    return html ? escapeHtml(value) : value;
  });
}

export function renameVariable(page: PageConfig, from: string, to: string) {
  const { vars } = page;

  if (!vars || !Object.hasOwn(vars, from)) return page;

  if (Object.hasOwn(vars, to) || !variableName.test(to)) return page;

  const updated = replaceInPage(page, (token, name) => {
    if (name !== from) return token;

    return token.replace(from, to);
  });
  const entries = Object.entries(vars).map(([name, value]) => [name === from ? to : name, value]);

  return { ...updated, vars: Object.fromEntries(entries) };
}

export type VariableDraft = { original?: string; name: string; value: string };

export function saveVariable(page: PageConfig, { original, name, value }: VariableDraft) {
  const updated = original && original !== name ? renameVariable(page, original, name) : page;

  return { ...updated, vars: { ...updated.vars, [name]: value } };
}

export function removeVariable(page: PageConfig, name: string) {
  const vars = { ...page.vars };

  delete vars[name];

  return { ...page, vars };
}
