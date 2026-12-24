import { type ReactNode } from "react";

import { floatingChromeStyles } from "../../styles";

type PreviewToolbarAnchorProps = {
  children: ReactNode;
};

export function PreviewToolbarAnchor({ children }: PreviewToolbarAnchorProps) {
  return (
    <div className={floatingChromeStyles.anchorBottomCenter} data-editor-chrome>
      <div className={floatingChromeStyles.floatingToolbarWrapper}>{children}</div>
    </div>
  );
}
