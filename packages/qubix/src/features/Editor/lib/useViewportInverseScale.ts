import { useViewport } from "@xyflow/react";

/** Counter-scale so chrome under the React Flow viewport stays constant screen size. */
export function useViewportInverseScale() {
  const { zoom } = useViewport();
  const safeZoom = zoom > 0 ? zoom : 1;

  return { zoom: safeZoom, inverseScale: Math.min(1 / safeZoom, 3) };
}
