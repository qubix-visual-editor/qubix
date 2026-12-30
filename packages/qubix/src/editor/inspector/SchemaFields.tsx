import { t } from "@qubix-editor/locale";

import { getArrayElementSchema } from "../../document/schema/schemaIntrospection";
import { getLayoutForMode } from "../../integration/utils";
import { variableWarning } from "../ui/variableWarning";

import { fieldValues, listDefaults, type FieldAccess, type Values } from "./fieldValues";
import { ListField } from "./ListField";
import { PropertyInput } from "./PropertyInput";

import styles from "../editor.module.css";

import type { Patch } from "./LayoutFields";
import type { CustomFieldRenderer } from "../../runtime/customFields";
import type { EditorFieldMetadata } from "../../schema/editorFields";
import type { QubixNode } from "../../validation";
import type { EmbeddedEnvironment } from "../provider/context";

type FieldContext = {
  renderers?: Record<string, CustomFieldRenderer>;
  prefix?: string;
  block: QubixNode;
  environment: EmbeddedEnvironment;
  onPatch: Patch;
};

type Props = FieldContext & {
  schema: unknown;
  values: Values;
  write: (key: string, value: unknown) => void;
  draft?: Values;
};

export function SchemaFields({ schema, values, write, draft, ...context }: Props) {
  const mode = context.environment.mode ?? "desktop";
  const access = fieldValues(schema, values, mode, write);

  return access.fields.map(({ name: key, definition, field }) => {
    if (
      !field ||
      field.visibility === false ||
      (field.when && !field.when({ getProp: access.getProp }))
    )
      return null;

    const path = context.prefix ? context.prefix + "." + key : key;
    const renderer =
      context.renderers && Object.hasOwn(context.renderers, path)
        ? context.renderers[path]
        : undefined;

    if (field.type === "custom" && !renderer) return null;

    const warning = variableWarning(values[key], context.environment.pageConfig?.vars);
    const inlineOnly = draft && context.block.type === "richText" && key === "content";

    if (inlineOnly && !warning) return null;

    const showLabel = field.type !== "unwrapObject" && field.type !== "list";

    return (
      <div key={key} className={styles.field} data-variable-error={warning ? "" : undefined}>
        {!inlineOnly && (
          <>
            {showLabel && <span>{field.label ?? key}</span>}
            <FieldControl
              context={context}
              path={path}
              renderer={renderer}
              access={access}
              name={key}
              field={field}
              definition={definition}
            />
            {draft && key in draft && <small role="alert">{t("embedded.invalid")}</small>}
          </>
        )}
        {warning && <small role="alert">{warning}</small>}
      </div>
    );
  });
}

type ControlProps = {
  path: string;
  renderer?: CustomFieldRenderer;
  context: FieldContext;
  access: FieldAccess;
  name: string;
  field: EditorFieldMetadata;
  definition: unknown;
};

function FieldControl({ path, renderer, context, access, name, field, definition }: ControlProps) {
  const { block, environment, onPatch } = context;
  const { values, mode, getProp, setProp } = access;
  const { value, setValue } = access.bind(name, field);

  function nested(schema: unknown, current: unknown, change: (next: unknown) => void) {
    const objectValue = (current ?? {}) as Values;

    return (
      <SchemaFields
        schema={schema}
        values={objectValue}
        {...context}
        prefix={path}
        write={(key, value) => change({ ...objectValue, [key]: value })}
      />
    );
  }

  if (field.type === "unwrapObject") {
    return nested(definition, value, setValue);
  }

  if (field.type === "list") {
    const sub = getArrayElementSchema(definition);
    const createItem = listDefaults(sub);

    return (
      <ListField
        field={field}
        environment={environment}
        value={value}
        onChange={setValue}
        create={field.createDefaultItem ?? createItem}
        render={createItem ? (row, change) => nested(sub, row, change) : undefined}
      />
    );
  }

  if (field.type === "custom") {
    return renderer?.({
      name,
      path,
      value,
      setValue,
      block,
      props: values,
      qubixMode: mode,
      getProp,
      setProp,
      changeFrame: (next) => onPatch({ props: next.props, layout: next.layout, attrs: next.attrs }),
      uploadFile: environment.persistence?.uploadFile,
      createBlock: environment.createBlock,
    });
  }

  return (
    <PropertyInput
      field={field}
      value={value}
      onChange={setValue}
      presets={environment.colorPresets}
      upload={environment.persistence?.uploadFile}
      environment={environment}
      fallbackValue={getLayoutForMode(block.layout, mode).alignment ?? "left"}
    />
  );
}
