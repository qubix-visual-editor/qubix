import { t } from "@qubix-editor/locale";
import { Minus, Plus, ArrowLeftRight } from "lucide-react";

import { Color, Icon, Num, Pick } from "./controls";
import {
  parseGradient,
  gradientCSS,
  shadowCSS,
  parseShadow,
  type Gradient,
  type Stop,
} from "./values";

import css from "./styles.module.css";

type Props = { value: string; change: (s: string) => void };

function Custom({ value, change }: Props) {
  return (
    <textarea
      aria-label={t("styles.custom")}
      defaultValue={value}
      onBlur={(e) => change(e.target.value)}
    />
  );
}

export function ShadowEditor({ value, change }: Props) {
  const s = parseShadow(value);

  if (!s) return <Custom value={value} change={change} />;

  const names = [t("styles.outer"), t("styles.inner")];

  return (
    <>
      <Pick
        title={t("styles.type")}
        options={names}
        value={names[Number(s.inset)]}
        change={(v) => change(shadowCSS({ ...s, inset: v === names[1] }))}
      />

      <div className={css.grid}>
        {(["x", "y", "blur", "spread"] as const).map((k) => {
          const name = k === "x" || k === "y" ? k.toUpperCase() : t(`styles.${k}`);

          return (
            <div key={k}>
              {name}
              <Num
                title={name}
                min={k === "blur" ? 0 : -Infinity}
                value={s[k]}
                change={(n) => change(shadowCSS({ ...s, [k]: n }))}
              />
            </div>
          );
        })}
      </div>

      <Color value={s.color} change={(color) => change(shadowCSS({ ...s, color }))} />
    </>
  );
}

export function GradientEditor({ value, change }: Props) {
  const g = parseGradient(value);

  if (!g) return <Custom value={value} change={change} />;

  const names = [t("styles.linear"), t("styles.radial")];

  const edit = (patch: Partial<Gradient>) => change(gradientCSS({ ...g, ...patch }));

  const update = (index: number, patch: Partial<Stop>) =>
    edit({ stops: g.stops.map((s, i) => (i === index ? { ...s, ...patch } : s)) });

  const add = (position: number) =>
    edit({
      stops: [...g.stops, { color: "#ffffff", position }].sort((a, b) => a.position - b.position),
    });

  return (
    <>
      <div className={css.row}>
        <Pick
          title={t("styles.type")}
          options={names}
          value={names[Number(g.radial)]}
          change={(v) => edit({ radial: v === names[1] })}
        />
        <Icon
          title={t("styles.reverse")}
          run={() =>
            edit({ stops: g.stops.map((s) => ({ ...s, position: 100 - s.position })).reverse() })
          }
        >
          <ArrowLeftRight />
        </Icon>
      </div>

      {g.radial ? (
        <div className={css.row}>
          X<Num title="X" unit="%" max={100} value={g.x} change={(x) => edit({ x })} />Y
          <Num title="Y" unit="%" max={100} value={g.y} change={(y) => edit({ y })} />
        </div>
      ) : (
        <div className={css.row}>
          {t("styles.angle")}
          <Num
            title={t("styles.angle")}
            unit="°"
            min={-Infinity}
            value={g.angle}
            change={(angle) => edit({ angle })}
          />
        </div>
      )}

      <div className={css.track}>
        <button
          type="button"
          aria-label={t("styles.add")}
          style={{ backgroundImage: gradientCSS({ ...g, radial: false, angle: 90 }) }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();

            add(e.detail ? Math.round(((e.clientX - rect.left) * 100) / rect.width) : 50);
          }}
        />
        {g.stops.map((stop, i) => (
          <input
            type="range"
            key={i}
            aria-label={t("styles.position") + " " + (i + 1)}
            min={0}
            max={100}
            value={stop.position}
            style={{ "--stop": stop.color } as React.CSSProperties}
            onChange={(e) =>
              update(i, {
                position: Math.max(
                  g.stops[i - 1]?.position ?? 0,
                  Math.min(g.stops[i + 1]?.position ?? 100, +e.target.value),
                ),
              })
            }
          />
        ))}
      </div>

      <div className={css.row}>
        <strong>{t("styles.stops")}</strong>
        <Icon title={t("styles.add")} run={() => add(50)}>
          <Plus />
        </Icon>
      </div>

      {g.stops.map((stop, i) => (
        <div className={css.stop} key={i}>
          <Color value={stop.color} change={(color) => update(i, { color })} />
          <div className={css.row}>
            {t("styles.position")}
            <Num
              title={t("styles.position")}
              unit="%"
              value={stop.position}
              min={g.stops[i - 1]?.position ?? 0}
              max={g.stops[i + 1]?.position ?? 100}
              change={(position) => update(i, { position })}
            />
            {g.stops.length > 2 && (
              <Icon
                title={t("styles.remove")}
                run={() => edit({ stops: g.stops.filter((_, idx) => idx !== i) })}
              >
                <Minus />
              </Icon>
            )}
          </div>
        </div>
      ))}
    </>
  );
}
