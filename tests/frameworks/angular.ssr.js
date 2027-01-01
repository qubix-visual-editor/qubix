import "@angular/compiler";
import { NgComponentOutlet } from "@angular/common";
import { Component, provideZonelessChangeDetection } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { provideServerRendering, renderApplication } from "@angular/platform-server";

import { createRendererFromCatalog } from "@qubix-editor/angular/renderer";
import { builtInCatalog, createQubix, QubixPage } from "@qubix-editor/angular/runtime";

import { checkPage } from "./ssr.js";

const runtime = createQubix({ catalog: builtInCatalog });
const renderer = createRendererFromCatalog({ catalog: builtInCatalog });

for (const published of [false, true]) {
  await checkPage(runtime, (config) => {
    class App {
      runtime = runtime;
      config = config;
      page = published ? renderer.renderPage(config) : null;
    }

    Component({
      selector: "app-root",
      standalone: true,
      imports: published ? [NgComponentOutlet] : [QubixPage],
      template: published
        ? '<ng-container *ngComponentOutlet="page.component; inputs: page.inputs" />'
        : '<qubix-page [runtime]="runtime" [config]="config" />',
    })(App);

    return renderApplication(
      (context) =>
        bootstrapApplication(
          App,
          {
            providers: [provideZonelessChangeDetection(), provideServerRendering()],
          },
          context,
        ),
      { document: "<app-root></app-root>", url: "/" },
    );
  });
}
