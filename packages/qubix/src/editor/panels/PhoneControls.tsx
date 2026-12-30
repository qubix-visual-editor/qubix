import { t } from "@qubix-editor/locale";
import {
  SlidersHorizontal,
  Layers,
  Plus,
  Ellipsis,
  ChevronDown,
  Users,
  ArrowLeft,
} from "lucide-react";

import { useEditorSession } from "../provider/editorSession";

import { PhoneGrip } from "./PhoneGrip";
import { Toolbar } from "./Toolbar";

import styles from "./phoneControls.module.css";

import type { SessionPresence } from "../collaboration";
import type { RefObject } from "react";

type Props = {
  presence?: SessionPresence;
  team: boolean;
  setTeam: (value: boolean) => void;
};

export function PhoneControls({
  sheetRef,
  team,
  setTeam,
}: {
  sheetRef: RefObject<HTMLElement | null>;
  team: boolean;
  setTeam: (value: boolean) => void;
}) {
  const { api, tab, collapsed, collapse, helpOpen, toggleHelp } = useEditorSession();
  const titles = {
    layers: t("embedded.layers"),
    components: t("phone.add"),
    edit: t("embedded.properties"),
    modals: t("phone.modals"),
    variables: t("variables.title"),
    json: t("pageJson.title"),
  };
  const nested = !helpOpen && ["modals", "variables", "json"].includes(tab);
  const title = team ? t("phone.back") : helpOpen ? t("phone.tools") : titles[tab];

  return (
    <>
      {!collapsed && (
        <div className={styles.grip} inert={api.repairing}>
          <PhoneGrip sheetRef={sheetRef} />
          <div className={styles.phoneHeader}>
            <button
              type="button"
              className={styles.heading}
              aria-label={nested || team ? t("phone.back") : t("embedded.collapse")}
              title={title}
              onClick={() => {
                if (team) setTeam(false);
                else if (nested) toggleHelp();
                else collapse(true);
              }}
            >
              {nested || team ? <ArrowLeft /> : <ChevronDown />}
              <span>{title}</span>
            </button>
            <Toolbar />
          </div>
        </div>
      )}
    </>
  );
}

export function PhoneDock({ presence, team, setTeam }: Props) {
  const { api, tab, collapsed, collapse, helpOpen, toggleHelp } = useEditorSession();
  const nested = !helpOpen && ["modals", "variables", "json"].includes(tab);
  const presenceLabel =
    presence?.state === "online"
      ? t("phone.participants", { count: presence.count })
      : presence
        ? t(`phone.${presence.state}`)
        : undefined;
  const items = [
    ["layers", Layers, t("embedded.layers")],
    ["components", Plus, t("phone.add")],
    ["edit", SlidersHorizontal, t("embedded.properties")],
    ["more", Ellipsis, t("phone.more")],
  ] as const;
  const active = collapsed || (team && presence) ? undefined : helpOpen || nested ? "more" : tab;

  function navigate(key: (typeof items)[number][0]) {
    setTeam(false);

    if (key === "more" && team && !collapsed) return;

    if (key === "more" && nested) return toggleHelp();

    if (active === key) return collapse(true);

    if (key !== "more") return api.openTab(key);

    if (helpOpen) collapse(false);
    else toggleHelp();
  }

  return (
    <nav
      inert={api.repairing}
      className={styles.dock}
      data-session={presence?.state}
      aria-label={t("embedded.edit")}
    >
      {items.map(([key, Icon, label]) => (
        <button
          key={key}
          type="button"
          aria-current={active === key || undefined}
          onClick={() => navigate(key)}
        >
          <span>
            <Icon />
          </span>
          {label}
        </button>
      ))}
      {presence && (
        <button
          type="button"
          className={styles.session}
          aria-current={(team && !collapsed) || undefined}
          aria-label={presenceLabel}
          title={presenceLabel}
          onClick={() => {
            if (team && !collapsed) {
              collapse(true);

              return;
            }

            setTeam(true);

            if (!helpOpen) toggleHelp();
            else collapse(false);
          }}
        >
          <span aria-hidden="true">
            <Users />
            {presence.state === "online" && <b>{presence.count}</b>}
          </span>
          {presence.state === "online" ? t("phone.session") : t(`phone.${presence.state}`)}
        </button>
      )}
    </nav>
  );
}
