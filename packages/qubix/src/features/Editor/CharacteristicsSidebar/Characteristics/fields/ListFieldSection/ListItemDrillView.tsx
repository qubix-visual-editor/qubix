import { t } from "@qubix-editor/locale";
import clsx from "clsx";
import { Fragment, useEffect, useMemo } from "react";

import {
  resolveListDrillParentContext,
  useListDrill,
  type ListDrillFrame,
} from "../../list/ListDrillContext";
import { type CharacteristicsContext } from "../../types";
import { CharacteristicField } from "../CharacteristicField";
import { createListItemContext } from "../createListItemContext";

import listStyles from "./styles.module.scss";

type ListItemDrillViewProps = {
  rootCtx: CharacteristicsContext;
  /** Flatten chrome when hosted inside ListDrillFlyout. */
  embedded?: boolean;
};

function getFrameTitle(frame: ListDrillFrame, parentCtx: CharacteristicsContext): string {
  const listValue = parentCtx.getProp(frame.field.key, frame.field.defaultValue, {
    responsive: false,
  });
  const items = Array.isArray(listValue) ? listValue : [];
  const item = items[frame.index];

  if (item === undefined) {
    return t("lists.itemFallback", { n: frame.index + 1 });
  }

  return (
    frame.field.getOptionLabel?.(item, frame.index) ??
    t("lists.itemFallback", { n: frame.index + 1 })
  );
}

export function ListItemDrillView({ rootCtx, embedded = false }: ListItemDrillViewProps) {
  const { stack, top, pop, popTo, reset } = useListDrill();

  const parentCtx = useMemo(
    () => resolveListDrillParentContext(rootCtx, stack.slice(0, -1)),
    [rootCtx, stack],
  );

  const itemCtx = useMemo(() => {
    if (!top) return null;
    return createListItemContext(parentCtx, top.field.key, top.index);
  }, [parentCtx, top]);

  const listValue = top
    ? parentCtx.getProp(top.field.key, top.field.defaultValue, { responsive: false })
    : undefined;
  const items = Array.isArray(listValue) ? listValue : [];
  const itemExists = top !== null && top.index >= 0 && top.index < items.length;

  useEffect(() => {
    if (!top || itemExists) return;
    if (stack.length <= 1) {
      reset();
      return;
    }
    pop();
  }, [itemExists, pop, reset, stack.length, top]);

  const breadcrumbCrumbs = useMemo(() => {
    const crumbs: Array<{ frame: ListDrillFrame; title: string; frameIndex: number }> = [];
    let crumbCtx = rootCtx;

    for (let index = 0; index < stack.length - 1; index += 1) {
      const frame = stack[index];
      if (!frame) continue;

      crumbs.push({
        frame,
        title: getFrameTitle(frame, crumbCtx),
        frameIndex: index,
      });
      crumbCtx = createListItemContext(crumbCtx, frame.field.key, frame.index);
    }

    return crumbs;
  }, [rootCtx, stack]);

  if (!top || !itemCtx || !itemExists) {
    return null;
  }

  const rootListLabel = stack[0]?.field.label ?? top.field.label;
  const title = getFrameTitle(top, parentCtx);

  return (
    <div className={clsx(listStyles.drillRoot, embedded && listStyles.drillRootEmbedded)}>
      <nav className={listStyles.breadcrumb} aria-label={t("lists.drillAria")}>
        <button
          type="button"
          className={listStyles.breadcrumbLink}
          title={rootListLabel}
          onClick={reset}
        >
          {rootListLabel}
        </button>
        {breadcrumbCrumbs.map(({ frame, title: crumbTitle, frameIndex }) => (
          <Fragment key={`${String(frame.field.key)}-${frame.index}-${frameIndex}`}>
            <span className={listStyles.breadcrumbSeparator}>/</span>
            <button
              type="button"
              className={listStyles.breadcrumbLink}
              title={crumbTitle}
              onClick={() => popTo(frameIndex)}
            >
              {crumbTitle}
            </button>
          </Fragment>
        ))}
        <span className={listStyles.breadcrumbSeparator}>/</span>
        <span className={listStyles.breadcrumbCurrent} title={title}>
          {title}
        </span>
      </nav>
      <div className={listStyles.drillFields}>
        {top.field.itemFields.map((itemField) => {
          if (itemField.when && !itemField.when(itemCtx)) {
            return null;
          }

          return (
            <CharacteristicField
              key={`${String(top.field.key)}-${top.index}-${itemField.key}`}
              field={itemField}
              ctx={itemCtx}
            />
          );
        })}
      </div>
    </div>
  );
}
