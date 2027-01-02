import type { PageConfigWithQubixNodes } from "@qubix-editor/core/validation";
import {
  type CoreQubixNode,
  coreQubixNodesCatalog,
  createQubixNodeFactory,
} from "@qubix-editor/core/catalog";

import illustration from "../../../../packages/brand/assets/planet-qubix.svg";

// Stable IDs let every renderer identify the same blocks in the shared document.
const block = createQubixNodeFactory(coreQubixNodesCatalog);
const heading = block("text", { props: { text: "Planet Qubix" } });
const story = block("richText", {
  props: {
    content:
      "<p>A world built from <strong>tiny blocks</strong>. Follow the rings to the sunlit side of the cube.</p>",
  },
});
const image = block("image", {
  props: { url: [{ url: illustration }], objectFit: ["contain"], loading: ["eager"] },
});
const section = block("box", {
  props: { gap: ["16"] },
  children: [
    { ...heading, id: "welcome" },
    { ...story, id: "story" },
    { ...image, id: "planet" },
  ],
});

export const initialPage: PageConfigWithQubixNodes<CoreQubixNode> = {
  version: "1.0.0",
  blocks: [{ ...section, id: "intro" }],
  modals: {},
};

const token = import.meta.env.VITE_FRAMEWORKS_TOKEN?.trim();

export const collaboration = token
  ? {
      room: "frameworks",
      endpoint: import.meta.env.VITE_COLLAB_ENDPOINT?.trim() || "https://realtime.qubix-editor.dev",
      autoJoinToken: token,
      autoJoinFailureMessage: "Could not join the public room. You can still edit locally.",
      initialPage,
    }
  : undefined;

// The draft survives closing the editor. Its blob URLs live until the document unloads.
// Shared rooms need URLs that other participants can load.
export const uploadFile = collaboration
  ? undefined
  : async (file: File) => URL.createObjectURL(file);

const framework = document.querySelector('[aria-current="page"]')!.textContent;
const guide = document.querySelector(".guide")!;

guide.innerHTML = `
  <span class="mode">${collaboration ? "Public demo" : "Local demo"}</span>
  <h1>Edit in ${framework}</h1>
  <ol>
    <li><span>Select <strong>Open editor</strong> in the top right.</span></li>
    <li>Click the headline to rename the planet.</li>
    <li>Drag the image above the text in the Layers panel.</li>
  </ol>
  <div class="room"></div>
  <a href="https://docs.qubix-editor.dev/guides/frameworks.html">Integration guide ↗</a>
`;

const room = guide.querySelector(".room")!;

if (collaboration) {
  room.innerHTML = `
    <strong>Try live sync</strong>
    <p>Open a second tab and start the editor in both. Everyone can see changes until the last person leaves. Use a public image URL to share a photo.</p>
  `;

  for (const link of document.querySelectorAll<HTMLAnchorElement>(
    ".demo-header nav a:not([aria-current])",
  )) {
    const tab = link.cloneNode(true) as HTMLAnchorElement;

    tab.target = "_blank";
    tab.rel = "noopener";
    tab.append(" ↗");
    room.append(tab);
  }
} else {
  room.textContent =
    "Click the thumbnail in Image properties to choose a photo. Files stay in this tab. Reload to start over.";
}
