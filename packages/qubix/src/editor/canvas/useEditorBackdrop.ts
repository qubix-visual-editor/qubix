import { useLayoutEffect } from "react";

const markers = [
  "canvas",
  "drop-root",
  "drop-scope",
  "node-scope",
  "embedded-ui",
  "portals",
  "popover",
].map((name) => "data-qubix-" + name);
const launcher = "data-qubix-launcher";
const backdropGap = 16;
const selector = [...markers, launcher].map((name) => "[" + name + "]").join(",");

let fading: Element | undefined;

const scopes = new Set<string>();

// One backdrop for all active instances, so simultaneous editors never disable each other.
function mountBackdrop() {
  fading?.remove();
  fading = undefined;

  const svg = (name: "svg" | "rect" | "mask" | "path") =>
    document.createElementNS("http://www.w3.org/2000/svg", name);
  const layer = svg("svg");

  layer.setAttribute("aria-hidden", "true");
  layer.setAttribute("data-qubix-backdrop", "");
  layer.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147482999";

  const mask = svg("mask");

  mask.id = "qubix-editor-backdrop-mask";

  const surface = svg("rect");

  surface.setAttribute("width", "100%");
  surface.setAttribute("height", "100%");
  surface.setAttribute("fill", "white");

  const holes = svg("path");

  holes.setAttribute("fill", "black");
  mask.append(surface, holes);

  const shade = surface.cloneNode() as SVGRectElement;

  shade.setAttribute("fill", "black");
  shade.setAttribute("mask", "url(#" + mask.id + ")");
  layer.append(mask, shade);
  document.body.append(layer);

  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  layer.style.opacity = "0.6";

  if (!reduced) layer.animate?.([{ opacity: 0 }, { opacity: 0.6 }], 200);

  const blocked = new Set<Element>();

  let commonAncestors = new Set<Element>();
  let regions: Element[] = [];
  let frame = 0;

  function measure() {
    frame = 0;

    // Same winding for each cutout keeps overlapping portals transparent.
    const path = regions
      .map((node) => {
        const rect = node.getBoundingClientRect();

        if (rect.right <= rect.left || rect.bottom <= rect.top) return "";

        const left = Math.max(0, rect.left - backdropGap);
        const top = Math.max(0, rect.top - backdropGap);
        const right = Math.min(window.innerWidth, rect.right + backdropGap);
        const bottom = Math.min(window.innerHeight, rect.bottom + backdropGap);

        if (left >= right || top >= bottom) return "";

        return `M${left} ${top}H${right}V${bottom}H${left}Z`;
      })
      .join(" ");

    if (holes.getAttribute("d") !== path) holes.setAttribute("d", path);
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(measure);
  }

  const resize = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(schedule);

  function sync() {
    const roots = new Set<Element>();
    const ancestors = new Set<Element>();

    for (const node of document.querySelectorAll(selector)) {
      if (
        !node.hasAttribute(launcher) &&
        !markers.some((key) => scopes.has(node.getAttribute(key) ?? ""))
      )
        continue;

      const root =
        node.hasAttribute("data-qubix-drop-modal") || node.hasAttribute("data-qubix-drop-scope")
          ? (node.closest('[role="dialog"],dialog') ?? node)
          : node;

      roots.add(root);
    }

    for (const root of roots) {
      let parent = root.parentElement;

      while (parent && !roots.has(parent)) parent = parent.parentElement;

      if (parent) {
        roots.delete(root);

        continue;
      }

      parent = root.parentElement;

      while (parent && !ancestors.has(parent)) {
        ancestors.add(parent);
        parent = parent.parentElement;
      }
    }

    commonAncestors = ancestors;

    // Only inert sibling branches. Never alter an existing host-owned inert attribute.
    const next = new Set<Element>();

    for (const parent of ancestors) {
      if (parent === document.documentElement) continue;

      for (const child of parent.children) {
        if (child !== layer && !ancestors.has(child) && !roots.has(child)) next.add(child);
      }
    }

    for (const node of blocked) {
      if (next.has(node)) continue;

      node.removeAttribute("inert");
      blocked.delete(node);
    }

    for (const node of next) {
      if (node.hasAttribute("inert")) continue;

      node.setAttribute("inert", "");
      blocked.add(node);
    }

    regions = [...roots].filter(
      (node) => !node.matches("[data-qubix-embedded-ui], [data-qubix-portals]"),
    );
    resize?.disconnect();

    for (const node of regions) resize?.observe(node);
    cancelAnimationFrame(frame);
    measure();
  }

  // Native inert can retarget a click to an unblocked common ancestor.
  function blockOutside(event: Event) {
    if (!(event.target instanceof Element) || !commonAncestors.has(event.target)) return;

    event.preventDefault();
    event.stopPropagation();
  }

  const events = ["pointerdown", "click", "contextmenu"];

  for (const name of events) window.addEventListener(name, blockOutside, true);

  function onScroll(event: Event) {
    if (
      event.target instanceof Element &&
      event.target.closest("[data-qubix-portals], [data-qubix-popover]")
    )
      return;

    schedule();
  }

  const observer = new MutationObserver((records) => {
    let needsMeasure = false;

    for (const { target, type, attributeName } of records) {
      if (!(target instanceof Element)) continue;

      // The portal host stays interactive and its contents paint above the backdrop.
      if (attributeName !== "data-qubix-portals" && target.closest("[data-qubix-portals]"))
        continue;

      if (type === "attributes" || commonAncestors.has(target) || !target.closest(selector)) {
        sync();

        return;
      }

      needsMeasure = true;
    }

    if (needsMeasure) schedule();
  });

  observer.observe(document.body, {
    subtree: true,
    childList: true,
    attributeFilter: [...markers, launcher],
  });
  window.addEventListener("scroll", onScroll, true);
  window.addEventListener("resize", schedule);

  return {
    sync,
    close() {
      observer.disconnect();

      for (const name of events) window.removeEventListener(name, blockOutside, true);
      resize?.disconnect();
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);

      for (const node of blocked) node.removeAttribute("inert");

      const animation = !reduced && layer.animate?.([{ opacity: 0.6 }, { opacity: 0 }], 200);

      if (animation) {
        fading = layer;
        animation.onfinish = () => {
          layer.remove();

          if (fading === layer) fading = undefined;
        };
      } else layer.remove();
    },
  };
}

let backdrop: ReturnType<typeof mountBackdrop> | undefined;

export function useEditorBackdrop(scope: string) {
  useLayoutEffect(() => {
    scopes.add(scope);
    backdrop ??= mountBackdrop();
    backdrop.sync();

    return () => {
      scopes.delete(scope);

      if (scopes.size) backdrop?.sync();
      else {
        backdrop?.close();
        backdrop = undefined;
      }
    };
  }, [scope]);
}
