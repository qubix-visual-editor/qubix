import { hydrate } from "svelte";

import { published } from "./published.js";

const target = document.querySelector("main");
const original = target.querySelector("[data-text]");

hydrate(published.component, { target, props: published.props, recover: false });

if (!original || target.querySelector("[data-text]") !== original) throw Error("SSR node replaced");

target.dataset.hydrated = "true";
