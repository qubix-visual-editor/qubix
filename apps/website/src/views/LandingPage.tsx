import { useViewportDevice } from "../hooks/useViewportDevice";
import { websiteDemoPageConfig } from "../features/editorDemo/demoPageConfig";
import { renderPage, validateWebsitePageConfig } from "../features/editorDemo/websiteRuntime";

const pageValidationResult = validateWebsitePageConfig(websiteDemoPageConfig);

if (!pageValidationResult.success) {
  console.error("[LandingPage] page config validation failed", pageValidationResult.error);
}

export function LandingPage() {
  const viewportDevice = useViewportDevice();

  if (!pageValidationResult.success) {
    return null;
  }

  return renderPage(pageValidationResult.data, {
    mode: viewportDevice,
  });
}
