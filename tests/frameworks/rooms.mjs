import assert from "node:assert/strict";

import { chromium } from "playwright-core";

const browser = await chromium.launch({ channel: "chrome", headless: true });

async function join(name) {
  const page = await browser.newPage({ viewport: { width: 1360, height: 900 } });

  page.setDefaultTimeout(15000);
  page.on("pageerror", (e) => console.error(name, e.message.slice(0, 250)));
  page.on("console", (msg) => {
    if (msg.type() === "error") console.error(name, msg.text().slice(0, 160));
  });
  await page.goto(new URL("/" + name + "/", process.env.QUBIX_DEMO_URL).href);
  await page.locator("[data-qubix-launcher]").click();
  await page.locator('.qx-status[data-status="online"]').waitFor();
  console.log(name, "online");

  return page;
}

async function edit(source, target, suffix) {
  await source.locator("[data-rich-text]").click();

  const content = source.locator(".ProseMirror[contenteditable=true]");

  await content.waitFor();
  await content.press("End");
  await source.keyboard.type(suffix);
  await source.locator("[data-text]").first().click({ force: true });
  await target.locator("[data-rich-text]").filter({ hasText: suffix }).waitFor();
  console.log("Synced", suffix);
}

try {
  const vue = await join("vue");
  const react = await join("react");

  await edit(vue, react, " from Vue");
  await vue.close();

  const svelte = await join("svelte");

  await svelte.locator("[data-rich-text]").filter({ hasText: "from Vue" }).waitFor();
  await edit(svelte, react, " from Svelte");
  await svelte.close();

  const angular = await join("angular");

  await angular.locator("[data-rich-text]").filter({ hasText: "from Vue" }).waitFor();
  await edit(angular, react, " from Angular");
  await edit(react, angular, " from React");

  for (const page of [angular, react]) {
    await page.getByTitle("Leave collaboration", { exact: true }).click();
    await page.locator(".qx-status").waitFor({ state: "detached" });
  }

  const next = await join("vue");

  assert.doesNotMatch(
    await next.locator("[data-rich-text]").innerText(),
    /from (Vue|Angular|Svelte|React)/,
  );
  console.log("New session restored the original page");
} finally {
  await browser.close();
}
