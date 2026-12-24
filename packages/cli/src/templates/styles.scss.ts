import type { BlockField } from "../types.js";

function renderTextFieldStyles(field: BlockField): string {
  return `.${field.name} {
  margin: 0;
  font-size: 1.5rem;
  line-height: 1.25;
  font-weight: 600;
  color: #1a1a1a;

  @include qubix-desktop {
    font-size: 1.75rem;
  }
}
`;
}

function renderTextareaFieldStyles(field: BlockField): string {
  return `.${field.name} {
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.65;
  color: #5c5c5c;

  @include qubix-desktop {
    font-size: 0.9375rem;
  }
}
`;
}

function renderFieldStyles(field: BlockField): string {
  return field.type === "text" ? renderTextFieldStyles(field) : renderTextareaFieldStyles(field);
}

export function renderScssStylesTemplate(fields: BlockField[]): string {
  const fieldStyles = fields.map(renderFieldStyles).join("\n");

  return `@use "@qubix-editor/editor/integration/qubix-layout.scss" as *;
@use "@qubix-editor/editor/integration/qubix-responsive.scss" as *;

.root {
  @include qubix-layout-root();
  background: #f5f0e8;
  color: #1a1a1a;
}

.container {
  @include qubix-layout-container(100%, stretch);
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 3rem 1.5rem 4rem;

  @include qubix-desktop {
    padding: 4rem 2rem 5rem;
  }
}

${fieldStyles}`;
}
