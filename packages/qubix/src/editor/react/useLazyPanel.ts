import { lazy, useState, type ComponentType } from "react";

// Keep React.lazy's cache on the owner of the Suspense boundary. When a
// failed editor is remounted, a rejected import can be requested again.
export function useLazyPanel<Props extends object>(
  load: () => Promise<{ default: ComponentType<Props> }>,
) {
  const [Panel] = useState(() => lazy(load));

  return Panel;
}
