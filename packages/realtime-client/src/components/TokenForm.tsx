import { UsersRound, KeyRound } from "lucide-react";
import { t } from "@qubix-editor/locale";

type TokenFormProps = {
  token: string;
  onChange: (value: string) => void;
  onStart: () => void;
};

export function TokenForm({ token, onChange, onStart }: TokenFormProps) {
  return (
    <form
      className="qx-entry"
      onSubmit={(event) => {
        event.preventDefault();
        onStart();
      }}
    >
      <div className="qx-entry-title">
        <UsersRound size={16} aria-hidden />
        {t("collaboration.title")}
      </div>
      <div className="qx-entry-description">{t("collaboration.description")}</div>
      <div className="qx-row">
        <label className="qx-token">
          <KeyRound size={14} aria-hidden />
          {token && <span>{t("collaboration.token")}</span>}
          <input
            type="password"
            autoComplete="off"
            aria-label={t("collaboration.token")}
            placeholder={t("collaboration.tokenPlaceholder")}
            value={token}
            onChange={(event) => onChange(event.target.value)}
          />
        </label>
        <button className="qx-start" type="submit" disabled={!token.trim()}>
          {t("collaboration.start")}
        </button>
      </div>
    </form>
  );
}
