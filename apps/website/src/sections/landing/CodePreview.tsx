import { useState } from "react";

const examples = {
  React: {
    code: (
      <>
        <span>{"<qubix.Page"}</span>
        {"\n  config={page}\n  onChange={setPage}\n>"}
        <span>{"\n  <qubix.Editor />\n</qubix.Page>"}</span>
      </>
    ),
  },
  Vue: {
    code: (
      <span>{`<Page v-model:config="page">
  <Editor />
</Page>`}</span>
    ),
  },
  Angular: {
    code: (
      <span>{`<qubix-page
  [runtime]="qubix"
  [(config)]="page">
  <qubix-editor-controls />
</qubix-page>`}</span>
    ),
  },
  Svelte: {
    code: (
      <span>{`<Page {config}
  onChange={(page) => config = page}>
  <Editor />
</Page>`}</span>
    ),
  },
  "Node.js": {
    code: (
      <>
        <b>const</b>
        {" core =\n  "}
        <span>createEditorCore</span>
        {"({\n    catalog, config\n  })\n"}
        {"core."}
        <span>insert</span>
        {"("}
        <em>"hero"</em>
        {")\ncore."}
        <span>undo</span>
        {"()"}
      </>
    ),
  },
};

type ExampleName = keyof typeof examples;

export function CodePreview() {
  const [selected, setSelected] = useState<ExampleName>("React");
  const example = examples[selected];

  return (
    <div className="code-preview">
      <div className="code-files" role="group" aria-label="Code example">
        {(Object.keys(examples) as ExampleName[]).map((name) => {
          return (
            <button
              key={name}
              type="button"
              aria-pressed={selected === name}
              onClick={() => setSelected(name)}
            >
              {name}
            </button>
          );
        })}
      </div>

      <pre aria-live="polite">
        <code>{example.code}</code>
      </pre>
    </div>
  );
}
