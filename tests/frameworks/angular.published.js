import "@angular/compiler";
import { NgComponentOutlet } from "@angular/common";
import { Component, provideZonelessChangeDetection } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";

import { builtInCatalog, createRendererFromCatalog } from "@qubix-editor/angular/renderer";

const renderer = createRendererFromCatalog({ catalog: builtInCatalog });
const result = renderer.validateConfig({
  blocks: [{ id: "title", type: "text", props: { text: "Published page" }, layout: {} }],
});

if (!result.success) throw result.error;

class App {
  page = renderer.renderPage(result.data);
}
Component({
  selector: "main",
  standalone: true,
  imports: [NgComponentOutlet],
  template: '<ng-container *ngComponentOutlet="page.component; inputs: page.inputs" />',
})(App);

bootstrapApplication(App, { providers: [provideZonelessChangeDetection()] });
