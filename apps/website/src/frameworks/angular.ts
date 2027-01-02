import "@angular/compiler";
import { Component, provideZonelessChangeDetection, signal } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { builtInCatalog, createQubix, QubixEditor, QubixPage } from "@qubix-editor/angular/runtime";

import { collaboration, initialPage, uploadFile } from "./shared";

import type { PageConfig } from "@qubix-editor/angular/validation";

@Component({
  selector: "main",
  standalone: true,
  imports: [QubixPage, QubixEditor],
  template: `
    <qubix-page [runtime]="runtime" [config]="page()" (configChange)="page.set($event)">
      <qubix-editor-controls [collaboration]="collaboration" [uploadFile]="uploadFile" />
    </qubix-page>
  `,
})
class Demo {
  readonly runtime = createQubix({ catalog: builtInCatalog });
  readonly page = signal<PageConfig>(initialPage);
  readonly collaboration = collaboration;
  readonly uploadFile = uploadFile;
}

bootstrapApplication(Demo, { providers: [provideZonelessChangeDetection()] });
