export type SheetSnap = "half" | "expanded" | "closed";

export function sheetOffsets(frame: HTMLElement) {
  const height = frame.getBoundingClientRect().height;
  const style = getComputedStyle(frame);
  const full = Number.parseFloat(style.maxHeight) || height;
  const half = Number.parseFloat(style.minHeight) || height;

  return { expanded: height - full, half: height - half, closed: height };
}

const closeThresholdPx = 190;
const projectionMs = 140;

export function nearestSnap(offsets: Record<SheetSnap, number>, y: number, velocity: number) {
  if (offsets.closed - y < closeThresholdPx) return "closed";

  const projected = y + velocity * projectionMs;
  const points: SheetSnap[] = ["expanded", "half", "closed"];

  return points.reduce((best, point) =>
    Math.abs(projected - offsets[point]) < Math.abs(projected - offsets[best]) ? point : best,
  );
}
