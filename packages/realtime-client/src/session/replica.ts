import type { HocuspocusProvider } from "@hocuspocus/provider";
import { ySyncPluginKey } from "@tiptap/y-tiptap";
import * as Y from "yjs";
import { fragment, nodes, readPage, writePage, type TextCodec } from "../document/codec";
import { sharedField } from "../document/sharedField";
import { publishValidation } from "./validation";
import { prepareRepair, type Repair } from "./repair";
import { PropertyHistory } from "./propertyHistory";
import type { Api } from "../types";

const local = Symbol("qubix");

export function createReplica(
  api: Pick<Api, "attach" | "applyRemote" | "notify" | "validateRemote" | "setRepairing">,
  codec: TextCodec,
  onInvalid: () => void,
  onChange: () => void,
  onRepair?: (value: Repair | undefined) => void,
) {
  const doc = new Y.Doc();

  const history = new PropertyHistory(
    [nodes(doc), doc.getMap("page")],
    {
      trackedOrigins: new Set([local, ySyncPluginKey]),
      captureTransaction: (transaction) => transaction.meta.get("addToHistory") !== false,
    },
    (message) => api.notify(message),
  );

  let provider: HocuspocusProvider | undefined;

  let detach: (() => void) | undefined;

  let ready = false;

  let fields = new WeakMap<Y.XmlFragment, ReturnType<typeof sharedField>>();

  let repair: Repair | undefined;

  function changeRepair(next?: Repair) {
    repair = next;
    onRepair?.(next);
    api.setRepairing?.(!!next);
  }

  function reportValidation() {
    if (provider && onRepair) {
      publishValidation(provider, repair);
    }
  }

  function handleInvalidPage(page: ReturnType<typeof readPage>) {
    const validate = api.validateRemote;

    if (!validate || !onRepair) {
      return onInvalid();
    }

    const result = validate(page);

    if (result.success) {
      return onInvalid();
    }

    const next = prepareRepair(page, result.error.issues, validate, (draft) => {
      // A newer remote edit may have replaced the draft while the form was open.
      if (!ready || repair !== next) {
        return;
      }

      writePage(doc, draft, codec, local);
      applyDocument();
    });

    changeRepair(next);
    reportValidation();
  }

  function applyDocument() {
    try {
      const page = readPage(doc, codec);

      if (!api.applyRemote(page)) {
        return handleInvalidPage(page);
      }

      if (repair) {
        changeRepair();
      }

      reportValidation();
      onChange();
    } catch {
      onInvalid();
    }
  }

  doc.on("afterTransaction", (transaction) => {
    if (ready && transaction.origin !== local && transaction.changed.size) {
      applyDocument();
    }
  });

  const binding: Parameters<Api["attach"]>[0] = {
    commit(_previous, next, grouped) {
      if (!ready || repair) {
        return false;
      }

      if (!grouped) {
        history.stopCapturing();
      }

      writePage(doc, next, codec, local);

      reportValidation();

      return true;
    },
    finish: () => history.stopCapturing(),
    clear: () => history.clear(),
    undo: () => !repair && history.undo(),
    redo: () => !repair && history.redo(),
    canUndo: () => !repair && history.canUndo(),
    canRedo: () => !repair && history.canRedo(),
    richText(id) {
      const xml = fragment(doc, id);

      if (!ready || repair || !provider || !xml) {
        return;
      }

      let extension = fields.get(xml);

      if (!extension) {
        extension = sharedField(xml, history, provider);
        fields.set(xml, extension);
      }

      return extension;
    },
  };

  return {
    doc,
    sync(next: HocuspocusProvider) {
      if (provider !== next) {
        fields = new WeakMap();
      }

      provider = next;
      ready = true;
      detach ??= api.attach(binding);
      applyDocument();
    },
    dispose() {
      ready = false;

      if (repair) {
        changeRepair();
      }

      detach?.();
      history.destroy();
      doc.destroy();
    },
  };
}
