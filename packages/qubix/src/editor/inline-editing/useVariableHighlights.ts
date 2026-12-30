import { useEffect } from "react";

import { missingPageVariables, variableToken } from "../../document/variables";

import type { PageConfig } from "../../validation";

const highlightName = "qubix-missing-variable";

function missingRanges(root: Element, missing: ReadonlyMap<string, number>) {
  const ranges: Range[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.nodeValue;

    if (!text?.includes("{{")) continue;

    for (const match of text.matchAll(variableToken)) {
      const [token, name] = match;

      if (!missing.has(name)) continue;

      const range = document.createRange();

      range.setStart(node, match.index);
      range.setEnd(node, match.index + token.length);
      ranges.push(range);
    }
  }

  return ranges;
}

function highlightCanvas(selector: string, missing: ReadonlyMap<string, number>) {
  const highlight = CSS.highlights.get(highlightName) ?? new Highlight();
  const ranges: Range[] = [];

  for (const root of document.querySelectorAll(selector)) {
    // Each outermost wrapper already includes its child blocks.
    if (root.parentElement?.closest(selector)) continue;

    ranges.push(...missingRanges(root, missing));
  }

  for (const range of ranges) highlight.add(range);
  CSS.highlights.set(highlightName, highlight);

  // The registry belongs to the document. Remove only this editor's ranges.
  return () => {
    for (const range of ranges) highlight.delete(range);

    if (!highlight.size) CSS.highlights.delete(highlightName);
  };
}

function affectsCanvas(record: MutationRecord, selector: string) {
  const target = record.target;
  const element = target instanceof Element ? target : target.parentElement;

  if (element?.closest(selector)) return true;

  for (const node of [...record.addedNodes, ...record.removedNodes]) {
    if (!(node instanceof Element)) continue;

    if (node.matches(selector) || node.querySelector(selector)) return true;
  }

  return false;
}

export function useVariableHighlights(page: PageConfig, scope: string) {
  useEffect(() => {
    if (typeof Highlight === "undefined" || !CSS.highlights) return;

    const missing = missingPageVariables(page);

    if (!missing.size) return;

    const selector = `[data-qubix-node-scope="${CSS.escape(scope)}"]`;

    let clear = highlightCanvas(selector, missing);

    // Modals and asynchronous custom blocks can mount outside the main canvas.
    const observer = new MutationObserver((records) => {
      if (!records.some((record) => affectsCanvas(record, selector))) return;

      clear();
      clear = highlightCanvas(selector, missing);
    });

    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributeFilter: ["data-qubix-node-scope"],
    });

    return () => {
      observer.disconnect();
      clear();
    };
  }, [page, scope]);
}
