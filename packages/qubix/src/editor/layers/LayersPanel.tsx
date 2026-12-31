import { t } from "@qubix-editor/locale";
import {
  GripVertical,
  CircleAlert,
  ChevronDown,
  ChevronRight,
  Copy,
  Pencil,
  Trash2,
} from "lucide-react";
import { useRef, useState, useEffect } from "react";

import { activeCanvas } from "../../document/canvas";
import { isBlockSlot } from "../../document/isSlot";
import { findBlockById } from "../../document/tree/treeUtils";
import { hiddenOn } from "../../document/visibility";
import { blockName } from "../core/commands/blockName";
import { selectionForDrag } from "../core/selection/selection";
import { modifierLabel, shortcutTitle } from "../hotkeys/keys";
import { useEditorSession } from "../provider/editorSession";
import { modalContextLabel } from "../ui/modalContextLabel";
import { SearchField } from "../ui/SearchField";
import { variableWarning } from "../ui/variableWarning";
import { VisibilityBadge } from "../ui/VisibilityBadge";

import { PhoneLayerActions, MovePicker } from "./PhoneLayerActions";

import styles from "./layers.module.css";

import type { QubixNode } from "../../validation";
import type { StartDrag } from "../dnd/useDrag";
import type { EmbeddedEnvironment } from "../provider/context";

type SelectEvent = { metaKey: boolean; ctrlKey: boolean };
type Props = {
  environment: EmbeddedEnvironment;
  selected?: string;
  selectedIds: string[];
  hover?: string;
  onHover: (id?: string) => void;
  start: StartDrag;
  rename: (id: string, title: string) => void;
  onSelect: (id: string, event?: SelectEvent) => void;
  duplicate: (id: string) => void;
  group: () => void;
  ungroup: () => void;
  toggleVisibility: () => void;
  remove: (id: string) => void;
};
type RowProps = Props & {
  phone: boolean;
  multi: boolean;
  move: () => void;
  node?: QubixNode;
  title?: string;
  modalId?: string;
  query: string;
};

function matches(env: EmbeddedEnvironment, node: QubixNode, query: string): boolean {
  return (
    !query ||
    [blockName(env, node), (node.props as Record<string, unknown>)?.text]
      .join(" ")
      .toLowerCase()
      .includes(query) ||
    !!node.children?.some((n) => matches(env, n, query))
  );
}

