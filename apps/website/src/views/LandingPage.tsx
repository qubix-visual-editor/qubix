import { useRef } from "react";

import { websiteDemoPageConfig, type WebsitePage } from "../features/editorDemo/demoPageConfig";
import { EditorTour } from "../features/editorDemo/EditorTour";
import {
  LaunchDemoContext,
  SharedDemoContext,
  useDemoSession,
} from "../features/editorDemo/useDemoSession";
import { createWebsiteCollaboration } from "../features/editorDemo/WebsiteCollaboration";
import { qubix } from "../features/editorDemo/websiteRuntime";

import "./landing.css";

const initial = qubix.validateConfig(websiteDemoPageConfig);
const websiteCollaboration = initial.success ? createWebsiteCollaboration(initial.data) : undefined;

export function LandingPage({ canEdit }: { canEdit: boolean }) {
  if (!initial.success) return <p role="alert">Invalid demo page configuration</p>;

  if (!canEdit) {
    return (
      <div className="landing">
        <qubix.Page config={initial.data} />
      </div>
    );
  }

  return <EditableLanding original={initial.data} />;
}

function EditableLanding({ original }: { original: WebsitePage }) {
  const container = useRef<HTMLDivElement>(null);
  const demo = useDemoSession(original);

  return (
    <LaunchDemoContext.Provider value={demo.launch}>
      <SharedDemoContext.Provider
        value={
          websiteCollaboration && !demo.editing && demo.stage !== "tour" ? demo.launchShared : null
        }
      >
        <div ref={container} className="landing" data-stage={demo.stage}>
          <qubix.Page
            config={demo.page}
            actions={{ launchDemo: demo.launch }}
            onChange={demo.updateDraft}
          >
            {demo.stage !== "idle" && (
              // Qubix retains undo history across closes. Remount to isolate each demo.
              <qubix.Editor
                key={demo.editing ? "session" : "launcher"}
                active={demo.editing}
                onActiveChange={demo.changeEditorState}
                uploadFile={demo.uploadFile}
                draggable
                collaboration={demo.shared ? websiteCollaboration : undefined}
              />
            )}
          </qubix.Page>

          {demo.stage === "tour" && (
            <EditorTour container={container} onDismiss={demo.dismissTour} />
          )}
        </div>
      </SharedDemoContext.Provider>
    </LaunchDemoContext.Provider>
  );
}
