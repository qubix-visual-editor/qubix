import { DemoPage } from "../../../shared/DemoPage";
import { pageStorage } from "../../../shared/pageStorage";
import { websiteDemoPageConfig } from "../features/editorDemo/demoPageConfig";
import { qubix } from "../features/editorDemo/websiteRuntime";

const storage = pageStorage<typeof websiteDemoPageConfig>(
  "demo_draft_v2",
  "demo_result_v2",
  qubix.validateConfig,
);

const initial = qubix.validateConfig(websiteDemoPageConfig);

export function LandingPage({ canEdit }: { canEdit: boolean }) {
  if (!initial.success) return <p role="alert">Invalid demo page configuration</p>;

  return (
    <DemoPage
      canEdit={canEdit}
      initial={initial.data}
      storage={storage}
      qubix={qubix}
      className=""
    />
  );
}
