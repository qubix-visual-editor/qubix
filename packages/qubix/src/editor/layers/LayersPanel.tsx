import { t } from "@qubix-editor/locale";
import { CircleAlert, ChevronDown, ChevronRight, Copy, Pencil, Trash2 } from "lucide-react";
import { useRef, useState, useEffect } from "react";

import { activeCanvas } from "../../document/canvas";
import { isBlockSlot } from "../../document/isSlot";
import { findBlockById } from "../../document/tree/treeUtils";
import { hiddenOn } from "../../document/visibility";
import { blockName } from "../core/commands/blockName";
import { selectionForDrag } from "../core/selection/selection";
import { modifierLabel, shortcutTitle } from "../hotkeys/keys";
import { modalContextLabel } from "../ui/modalContextLabel";
import { SearchField } from "../ui/SearchField";
import { variableWarning } from "../ui/variableWarning";
import { VisibilityBadge } from "../ui/VisibilityBadge";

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
  remove: (id: string) => void;
};
type RowProps = Props & { node?: QubixNode; title?: string; modalId?: string; query: string };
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
              onPointerDown={(e) => {
                const ids = selectionForDrag(selectedIds, node.id);

                props.start(
                  e,
                  { type: "layer", id: node.id, ids },
                  ids.length > 1
                    ? t("embedded.selectedCount", { count: ids.length })
                    : (name ?? node.type),
                );
              }}
              onDoubleClick={beginRename}
              onKeyDown={(e) => {
                if (e.key === "F2") {
                  e.preventDefault();
                  beginRename();
                }
              }}
              aria-keyshortcuts="F2"
              type="button"
              title={name}
              className={styles.layer}
              onClick={(e) => onSelect(node.id, e)}
            >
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
            <div className={styles.actions}>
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
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const canvas = activeCanvas(props.environment.pageConfig, props.environment.openedModalId);
  const tree = (nodes: QubixNode[], title: string, modalId?: string) => (
    <section key={modalId ?? "page"}>
      <Row {...props} query={query} title={title} modalId={modalId} />
      {nodes.map((node) => (
        <Row {...props} query={query} key={node.id} node={node} modalId={modalId} />
      ))}
    </section>
  );

  return (
    <>
      <SearchField placeholder={t("embedded.searchLayers")} value={search} onChange={setSearch} />
      {tree(
        canvas.blocks,
        canvas.modalId && canvas.title ? modalContextLabel(canvas.title) : t("embedded.page"),
        canvas.modalId,
      )}
    </>
  );
}
