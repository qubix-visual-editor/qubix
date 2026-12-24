import clsx from "clsx";
import { useUnit } from "effector-react";
import { createContext, useContext, type ComponentPropsWithoutRef, type ReactNode } from "react";

import { QubixDeviceProvider } from "@/integration";
import { PREVIEW_DEVICE_ATTR } from "@/integration/qubixViewport";

import { $mode, type Mode } from "../../models";

const PreviewViewportModeContext = createContext<Mode | null>(null);

type PreviewViewportProps = Omit<ComponentPropsWithoutRef<"div">, "children"> & {
  mode: Mode;
  children: ReactNode;
};

export function PreviewViewport({ mode, className, children, ...props }: PreviewViewportProps) {
  return (
    <PreviewViewportModeContext.Provider value={mode}>
      <QubixDeviceProvider device={mode}>
        <div className={clsx(className)} {...props} {...{ [PREVIEW_DEVICE_ATTR]: mode }}>
          {children}
        </div>
      </QubixDeviceProvider>
    </PreviewViewportModeContext.Provider>
  );
}

export function usePreviewEditorMode(): Mode {
  const viewportMode = useContext(PreviewViewportModeContext);
  const globalMode = useUnit($mode);

  return viewportMode ?? globalMode;
}

export function usePreviewDeviceMode(): Mode {
  return usePreviewEditorMode();
}
