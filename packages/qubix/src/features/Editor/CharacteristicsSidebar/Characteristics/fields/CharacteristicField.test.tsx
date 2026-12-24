import { fireEvent, render, screen } from "@testing-library/react";
import { type ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";

import {
  EditorApiContext,
  type EditorApiContextValue,
  type EditorRuntime,
} from "@/shared/editorApiContext";
import { type QubixNode } from "@/validation";

import { type CharacteristicsContext, type CustomField, type LeafFieldConfig } from "../types";

import { CharacteristicField } from "./CharacteristicField";

function createContext(overrides: Partial<CharacteristicsContext> = {}): CharacteristicsContext {
  return {
    block: { id: "1", type: "banner", props: {} } as QubixNode,
    props: {},
    qubixMode: "desktop",
    getProp: vi.fn(),
    setProp: vi.fn(),
    changeFrame: vi.fn(),
    ...overrides,
  };
}

function renderWithEditorApi(
  ui: ReactElement,
  {
    uploadFile = vi.fn(async () => "https://cdn.example.com/file.png"),
    createQubixNode = vi.fn(
      (componentType: string) =>
        ({ id: "new", type: componentType, props: {}, layout: {} }) as QubixNode,
    ),
  }: {
    uploadFile?: (file: File) => Promise<string>;
    createQubixNode?: EditorRuntime["createQubixNode"];
  } = {},
) {
  const value: EditorApiContextValue = {
    runtime: {
      createQubixNode,
    } as EditorRuntime,
    persistence: {
      getConfig: async () => null,
      uploadFile,
    },
  };

  return {
    uploadFile,
    createQubixNode,
    ...render(<EditorApiContext.Provider value={value}>{ui}</EditorApiContext.Provider>),
  };
}

describe("CharacteristicField", () => {
  it("passes full custom render context with uploadFile and createBlock", () => {
    const setProp = vi.fn();
    const getProp = vi.fn(() => "375x211");
    const renderField = vi.fn(({ getProp: readProp, setProp: writeProp, qubixMode }) => (
      <button type="button" onClick={() => writeProp("aspect", "896x504")}>
        {String(readProp("aspect"))}:{qubixMode}
      </button>
    ));
    const field: CustomField = {
      type: "custom",
      label: "Aspect ratio",
      render: renderField,
    };

    const { uploadFile, createQubixNode } = renderWithEditorApi(
      <CharacteristicField
        field={field}
        ctx={createContext({
          qubixMode: "desktop",
          getProp,
          setProp,
        })}
      />,
    );

    expect(screen.getByRole("button")).toHaveTextContent("375x211:desktop");
    expect(renderField).toHaveBeenCalledWith(
      expect.objectContaining({
        qubixMode: "desktop",
        getProp,
        setProp,
        uploadFile,
        createBlock: createQubixNode,
      }),
    );

    fireEvent.click(screen.getByRole("button"));

    expect(setProp).toHaveBeenCalledWith("aspect", "896x504");
  });

  it("re-renders input value when ctx.props reference changes", () => {
    const field: LeafFieldConfig = {
      type: "input",
      key: "title",
      label: "Title",
      defaultValue: "",
    };

    const initialProps = { title: "Hello" } as Record<string, string>;

    const { rerender } = render(
      <CharacteristicField
        field={field}
        ctx={createContext({
          props: initialProps,
          getProp: (key, defaultValue) => initialProps[String(key)] ?? defaultValue,
        })}
      />,
    );

    expect(screen.getByRole("textbox")).toHaveValue("Hello");

    const nextProps = { title: "Hello", subtitle: "Added" } as Record<string, string>;

    rerender(
      <CharacteristicField
        field={field}
        ctx={createContext({
          props: nextProps,
          getProp: (key, defaultValue) => nextProps[String(key)] ?? defaultValue,
        })}
      />,
    );

    expect(screen.getByRole("textbox")).toHaveValue("Hello");
  });
});
