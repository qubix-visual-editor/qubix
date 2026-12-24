import { websiteDemoPageConfig } from "../features/editorDemo/demoPageConfig";
import { renderEditor, validateWebsiteEditorConfig } from "../features/editorDemo/websiteRuntime";

import "@qubix-editor/editor/editor.css";
import "./EditorDemo.css";

const demo = localStorage.getItem("demo_result");
const docValidationResult = validateWebsiteEditorConfig(
  demo ? JSON.parse(demo) : websiteDemoPageConfig,
);

export function EditorDemo() {
  if (!docValidationResult.success) {
    return null;
  }

  const editor = renderEditor({
    persistence: {
      getConfig: async () => new Promise((rs) => setTimeout(() => rs(docValidationResult.data))),
      uploadFile: async (file) => URL.createObjectURL(file),
      onSaveDraft: async (page) => localStorage.setItem("demo_draft", JSON.stringify(page)),
      onPublish: async (page) => localStorage.setItem("demo_result", JSON.stringify(page)),
    },
  });

  return <div className="doc-editor">{editor}</div>;
}