function Row(props: RowProps) {
  const { node, environment, selected, selectedIds, modalId, onSelect } = props;
  const { resolvedCatalog } = environment;
  const id = node?.id;
  const container = !node || isBlockSlot(node);
  const ref = useRef<HTMLDivElement>(null);
  const [renaming, setRenaming] = useState(false);

  const beginRename = () => {
    if (!id) return;

    if (selected !== id) onSelect(id);

    setRenaming(true);
  };
  const [collapsed, setCollapsed] = useState<{ selected?: string }>();
  const open =
    !collapsed ||
    !!(
      selected &&
      selected !== collapsed.selected &&
      node &&
      findBlockById(node.children ?? [], selected)
    );

  const setOpen = (next: boolean) => {
    setCollapsed(next ? undefined : { selected });
  };

  const drag = (e: React.PointerEvent) => {
    if (!node) return;

    const ids = selectionForDrag(selectedIds, node.id);

    props.start(
      e,
      { type: "layer", id: node.id, ids },
      ids.length > 1 ? t("embedded.selectedCount", { count: ids.length }) : (name ?? node.type),
    );
  };
  const hidden = node && hiddenOn(node);
  const warning = variableWarning(node?.props, environment.pageConfig.vars);
  const raw = (node?.props as Record<string, unknown>)?.text;
  const text = typeof raw === "string" ? raw.slice(0, 55) : "";
  const name = node ? blockName(environment, node) : props.title;

  useEffect(() => {
    if (id && selected === id) {
      const handle = requestAnimationFrame(() => ref.current?.scrollIntoView({ block: "nearest" }));

      return () => cancelAnimationFrame(handle);
    }
  }, [id, selected]);

  if (node && !matches(environment, node, props.query)) return null;

  return (
    <>
      <div
        className={styles.row}
        ref={ref}
        data-layer-row=""
        data-qubix-node-id={id}
        data-modal={modalId}
        data-current={!!id && selectedIds.includes(id)}
        data-active={!!id && id === selected}
        data-hover={!!id && id === props.hover}
        onPointerEnter={() => props.onHover(id)}
        onPointerLeave={() => props.onHover(undefined)}
        onContextMenu={(e) => {
          if (id && !renaming) {
            e.preventDefault();
            beginRename();
          }
        }}
      >
        {node && container && (
          <button
            type="button"
            aria-label={name}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <ChevronDown /> : <ChevronRight />}
          </button>
        )}
        {node && renaming ? (
          <input
            className={styles.rename}
            type="text"
            aria-label={t("context.renameAria", { id: name ?? node.type })}
            defaultValue={name}
            autoFocus
            onFocus={(e) => e.currentTarget.select()}
            onBlur={(e) => {
              setRenaming(false);

              if (e.currentTarget.value !== name) props.rename(node.id, e.currentTarget.value);
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;

              if (e.key === "Escape" || e.key === "Enter") {
                e.preventDefault();
                e.stopPropagation();

                if (e.key === "Escape") e.currentTarget.value = name ?? "";

                e.currentTarget.blur();
              }
            }}
          />
        ) : node ? (
          <>
            <button
              onPointerDown={props.phone ? undefined : drag}
              onDoubleClick={props.phone ? undefined : beginRename}
              onKeyDown={(e) => {
                if (e.key === "F2") {
                  e.preventDefault();
                  beginRename();
                }
              }}
              aria-keyshortcuts="F2"
              type="button"
              aria-pressed={props.multi ? selectedIds.includes(node.id) : undefined}
              title={name}
              className={styles.layer}
              onClick={(e) =>
                onSelect(node.id, props.multi ? { ctrlKey: true, metaKey: false } : e)
              }
            >
              {props.multi && (
                <span aria-hidden="true">{selectedIds.includes(node.id) ? "☑" : "☐"}</span>
              )}
              <span className={styles.itemIcon}>
                {resolvedCatalog.find((x) => x.type === node.type)?.editor.layerIcon}
              </span>
              <span>
                {name}
                {text && <small> · {text}</small>}
              </span>
            </button>
            {warning && (
              <span title={warning}>
                <CircleAlert color="#c42626" size={15} aria-label={warning} />
              </span>
            )}
            {hidden && <VisibilityBadge hidden={hidden} compact />}
            {props.phone && (
              <button
                type="button"
                className={styles.handle}
                aria-label={t("embedded.move")}
                onPointerDown={drag}
              >
                <GripVertical />
              </button>
            )}
            <div className={styles.actions}>
              {props.phone && selected === node.id && (
                <PhoneLayerActions
                  node={node}
                  multiple={selectedIds.length > 1}
                  group={props.group}
                  ungroup={props.ungroup}
                  move={props.move}
                  toggleVisibility={props.toggleVisibility}
                />
              )}
              <button
                type="button"
                title={t("context.renameAria", { id: name ?? node.type })}
                onClick={beginRename}
              >
                <Pencil />
              </button>
              <button
                type="button"
                title={shortcutTitle(t("embedded.copy"), `${modifierLabel()}+D`)}
                onClick={() => props.duplicate(node.id)}
              >
                <Copy />
              </button>
              <button
                type="button"
                title={shortcutTitle(t("embedded.delete"), t("shortcuts.key.delete"))}
                onClick={() => props.remove(node.id)}
              >
                <Trash2 />
              </button>
            </div>
          </>
        ) : (
          <strong>{name}</strong>
        )}
      </div>
      {(open || props.query) && node?.children?.length ? (
        <div data-layer-branch="" className={styles.branch}>
          {node.children.map((child) => (
            <Row {...props} key={child.id} node={child} />
          ))}
        </div>
      ) : null}
    </>
  );
}

export default function LayersPanel(props: Props) {
  const { phone } = useEditorSession();
  const [multi, setMulti] = useState(false);
  const [moving, setMoving] = useState(false);
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const canvas = activeCanvas(props.environment.pageConfig, props.environment.openedModalId);

  if (phone && moving && props.selected) {
    return (
      <MovePicker
        key={props.selected}
        id={props.selected}
        ids={props.selectedIds}
        close={() => {
          setMoving(false);
          setSearch("");
        }}
      />
    );
  }

  const title =
    canvas.modalId && canvas.title ? modalContextLabel(canvas.title) : t("embedded.page");
  const row = {
    ...props,
    phone,
    multi,
    move: () => setMoving(true),
    query,
    modalId: canvas.modalId,
  };

  return (
    <>
      {phone && (
        <button
          type="button"
          aria-pressed={multi}
          onClick={() => {
            if (multi && props.selected) props.onSelect(props.selected);

            setMulti(!multi);
          }}
        >
          {multi ? t("phone.cancel") : t("phone.select")}
        </button>
      )}
      <SearchField placeholder={t("embedded.searchLayers")} value={search} onChange={setSearch} />
      <section key={canvas.modalId ?? "page"}>
        <Row {...row} title={title} />
        {canvas.blocks.map((node) => (
          <Row {...row} key={node.id} node={node} />
        ))}
      </section>
    </>
  );
}
