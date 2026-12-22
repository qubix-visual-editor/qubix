import { Input, Switch } from "@heroui/react";

import { ColorField } from "../ui/ColorField";

import { AutoHeightTextArea } from "./AutoHeightTextArea";
import { LinkField } from "./LinkField";
import { SelectField } from "./SelectField";
import { UrlField } from "./UrlField";

import type { EditorFieldMetadata } from "../../schema/editorFields";
import type { EmbeddedEnvironment } from "../provider/context";

export function PropertyInput({
  field,
  value,
  onChange,
  upload,
  presets,
  environment,
  fallbackValue,
}: {
  field: EditorFieldMetadata;
  value: unknown;
  onChange: (value: unknown) => void;
  presets?: readonly string[];
  upload?: (file: File) => Promise<string>;
  environment: EmbeddedEnvironment;
  fallbackValue?: string;
}) {
  if (field.type === "color") {
    return (
      <ColorField
        value={String(value ?? "")}
        presets={field.presets ?? presets}
        onChange={onChange}
      />
    );
  }

  if (field.type === "select") {
    return (
      <SelectField field={field} value={value} fallbackValue={fallbackValue} onChange={onChange} />
    );
  }

  if (field.type === "switch") {
    return (
      <Switch size="sm" isSelected={Boolean(value)} onChange={(selected) => onChange(selected)}>
        <Switch.Content>
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
          {field.description}
        </Switch.Content>
      </Switch>
    );
  }

  if (field.type === "textarea") {
    return (
      <AutoHeightTextArea
        value={String(value ?? "")}
        minRows={field.minRows}
        maxRows={field.maxRows}
        placeholder={field.placeholder}
        onChange={onChange}
      />
    );
  }

  if (field.type === "url") {
    return <UrlField field={field} value={value} onChange={onChange} upload={upload} />;
  }

  if (field.type === "link") {
    return <LinkField field={field} value={value} onChange={onChange} environment={environment} />;
  }

  if (field.type !== "input") {
    return null;
  }

  if (field.inputType !== "number") {
    return (
      <AutoHeightTextArea
        value={String(value ?? "")}
        placeholder={field.placeholder}
        disabled={field.isDisabled}
        onChange={(raw) => {
          if (field.parse) {
            onChange(field.parse(raw));
            return;
          }
          onChange(raw);
        }}
      />
    );
  }

  return (
    <Input
      type="number"
      disabled={field.isDisabled}
      placeholder={field.placeholder}
      variant="secondary"
      fullWidth
      value={String(value ?? "")}
      onChange={(event) => {
        const raw = event.target.value;
        if (field.parse) {
          onChange(field.parse(raw));
          return;
        }
        onChange(raw === "" ? undefined : Number(raw));
      }}
    />
  );
}
