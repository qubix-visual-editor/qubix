// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { DemoToken } from "../../sections/landing/DemoToken";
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

it("copies the exact displayed token and acknowledges the click", async () => {
  const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
  render(<DemoToken token="demo-project-token" />);
  expect(screen.getByText("Join live collaboration")).toBeTruthy();
  expect(screen.getByText("Copy the token")).toBeTruthy();
  expect(screen.getByText("Open the editor")).toBeTruthy();
  expect(screen.getByText("Paste it and Join")).toBeTruthy();
  fireEvent.click(screen.getByText("demo-project-token"));
  expect(write).toHaveBeenCalledWith("demo-project-token");
  expect(await screen.findByText("Copied")).toBeTruthy();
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
