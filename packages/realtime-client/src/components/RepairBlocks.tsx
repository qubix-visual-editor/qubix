import { useState } from "react";
import { t } from "@qubix-editor/locale";
import type { Repair } from "../session/repair";

export function RepairBlocks({ repair }: { repair: Repair }) {
  const [message, setMessage] = useState("");
  const [page, setPage] = useState(() => (repair.page ? JSON.stringify(repair.page, null, 2) : ""));
  const [values, setValues] = useState(() =>
    Object.fromEntries(repair.blocks.map((b) => [b.id, JSON.stringify(b, null, 2)])),
  );

  function run(action: () => string | void) {
    try {
      setMessage(action() ?? "");
    } catch {
      setMessage(t("collaboration.badJson"));
    }
  }

  return (
    <section className="qx-repair" role="alert">
      <strong>{t("collaboration.repair")}</strong>
      {repair.errors.map((e, i) => (
        <div key={i}>
          {e.path} {e.message}
        </div>
      ))}
      {repair.page && (
        <label>
          {t("collaboration.repairPage")}
          <textarea rows={8} value={page} onChange={(e) => setPage(e.target.value)} />
        </label>
      )}
      {repair.blocks.map((b) => (
        <label key={b.id}>
          {b.type} · {b.id}
          <textarea
            rows={8}
            value={values[b.id]}
            onChange={(e) => setValues({ ...values, [b.id]: e.target.value })}
          />
          <button type="button" onClick={() => run(() => repair.remove(b.id))}>
            {t("collaboration.removeBlock")}
          </button>
        </label>
      ))}
      {message && <div>{message}</div>}
      <button
        type="button"
        onClick={() => run(() => repair.apply(values, repair.page ? page : undefined))}
      >
        {t("collaboration.applyRepair")}
      </button>
    </section>
  );
}
