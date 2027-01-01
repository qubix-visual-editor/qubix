// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SharedDemoContext, useDemoSession } from "./useDemoSession";
import { websiteDemoPageConfig } from "./demoPageConfig";
import { renderHook, act } from "@testing-library/react";
import { version } from "../../../../../packages/react/package.json";
import { qubix } from "./websiteRuntime";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it("opens a Qubix modal from a landing button and closes it with Escape or the close button", () => {
  const block = qubix.createBlock("landingIntro", {
    props: { buttons: [{ label: "Show help", href: { href: "modal://help" }, style: "primary" }] },
  });
  const help = qubix.createBlock("text", { props: { text: "Welcome inside" } });
  const config = {
    version: "1.0.0",
    blocks: [block],
    modals: { help: { title: "Help", width: 400 as const, blocks: [help] } },
  };

  render(<qubix.Page config={config} />);

  const open = screen.getByText("Show help");

  fireEvent.click(open);

  const dialog = screen.getByRole("dialog", { name: "Help" });

  expect(dialog.style.width).toBe("400px");
  expect(dialog.textContent).toContain("Welcome inside");
  fireEvent.keyDown(window, { key: "Escape" });
  expect(screen.queryByRole("dialog")).toBeNull();
  fireEvent.click(open);
  fireEvent.click(screen.getByLabelText("Close dialog"));
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("offers one-click shared editing only when configured and shows the installed version", () => {
  const launch = vi.fn();
  const page = <qubix.Page config={websiteDemoPageConfig} />;
  const view = render(page);

  expect(screen.queryByText("Edit together")).toBeNull();
  expect(screen.getByText("v" + version).getAttribute("href")).toContain(
    "npmjs.com/package/@qubix-editor/react",
  );
  view.rerender(<SharedDemoContext.Provider value={launch}>{page}</SharedDemoContext.Provider>);
  fireEvent.click(screen.getByText("Edit together"));
  expect(launch).toHaveBeenCalledOnce();
});

it("keeps the demo, install command and package link in sync", () => {
  render(<qubix.Page config={websiteDemoPageConfig} />);

  const picker = within(screen.getByRole("group", { name: "Choose a framework" }));

  for (const name of ["React", "Vue", "Angular"]) {
    const button = picker.getByRole("button", { name });
    const adapter = name.toLowerCase();

    fireEvent.click(button);
    expect(button.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText(`Open ${name} demo →`).getAttribute("href")).toBe(`/${adapter}/`);
    expect(screen.getByText(`npm install @qubix-editor/${adapter} zod@^4.1.5`)).toBeTruthy();
    expect(screen.getByTitle("Adapter version").getAttribute("href")).toBe(
      `https://www.npmjs.com/package/@qubix-editor/${adapter}`,
    );
  }
});

it("bypasses the tour only for shared editing and resets on close", () => {
  const { result } = renderHook(() => useDemoSession(websiteDemoPageConfig));

  act(() => result.current.launch());
  expect(result.current.stage).toBe("tour");
  act(() => result.current.dismissTour());
  act(() => result.current.launchShared());
  act(() => result.current.updateDraft(websiteDemoPageConfig));
  expect(result.current.shared).toBe(true);
  act(() => result.current.changeEditorState(false));
  act(() => result.current.launch());
  expect(result.current.editing).toBe(true);
  expect(result.current.shared).toBeFalsy();
});

it("links Free to setup and opens separate subscription requests for Pro and Personal", () => {
  const block = qubix.createBlock("landingPricing");

  render(<qubix.Page config={{ version: "1.0.0", blocks: [block], modals: {} }} />);

  const href = (name: string) => screen.getByRole("link", { name }).getAttribute("href");

  expect(href("Get started with Free")).toBe(
    "https://docs.qubix-editor.dev/self-hosted/setup.html",
  );

  for (const plan of ["Pro", "Personal"]) {
    expect(href(`Contact us about ${plan}`)).toBe(
      `mailto:hello@qubix-editor.dev?subject=Qubix%20${plan}%20subscription`,
    );
  }

  expect(href("hello@qubix-editor.dev")).toBe("mailto:hello@qubix-editor.dev");
});
