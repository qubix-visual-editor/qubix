import "../overlayTokens.css";
import "../inspectorHero.css";
import { t } from "@qubix-editor/locale";
import { useState, type ReactNode } from "react";

import { editDeviceValue } from "../../document/responsive";
import {
  getArrayElementSchema,
  getSchemaShape,
  isZodOptionalSchema,
} from "../../document/schema/schemaIntrospection";
import { resolveSetPropWriteValue } from "../../document/schema/setPropWriteValue";
import { getLayoutForMode, getValueForMode } from "../../integration/utils";
import { isDeviceTuple, type QubixNode } from "../../validation";

import { readFieldMetadata } from "./fieldMetadata";
import { LayoutFields, type Patch } from "./LayoutFields";
import { ListField } from "./ListField";
import { PropertyInput } from "./PropertyInput";

import styles from "../editor.module.css";

import type { EmbeddedEnvironment } from "../provider/context";

type Values = Record<string, unknown>;

function tupleValue(current: unknown, value: unknown, mode: "desktop" | "mobile") {
  const tuple = isDeviceTuple(current) ? current : undefined;
  return editDeviceValue(tuple, mode, value);
}

export default function PropertiesPanel({
  block,
  environment,
  onPatch,
}: {
  block: QubixNode;
  environment: EmbeddedEnvironment;
  onPatch: Patch;
}) {
  const [draft, setDraft] = useState<Values>({});
  const item = environment.resolvedCatalog.find(({ type }) => type === block.type);
  const mode = environment.mode ?? "desktop";

  if (!item) {
    return null;
  }

  function renderFields(
    schema: unknown,
    values: Values,
    write: (key: string, value: unknown) => void,
    root = false,
  ): ReactNode {
    const shape = getSchemaShape(schema);

    function getProp(key: string, fallback?: unknown, options?: { responsive?: boolean }) {
      const definition = readFieldMetadata(shape[key]);
      const responsive =
        options?.responsive ??
        Boolean(definition && "deviceTuple" in definition && definition.deviceTuple);
      const resolve = (current: unknown) =>
        responsive && Array.isArray(current) ? getValueForMode(current, mode) : current;
      return resolve(values[key]) ?? resolve(fallback);
    }

    function setProp(
      key: string,
      next: unknown,
      options?: { responsive?: boolean; defaultValue?: unknown; isOptional?: boolean },
    ) {
      const value = resolveSetPropWriteValue(next, options);
      write(key, options?.responsive ? tupleValue(values[key], value, mode) : value);
    }

    return Object.entries(shape).map(([key, definition]) => {
      const field = readFieldMetadata(definition);
      if (!field || field.visibility === false || (field.when && !field.when({ getProp }))) {
        return null;
      }

      const responsive = "deviceTuple" in field && field.deviceTuple;
      const fallback = "defaultValue" in field ? field.defaultValue : undefined;
      const defaultValue =
        responsive && Array.isArray(fallback) ? getValueForMode(fallback, mode) : fallback;
      const value = getProp(key, defaultValue, { responsive });
      const setValue = (next: unknown) =>
        setProp(key, next, {
          responsive,
          defaultValue,
          isOptional: isZodOptionalSchema(definition),
        });

      function nested(sub: unknown, current: unknown, change: (next: unknown) => void) {
        const objectValue = (current ?? {}) as Values;
        return renderFields(sub, objectValue, (nestedKey, nestedValue) =>
          change({ ...objectValue, [nestedKey]: nestedValue }),
        );
      }

      if (root && block.type === "richText" && key === "content") {
        return null;
      }

      function control() {
        if (!field) {
          return null;
        }

        if (field.type === "unwrapObject") {
          return nested(definition, value, setValue);
        }

        if (field.type === "list") {
          const sub = getArrayElementSchema(definition);
          const entries = Object.entries(getSchemaShape(sub));
          const defaults = Object.fromEntries(
            entries.map(([entryKey, entryDefinition]) => {
              const entryField = readFieldMetadata(entryDefinition);
              return [
                entryKey,
                entryField && "defaultValue" in entryField ? entryField.defaultValue : undefined,
              ];
            }),
          );
          const hasFields = entries.some(([, entryDefinition]) =>
            readFieldMetadata(entryDefinition),
          );
          return (
            <ListField
              field={field}
              environment={environment}
              value={value}
              onChange={setValue}
              create={
                field.createDefaultItem ?? (hasFields ? () => structuredClone(defaults) : undefined)
              }
              render={hasFields ? (row, change) => nested(sub, row, change) : undefined}
            />
          );
        }

        if (field.type === "custom") {
          return field.render({
            block,
            props: values,
            qubixMode: mode,
            getProp,
            setProp,
            changeFrame: (next) =>
              onPatch({ props: next.props, layout: next.layout, attrs: next.attrs }),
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

      return (
        <div key={key} className={styles.field}>
          {field.type === "unwrapObject" || field.type === "list" ? null : (
            <span>{field.label ?? key}</span>
          )}
          {control()}
          {root && key in draft ? <small role="alert">{t("embedded.invalid")}</small> : null}
        </div>
      );
    });
  }

  return (
    <div className={styles.inspector} data-inspector="" data-theme="light">
      <details open>
        <summary>{t("embedded.content")}</summary>
        <div className={styles.fields}>
          {renderFields(
            item.schema,
            { ...block.props, ...draft },
            (key, value) => {
              const valid = onPatch({ props: { [key]: value } });
              setDraft((previous) => {
                const next = { ...previous };
                if (valid) {
                  delete next[key];
                } else {
                  next[key] = value;
                }
                return next;
              });
            },
            true,
          )}
        </div>
      </details>
      <LayoutFields block={block} environment={environment} onPatch={onPatch} />
    </div>
  );
}
