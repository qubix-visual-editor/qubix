// One rectangle per line keeps the gaps of wrapped links transparent.
export function positionLinkHint(layer: HTMLElement, link: Element | null) {
  const tone = link && getComputedStyle(link).getPropertyValue("--qubix-link-tone");
  const rects = tone && link ? Array.from(link.getClientRects()) : [];
  const first = rects[0];

  while (layer.childElementCount > rects.length) layer.lastElementChild?.remove();

  if (!first || !link || !tone) {
    layer.removeAttribute("data-href");

    return;
  }

  layer.style.setProperty("--qubix-link-tone", tone);
  rects.forEach((rect, index) => {
    const box = layer.children[index] ?? layer.appendChild(document.createElement("span"));
    const { left, top, width, height } = rect;

    (box as HTMLElement).style.cssText =
      `left:${left}px;top:${top}px;width:${width}px;height:${height}px`;
  });

  layer.dataset.href = link.getAttribute("href") ?? "";
  layer.style.setProperty(
    "--hint-left",
    `clamp(4px, ${first.left}px, 100vw - min(20rem, 70vw) - 4px)`,
  );
  layer.style.setProperty(
    "--hint-top",
    `${first.top >= 30 ? first.top - 29 : Math.max(4, first.top + 4)}px`,
  );
}
