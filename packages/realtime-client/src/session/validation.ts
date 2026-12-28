import type { HocuspocusProvider } from "@hocuspocus/provider";
import * as Y from "yjs";
import type { Repair } from "./repair";

const MAX_REPORTED_ERRORS = 20;

function revision(doc: Y.Doc) {
  return Array.from(Y.encodeStateVector(doc));
}

export function publishValidation(provider: HocuspocusProvider, repair?: Repair) {
  const result = repair
    ? { status: "invalid", errors: repair.errors.slice(0, MAX_REPORTED_ERRORS) }
    : { status: "valid" };

  provider.setAwarenessField("validation", { ...result, revision: revision(provider.document) });
}

export function readParticipants(provider: HocuspocusProvider) {
  const current = JSON.stringify(revision(provider.document));

  return Array.from(provider.awareness?.getStates() ?? [], ([clientId, state]) => {
    const report = state.validation;

    const matches = report && JSON.stringify(report.revision) === current;

    return {
      clientId,
      clientType: state.clientType,
      name: state.guest?.name,
      validation: matches
        ? { status: report.status, errors: report.errors }
        : { status: "pending" },
    };
  });
}
