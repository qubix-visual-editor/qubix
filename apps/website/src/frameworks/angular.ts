import "@angular/compiler";
import { Component, provideZonelessChangeDetection, signal } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { builtInCatalog, createQubix, QubixEditor, QubixPage } from "@qubix-editor/angular/runtime";

import { collaboration, initialPage } from "./shared";

import type { PageConfig } from "@qubix-editor/angular/validation";

@Component({
  selector: "main",
  standalone: true,
  imports: [QubixPage, QubixEditor],
  template: `
    <qubix-page [runtime]="runtime" [config]="page()" (configChange)="page.set($event)">
      <qubix-editor-controls [collaboration]="collaboration" />
    </qubix-page>
  `,
})
class Demo {
  readonly runtime = createQubix({ catalog: builtInCatalog });
  readonly page = signal<PageConfig>(initialPage);
  readonly collaboration = collaboration;
}

bootstrapApplication(Demo, { providers: [provideZonelessChangeDetection()] });
