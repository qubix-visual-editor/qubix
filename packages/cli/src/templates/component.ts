import type { BlockField, StyleVariant } from "../types.js";

function renderStylesImport(blockName: string, style: StyleVariant): string {
  if (style === "tailwind") {
    return "";
  }

  const extension = style === "scss" ? "scss" : "css";

  return `import styles from "./${blockName}.module.${extension}";\n`;
}

function renderFieldElement(field: BlockField, style: StyleVariant): string {
  const Tag = field.type === "text" ? "h2" : "p";

  if (style === "tailwind") {
    const className =
      field.type === "text"
        ? '"text-2xl font-semibold leading-tight text-neutral-900 lg:text-3xl"'
        : '"text-sm leading-relaxed text-neutral-600 lg:text-base"';

    return `        <${Tag} className={${className}} data-editable-text="${field.name}">
          {${field.name}}
        </${Tag}>`;
  }

  return `        <${Tag} className={styles.${field.name}} data-editable-text="${field.name}">
          {${field.name}}
        </${Tag}>`;
}

function renderDestructuredProps(fields: BlockField[]): string {
  return fields.map((field) => field.name).join(",\n  ");
}

function renderDeviceImports(style: StyleVariant): string {
  if (style === "tailwind") {
    return `import {
  getQubixRootProps,
  responsiveClass,
  useDevice,
} from "@qubix-editor/editor/integration";`;
  }

  return `import { getQubixRootProps } from "@qubix-editor/editor/integration";`;
}

function renderDeviceHook(style: StyleVariant): string {
  if (style === "tailwind") {
    return `  const mode = useDevice();
`;
  }

  return "";
}

function renderRootElement(style: StyleVariant): string {
  if (style === "tailwind") {
    return `    <div
      {...rootProps}
      className={clsx(
        responsiveClass(mode, {
          base: "bg-[#f5f0e8] text-neutral-900",
        }),
        className,
      )}
      data-layout-mode={mode}
      onClick={onClick}
    >`;
  }

  return `    <div
      {...rootProps}
      className={clsx(styles.root, className)}
      onClick={onClick}
    >`;
}

function renderContainerElement(style: StyleVariant): string {
  if (style === "tailwind") {
    return `      <div
        className={responsiveClass(mode, {
          base: "mx-auto flex w-full max-w-5xl flex-col gap-4",
          mobile: "px-6 py-12",
          desktop: "px-8 py-16",
        })}
      >`;
  }

  return `      <div className={styles.container}>`;
}

export function renderComponentTemplate(
  blockName: string,
  nodeType: string,
  fields: BlockField[],
  style: StyleVariant,
): string {
  const propsTypeName = `${blockName}Props`;
  const stylesImport = renderStylesImport(blockName, style);
  const fieldElements = fields.map((field) => renderFieldElement(field, style)).join("\n");
  const deviceImports = renderDeviceImports(style);
  const deviceHook = renderDeviceHook(style);
  const rootElement = renderRootElement(style);
  const containerElement = renderContainerElement(style);

  return `import clsx from "clsx";
import type { MouseEventHandler } from "react";
${deviceImports}
import type { DeviceLayout } from "@qubix-editor/editor/schema";

import type { ${propsTypeName} } from "./${blockName}.config";
${stylesImport}
type ${blockName}ComponentProps = ${propsTypeName} & {
  layout?: DeviceLayout;
  className?: string;
  onClick?: MouseEventHandler<HTMLDivElement>;
};

export function ${blockName}({
  ${renderDestructuredProps(fields)},
  layout,
  className,
  onClick,
}: ${blockName}ComponentProps) {
${deviceHook}  const rootProps = getQubixRootProps(layout, { type: "${nodeType}" });

  return (
${rootElement}
${containerElement}
${fieldElements}
      </div>
    </div>
  );
}
`;
}
