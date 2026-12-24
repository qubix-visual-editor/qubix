import { t } from "@qubix-editor/locale";
import {
  Ban,
  CornerDownRight,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  Settings2,
  SquareDashed,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import { getStylesForMode } from "../../../integration/qubixStyles";
import {
  borders,
  overflows,
  sizes,
  positions,
  repeats,
  type DeviceStyles,
  type QubixStyles,
} from "../../../validation/styles";
import { UrlField } from "../UrlField";

import { StyleEnvironment } from "./context";
import { Color, Icon, Num, Pick, Popup } from "./controls";
import { GradientEditor, ShadowEditor } from "./Effects";
import {
  stylePatch,
  initialGradient,
  initialShadow,
  parseShadow,
  splitLayers,
  type Edit,
  type Key,
} from "./values";

import css from "./styles.module.css";

import type { EmbeddedEnvironment } from "../../provider/context";
import type { Patch } from "../LayoutFields";

const corners = [
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomLeftRadius",
  "borderBottomRightRadius",
] as const;

const sides = [
  "borderTopWidth",
  "borderRightWidth",
  "borderBottomWidth",
  "borderLeftWidth",
] as const;

const imageKeys: Key[] = [
  "backgroundImage",
  "backgroundPosition",
  "backgroundSize",
  "backgroundRepeat",
  "backgroundTileSize",
];
const strokeKeys: Key[] = ["borderColor", "borderStyle", "borderWidth", ...sides];
const fillKeys = ["backgroundColor", "backgroundImage", "background"] as const;

type Fill = (typeof fillKeys)[number];
type Actions = (keys: readonly Key[], remove?: boolean) => ReactNode;

function Four({
  radius = false,
  values,
  write,
  actions,
}: {
  radius?: boolean;
  values: DeviceStyles;
  write: (changes: Edit) => void;
  actions: Actions;
}) {
  const [expanded, set] = useState(false);

  const keys = radius ? corners : sides;
  const common = radius ? "borderRadius" : "borderWidth";
  const label = radius ? t("styles.radius") : t("styles.width");
  const labels = radius
    ? (["tl", "tr", "bl", "br"] as const)
    : (["top", "right", "bottom", "left"] as const);

  const vals = keys.map((k) => values[k] ?? values[common]);
  const mixed = vals.some((v) => v !== vals[0]);

  return (
    <>
      <div className={css.row}>
        <strong>{label}</strong>
        {!expanded && (
          <Num
            title={label}
            value={mixed ? undefined : vals[0]}
            placeholder={mixed ? "Mixed" : "0"}
            change={(n) =>
              write({ [common]: n, ...Object.fromEntries(keys.map((k) => [k, null])) })
            }
          />
        )}
        <Icon title={t("styles.details")} active={expanded} run={() => set(!expanded)}>
          <SquareDashed />
        </Icon>
        {actions([common, ...keys])}
      </div>
      {expanded && (
        <div className={css.grid}>
          {keys.map((k, i) => {
            const title = t(`styles.${labels[i]}`);

            return (
              <div key={k}>
                <small>{title}</small>
                <div className={css.row}>
                  <Num
                    title={title}
                    value={vals[i]}
                    placeholder="0"
                    change={(n) => write({ [k]: n })}
                  />
                  {actions([k])}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

export function StyleFields({
  styles = {},
  environment,
  onPatch,
}: {
  styles?: QubixStyles;
  environment: EmbeddedEnvironment;
  onPatch: Patch;
}) {
  const mode = environment.mode ?? "desktop";
  const v = getStylesForMode(styles, mode);

  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState<Fill>();

  const write = (changes: Edit) => {
    const patch = (current?: QubixStyles) => ({ styles: stylePatch(current, mode, changes) });

    // Other selected blocks may have different desktop values or mobile overrides.
    return onPatch(
      environment.selectedIds?.length > 1 ? (block) => patch(block.styles) : patch(styles),
    );
  };

  const clear = (keys: readonly Key[], value: null | undefined) =>
    write(Object.fromEntries(keys.map((k) => [k, value])));

  const actions: Actions = (keys, remove = false) => {
    const changed = keys.some((k) =>
      mode === "desktop" ? styles[k]?.[0] != null : styles[k]?.length === 2,
    );
    const visible = keys.some((k) => v[k] != null);

    return (
      <>
        {changed && (!remove || mode === "mobile") && (
          <Icon title={t("styles.reset")} run={() => clear(keys, undefined)}>
            <RotateCcw />
          </Icon>
        )}
        {visible && (mode === "mobile" || remove) && (
          <Icon
            title={mode === "mobile" ? t("styles.disable") : t("styles.remove")}
            run={() => clear(keys, null)}
          >
            {mode === "mobile" ? <Ban /> : <Minus />}
          </Icon>
        )}
      </>
    );
  };

  const select = (
    key: "backgroundPosition" | "backgroundSize" | "backgroundRepeat" | "borderStyle" | "overflow",
    label: string,
    options: readonly string[],
    fallback: string,
  ) => (
    <div className={css.selectRow}>
      <span>{label}</span>
      <Pick
        title={label}
        options={options}
        value={v[key] ?? fallback}
        change={(s) => write({ [key]: s })}
      />
      <div className={css.selectActions}>{actions([key])}</div>
    </div>
  );

  const names = {
    backgroundColor: t("styles.color"),
    backgroundImage: t("styles.image"),
    background: t("styles.gradient"),
  };

  const stroke = strokeKeys.some((k) => v[k] != null);
  const shadows = splitLayers(v.boxShadow ?? "");
  const changeShadows = (list: string[]) => write({ boxShadow: list.join(", ") || null });
  const available = fillKeys.filter((k) => !v[k]);

  return (
    <StyleEnvironment.Provider value={environment}>
      <div className={css.body}>
        <section>
          <strong>{t("styles.appearance")}</strong>
          <div className={css.row}>
            {t("styles.opacity")}
            <Num
              title={t("styles.opacity")}
              placeholder="100"
              unit="%"
              value={v.opacity == null ? undefined : Math.round(v.opacity * 10000) / 100}
              max={100}
              change={(n) => write({ opacity: n / 100 })}
            />
            {actions(["opacity"])}
          </div>
          {select("overflow", t("styles.overflow"), overflows, "visible")}
        </section>

        <section>
          <Four radius values={v} write={write} actions={actions} />
        </section>

        <section>
          <div className={css.row}>
            <strong>{t("styles.fill")}</strong>
            {available.length > 0 && (
              <Popup
                title={t("styles.add") + " · " + t("styles.fill")}
                trigger={<Plus />}
                open={menu}
                onOpenChange={setMenu}
              >
                {available.map((key) => (
                  <button
                    type="button"
                    className={css.choice}
                    key={key}
                    onClick={() => {
                      setMenu(false);
                      setActive(key);

                      if (key !== "backgroundImage")
                        write({ [key]: key === "background" ? initialGradient : "#ffffff" });
                    }}
                  >
                    {names[key]}
                  </button>
                ))}
              </Popup>
            )}
          </div>

          {[...fillKeys].reverse().map((key) => {
            const value = v[key];
            const keys = key === "backgroundImage" ? imageKeys : [key];

            if (!value && active !== key)
              return mode === "mobile" && keys.some((k) => styles[k]?.length === 2) ? (
                <div className={css.row} key={key}>
                  {names[key]}
                  {actions(keys)}
                </div>
              ) : null;

            return (
              <div className={css.row} key={key}>
                <Popup
                  title={names[key]}
                  wide
                  open={active === key}
                  onOpenChange={(open) => setActive(open ? key : undefined)}
                  trigger={
                    <>
                      {key === "backgroundImage" ? (
                        <Layers />
                      ) : (
                        <span className={css.swatch} style={{ background: value }} />
                      )}
                      <span>{key === "backgroundColor" ? value : names[key]}</span>
                      <Settings2 />
                    </>
                  }
                >
                  {key === "backgroundColor" ? (
                    <Color
                      value={value ?? "#ffffff"}
                      reset={() => clear(["backgroundColor"], undefined)}
                      change={(s) => write({ backgroundColor: s })}
                    />
                  ) : key === "background" ? (
                    <GradientEditor
                      value={value ?? initialGradient}
                      change={(s) => write({ background: s })}
                    />
                  ) : (
                    <>
                      <UrlField
                        field={{
                          type: "url",
                          label: names[key],
                          accept: ["image/*"],
                          placeholder: "https://…",
                        }}
                        value={value}
                        upload={environment.persistence?.uploadFile}
                        onChange={(url) => write({ backgroundImage: String(url) || null })}
                      />
                      {select("backgroundSize", t("styles.size"), sizes, "cover")}
                      {v.backgroundSize === "tile" && (
                        <div className={css.row}>
                          {t("styles.tile")}
                          <Num
                            title={t("styles.tile")}
                            value={v.backgroundTileSize}
                            min={1}
                            placeholder="64"
                            change={(n) => write({ backgroundTileSize: n })}
                          />
                          {actions(["backgroundTileSize"])}
                        </div>
                      )}
                      {select("backgroundPosition", t("styles.position"), positions, "center")}
                      {select(
                        "backgroundRepeat",
                        t("styles.repeat"),
                        repeats,
                        v.backgroundSize === "tile" ? "repeat" : "no-repeat",
                      )}
                    </>
                  )}
                </Popup>
                {actions(keys, true)}
              </div>
            );
          })}
        </section>

        <section>
          <div className={css.row}>
            <strong>{t("styles.border")}</strong>
            {actions(strokeKeys, true)}
            {!stroke && (
              <Icon
                title={t("styles.add") + " · " + t("styles.border")}
                run={() => write({ borderStyle: "solid", borderWidth: 1, borderColor: "#000000" })}
              >
                <Plus />
              </Icon>
            )}
          </div>
          {stroke && (
            <>
              <div className={css.row}>
                <div className={css.grow}>
                  <Color
                    value={v.borderColor ?? "#000000"}
                    reset={() => clear(["borderColor"], undefined)}
                    change={(s) => write({ borderColor: s })}
                  />
                </div>
                {mode === "mobile" && v.borderColor != null && (
                  <Icon title={t("styles.disable")} run={() => clear(["borderColor"], null)}>
                    <Ban />
                  </Icon>
                )}
              </div>
              {select("borderStyle", t("styles.line"), borders, "none")}
              <Four values={v} write={write} actions={actions} />
            </>
          )}
        </section>

        <section>
          <div className={css.row}>
            <strong>{t("styles.effects")}</strong>
            {actions(["boxShadow"])}
            <Icon
              title={t("styles.add") + " · " + t("styles.effects")}
              run={() => changeShadows([...shadows, initialShadow])}
            >
              <Plus />
            </Icon>
          </div>
          {shadows.map((value, i) => {
            const title = parseShadow(value)?.inset ? t("styles.inner") : t("styles.outer");

            return (
              <div className={css.row} key={i}>
                <Popup
                  wide
                  title={title}
                  trigger={
                    <>
                      <CornerDownRight />
                      <span>{title}</span>
                      <Settings2 />
                    </>
                  }
                >
                  <ShadowEditor
                    value={value}
                    change={(s) => changeShadows(shadows.map((item, j) => (i === j ? s : item)))}
                  />
                </Popup>
                <Icon
                  title={t("styles.remove")}
                  run={() => changeShadows(shadows.filter((_, j) => i !== j))}
                >
                  <Minus />
                </Icon>
              </div>
            );
          })}
        </section>
      </div>
    </StyleEnvironment.Provider>
  );
}
