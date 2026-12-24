import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  EditorApiContext,
  type EditorApiContextValue,
} from "../../../../../shared/editorApiContext";

import { FileUrlField } from "./ImageUrlField";

import type { ReactElement } from "react";

function renderWithEditorApi(
  ui: ReactElement,
  {
    uploadFile = vi.fn(async () => "https://cdn.example.com/file.png"),
  }: { uploadFile?: (file: File) => Promise<string> } = {},
) {
  const value: EditorApiContextValue = {
    runtime: null,
    persistence: {
      getConfig: async () => null,
      uploadFile,
    },
  };

  return {
    uploadFile,
    ...render(<EditorApiContext.Provider value={value}>{ui}</EditorApiContext.Provider>),
  };
}

describe("FileUrlField", () => {
  it("renders only URL input when accept is not provided", () => {
    renderWithEditorApi(<FileUrlField label="Asset URL" value="" onChange={vi.fn()} />);

    expect(screen.getByRole("textbox")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("uploads selected file through uploadFile when accept is provided", async () => {
    const onChange = vi.fn();
    const { uploadFile, container } = renderWithEditorApi(
      <FileUrlField label="Asset URL" value="" accept={["image/*"]} onChange={onChange} />,
    );

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement | null;
    expect(fileInput).toBeTruthy();
    if (!fileInput) return;

    const file = new File(["demo"], "demo.png", { type: "image/png" });
    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(uploadFile).toHaveBeenCalledWith(file);
      expect(onChange).toHaveBeenCalledWith("https://cdn.example.com/file.png");
    });
  });
});
