import { strict as assert } from "node:assert";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { resolve, extname } from "node:path";

import { chromium } from "playwright-core";

let transferred;

const browser = await chromium.launch({ channel: "chrome", headless: true });

try {
  const website = process.argv[2];
  const targets = ["vue", "angular"];

  if (website) targets.push("website");

  for (const framework of targets) {
    const root = framework === "website" ? website : resolve(framework, "dist");
    const server = createServer(async (req, res) => {
      const path = resolve(root, "." + (req.url === "/" ? "/index.html" : req.url));

      if (req.url === "/photo.svg") {
        res.writeHead(200, { "content-type": "image/svg+xml" });

        return res.end('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="32"/>');
      }

      if (req.url === "/favicon.ico") return res.writeHead(204).end();

      if (!path.startsWith(root + "/")) return res.writeHead(403).end();

      try {
        const data = await readFile(path);

        res
          .writeHead(200, {
            "content-type":
              { ".js": "text/javascript", ".css": "text/css", ".html": "text/html" }[
                extname(path)
              ] || "application/octet-stream",
          })
          .end(data);
      } catch {
        res.writeHead(404).end();
      }
    });

    await new Promise((done) => server.listen(0, "127.0.0.1", done));

    const page = await browser.newPage({ viewport: { width: 1360, height: 840 } });
    const errors = [];

    page.setDefaultTimeout(4500);
    page.on("pageerror", (error) => {
      errors.push(error.message);
      console.error(framework, error.stack?.slice(0, 600));
    });
    page.on("console", (msg) => {
      if (msg.type() === "error") console.error(framework, msg.text().slice(0, 380));
    });

    try {
      if (framework === "website") {
        for (const name of ["react", "vue", "angular"]) {
          await page.goto(`http://127.0.0.1:${server.address().port}/${name}/index.html`);
          await page.locator("[data-qubix-launcher]").waitFor();
          await page.locator("[data-rich-text] strong").waitFor();
          assert.equal(
            (await page.locator('[aria-current="page"]').innerText()).toLowerCase(),
            name,
          );
          assert.deepEqual(errors, []);
          console.log(name, "website demo OK");
        }

        continue;
      }

      await page.goto("http://127.0.0.1:" + server.address().port + "/published/index.html");
      await page.getByText("Published page", { exact: true }).waitFor();
      assert.equal(await page.locator("[data-qubix-launcher], qubix-editor").count(), 0);
      assert.deepEqual(errors, []);

      if (transferred) {
        await page.addInitScript((page) => {
          window.importedPage = page;
        }, transferred);
      }

      await page.goto("http://127.0.0.1:" + server.address().port);
      await page.addStyleTag({
        content:
          "main{display:block;padding:120px 0 0 100px} [data-text]{margin-bottom:120px!important}",
      });
      await page.locator("[data-rich-text] strong").waitFor();
      assert.equal(
        await page
          .locator(".qubix-layout-root")
          .first()
          .evaluate((el) => getComputedStyle(el).display),
        "flex",
      );
      assert.equal(await page.evaluate(() => !!customElements.get("qubix-editor")), false);

      if (transferred) {
        assert.match(await page.locator("[data-rich-text]").innerText(), /native/);
        console.log(framework, "loaded published Vue document");
      }

      const photos = page.locator(".qubix-native-image");
      const gallery = page.locator('[data-type="box"] [data-type="box"] > .qubix-layout-container');
      const text = page.locator("[data-text]").first();

      assert.equal(await photos.count(), 2);
      assert.equal(await photos.first().evaluate((el) => !!el.closest("a")), false);
      assert.equal(await photos.first().getAttribute("width"), "64");
      assert.equal(await photos.first().getAttribute("height"), "32");
      assert.equal(await photos.last().evaluate((el) => el.closest("a").target), "_blank");
      assert.equal(await gallery.evaluate((el) => getComputedStyle(el).display), "grid");
      assert.equal(await text.evaluate((el) => getComputedStyle(el).textAlign), "left");
      assert.equal(await photos.first().evaluate((el) => el.style.objectFit), "contain");

      const border = () =>
        page
          .locator('[data-type="box"]')
          .first()
          .evaluate((node) => node.style.borderTopWidth);

      assert.equal(await border(), "2px");
      await page.setViewportSize({ width: 720, height: 840 });
      await page.waitForFunction(
        () => document.querySelector('[data-type="box"]').style.borderTopWidth === "4px",
      );
      assert.equal(
        await gallery.evaluate((el) => getComputedStyle(el).flexDirection),
        "row-reverse",
      );
      assert.equal(await text.evaluate((el) => getComputedStyle(el).textAlign), "right");
      assert.equal(await photos.first().evaluate((el) => el.style.objectFit), "cover");
      console.log(framework, "responsive Box, Text and Image OK");
      await page.setViewportSize({ width: 1360, height: 840 });
      await page.waitForFunction(
        () => document.querySelector('[data-type="box"]').style.borderTopWidth === "2px",
      );
      await page.getByText("Open", { exact: true }).first().click();
      await page.getByText("Buy", { exact: true }).click();
      assert.equal(await page.locator("body").getAttribute("data-calls"), "1");
      await page.getByText("Close", { exact: true }).click();
      await page.locator("aside").waitFor({ state: "detached" });
      console.log(framework, "modal and actions OK");
      await page.locator("[data-qubix-launcher]").click();
      await page.locator("[data-qubix-embedded-ui]").waitFor({ state: "attached" });
      await page.locator("[data-rich-text] strong").click();

      const content = page.locator(".ProseMirror[contenteditable=true]");

      await content.waitFor();
      await content.press("End");

      const suffix = transferred ? " angular" : " native";

      await page.keyboard.type(suffix);
      await page
        .locator("[data-text]")
        .first()
        .click({ position: { x: 6, y: 5 }, force: true });
      await content.waitFor({ state: "detached" });
      assert.ok((await page.locator("[data-rich-text]").innerText()).includes(suffix));
      await page.locator('[aria-label="Save draft"]').click();
      await page.waitForFunction(() => !!window.saved);
      await page.locator("[data-publish]").click();
      await page.waitForFunction(() => !!window.published);

      const snapshots = await page.evaluate(() => [window.saved, window.published]);

      assert.deepEqual(snapshots[0], snapshots[1]);
      assert.ok(JSON.stringify(snapshots[1]).includes(suffix));
      assert.ok(!JSON.stringify(snapshots[1]).includes("rootProps"));
      transferred = snapshots[1];
      await page.locator('header [aria-label="Components"]').click();

      const card = page.locator("button strong").filter({ hasText: "Hero" }).first();

      await card.waitFor();

      const from = await card.boundingBox();
      const to = await page.locator("[data-text]").first().boundingBox();

      await page.mouse.move(from.x + 4, from.y + 5);
      await page.mouse.down();
      await page.mouse.move(to.x + 8, to.y + to.height - 1, { steps: 18 });
      await page.mouse.up();

      const second = page.getByText("Open", { exact: true }).nth(1);

      await second.waitFor();
      await page.keyboard.press("Control+z");
      await second.waitFor({ state: "detached" });
      await page.keyboard.press("Control+Shift+z");
      await second.waitFor();
      console.log(framework, "drag, undo and redo OK");
      await page.locator('header [aria-label="Close"]').click();
      await page.locator("[data-qubix-embedded-ui]").waitFor({ state: "detached" });
      await page.locator("[data-qubix-launcher]").click();
      await page.locator("[data-qubix-embedded-ui]").waitFor({ state: "attached" });
      assert.equal(await page.locator("[data-qubix-embedded-ui]").count(), 1);
      assert.deepEqual(errors, []);
      console.log(framework, "editor and RichText OK");
    } catch (e) {
      console.error(
        framework,
        e.message.slice(0, 600),
        (await page.locator("body").innerText()).slice(0, 260),
      );
      process.exitCode = 1;
    } finally {
      await page.close();
      server.close();
    }
  }
} finally {
  await browser.close();
}
