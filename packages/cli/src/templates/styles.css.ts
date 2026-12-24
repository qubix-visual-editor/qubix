import type { BlockField } from "../types.js";

const DESKTOP_MIN_WIDTH = "1025px";

function renderTextFieldStyles(field: BlockField): string {
  return `.${field.name} {
  margin: 0;
  font-size: 1.5rem;
  line-height: 1.25;
  font-weight: 600;
  color: #1a1a1a;
}

@container qubix (min-width: ${DESKTOP_MIN_WIDTH}) {
  .${field.name} {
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
}

@container qubix (min-width: ${DESKTOP_MIN_WIDTH}) {
  .${field.name} {
    font-size: 0.9375rem;
  }
}
`;
}

function renderFieldStyles(field: BlockField): string {
  return field.type === "text" ? renderTextFieldStyles(field) : renderTextareaFieldStyles(field);
}

export function renderCssStylesTemplate(fields: BlockField[]): string {
  const fieldStyles = fields.map(renderFieldStyles).join("\n");

  return `.root {
  width: 100%;
  background: #f5f0e8;
  color: #1a1a1a;
}

.container {
  box-sizing: border-box;
  width: 100%;
  max-width: 64rem;
  margin-inline: auto;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 3rem 1.5rem 4rem;
}

@container qubix (min-width: ${DESKTOP_MIN_WIDTH}) {
  .container {
    padding: 4rem 2rem 5rem;
  }
}

${fieldStyles}`;
}
