import "@angular/compiler";
import { Component, provideZonelessChangeDetection, signal } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";

import { defineBlock } from "@qubix-editor/angular/catalog";
import { QubixRootDirective } from "@qubix-editor/angular/integration";
import {
  QubixPage,
  QubixEditor,
  createQubix,
  withCatalogComponents,
  builtInCatalog,
  mergeQubixNodeCatalogs,
} from "@qubix-editor/angular/runtime";
import { field } from "@qubix-editor/angular/schema";

import { documentFor, actions, persistence } from "./page.js";

class Hero {}
Component({
  standalone: true,
  imports: [QubixRootDirective],
  inputs: ["title", "rootProps"],
  template: `<section [qubixRoot]="rootProps"><a [attr.href]="title==='Buy'?'action://addToCart':'modal://details'"><span>{{title}}</span></a></section>`,
})(Hero);

class Dialog {}
Component({
  standalone: true,
  inputs: ["onClose"],
  template: '<aside><ng-content/><button (click)="onClose()">Close</button></aside>',
})(Dialog);

const shared = [
  defineBlock({
    type: "hero",
    name: "Hero",
    props: { title: field.text({ label: "Title", default: "Open" }) },
  }),
];
const catalog = mergeQubixNodeCatalogs(
  builtInCatalog,
  withCatalogComponents(shared, { hero: Hero }),
);

class App {
  runtime = createQubix({ catalog, modalComponent: Dialog });
  draft = signal(documentFor(this.runtime));
  actions = actions;
  persistence = persistence;
}
Component({
  selector: "main",
  standalone: true,
  imports: [QubixPage, QubixEditor],
  template: `<qubix-page [runtime]="runtime" [config]="draft()" (configChange)="draft.set($event)" [actions]="actions"><qubix-editor-controls [onSave]="persistence.onSave" [onPublish]="persistence.onPublish"/></qubix-page>`,
})(App);
bootstrapApplication(App, { providers: [provideZonelessChangeDetection()] });
