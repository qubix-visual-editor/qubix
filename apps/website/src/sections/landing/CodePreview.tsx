import { Braces, CodeXml } from "lucide-react";
import { useState } from "react";

const examples = {
  "Page.tsx": {
    icon: CodeXml,
    language: "React",
    code: (
      <>
        <span>{"<qubix.Page"}</span>
        {"\n  config={page}\n  onChange={setPage}\n>"}
        <span>{"\n  <qubix.Editor />\n</qubix.Page>"}</span>
      </>
    ),
  },
  "Core.ts": {
    icon: Braces,
    language: "Node.js",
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
  const [selected, setSelected] = useState<ExampleName>("Page.tsx");
  const example = examples[selected];

  return (
    <div className="code-preview">
      <div className="code-files" role="group" aria-label="Code example">
        {(Object.keys(examples) as ExampleName[]).map((name) => {
          const Icon = examples[name].icon;

          return (
            <button
              key={name}
              type="button"
              aria-pressed={selected === name}
              onClick={() => setSelected(name)}
            >
              <Icon size={16} />
              {name}
            </button>
          );
        })}
        <span>{example.language}</span>
      </div>

      <pre aria-live="polite">
        <code>{example.code}</code>
      </pre>
    </div>
  );
}
