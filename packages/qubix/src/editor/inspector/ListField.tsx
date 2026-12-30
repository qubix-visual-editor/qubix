import { Button, Dropdown } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronRight,
  Copy,
  Ellipsis,
  GripVertical,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useRef, useState } from "react";

import { ListItemEditor } from "./ListItemEditor";
import { useListReorder } from "./useListReorder";
import { useListSearch } from "./useListSearch";

import styles from "./inspector.module.css";

import type { ListEditorFieldMetadata } from "../../schema/editorFields";
import type { EmbeddedEnvironment } from "../provider/context";

type ListFieldProps = {
  create?: () => unknown;
  render?: (item: unknown, change: (value: unknown) => void) => React.ReactNode;
  field: ListEditorFieldMetadata;
  value: unknown;
  onChange: (items: unknown[]) => void;
  environment: EmbeddedEnvironment;
};

function moved<T>(items: T[], from: number, to: number) {
  const next = [...items];
  const [item] = next.splice(from, 1);

  next.splice(to, 0, item);

  return next;
}

function insertionMarker(before: number | null | undefined, index: number, count: number) {
  if (before === index) return "before";

  if (before === count && index === count - 1) return "after";
}

export function ListField({ field, value, onChange, environment, create, render }: ListFieldProps) {
  const items = Array.isArray(value) ? value : [];
  // List items can be primitives or duplicates. Keep local keys out of the saved data.
  const [order, setOrder] = useState<number[]>([]);
  const [openKey, setOpenKey] = useState<number>();
  const nextKey = order.reduce((next, key) => Math.max(next, key + 1), 0);
  const keys = items.map((_, index) => order[index] ?? nextKey + index);
  const label = field.label || t("embedded.list");
  const { list, preview, start } = useListReorder(moveItem);

  function duplicate(index: number) {
    const copyKey = nextKey + items.length;
    const next = [...items];

    next.splice(index + 1, 0, structuredClone(items[index]));

    if (openKey === keys[index]) setOpenKey(copyKey);

    setOrder([...keys.slice(0, index + 1), copyKey, ...keys.slice(index + 1)]);
    onChange(next);
  }

  function remove(index: number) {
    if (openKey === keys[index]) setOpenKey(undefined);

    setOrder(keys.filter((_, i) => i !== index));
    onChange(items.filter((_, i) => i !== index));
  }

  function moveItem(from: number, to: number) {
    if (from === to || to < 0 || to >= items.length) return;

    setOrder(moved(keys, from, to));
    onChange(moved(items, from, to));
  }

  return (
    <div className={styles.list}>
      <div className={styles.listHeader}>
        <span className={styles.listLabel}>{label}</span>
        <span className={styles.count}>{items.length}</span>
        {create && (
          <Button
            isIconOnly
            size="sm"
            variant="ghost"
            className={styles.iconButton}
            aria-label={t("lists.addItemAria", { label })}
            onPress={() => onChange([...items, create()])}
          >
            <Plus />
          </Button>
        )}
      </div>
      <ListSearchPicker field={field} environment={environment} items={items} onChange={onChange} />
      {items.length > 0 && (
        <div ref={list} data-reorder-list="" className={styles.itemList}>
          {items.map((item, index) => {
            const key = keys[index];
            const expanded = openKey === key;

            return (
              <div
                key={key}
                className={styles.entry}
                data-dragging={preview?.from === index || undefined}
                data-insert={insertionMarker(preview?.before, index, items.length)}
              >
                <ListRow
                  item={item}
                  index={index}
                  field={field}
                  scope={environment.scope}
                  expanded={expanded}
                  open={() => setOpenKey(expanded ? undefined : key)}
                  count={items.length}
                  startDrag={(event) => start(event, index)}
                  move={(offset) => moveItem(index, index + offset)}
                  duplicate={create ? () => duplicate(index) : undefined}
                  remove={() => remove(index)}
                />
                {expanded && (
                  <ListItemEditor
                    item={item}
                    render={render}
                    onChange={(next) =>
                      onChange(items.map((entry, i) => (i === index ? next : entry)))
                    }
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

type ListRowProps = {
  expanded: boolean;
  startDrag: React.PointerEventHandler;
  count: number;
  move: (offset: number) => void;
  duplicate?: () => void;
  remove: () => void;
  item: unknown;
  index: number;
  field: ListEditorFieldMetadata;
  scope: string;
  open: () => void;
};

function ListRow({
  item,
  index,
  field,
  scope,
  open,
  expanded,
  startDrag,
  count,
  move,
  duplicate,
  remove,
}: ListRowProps) {
  const title = field.getOptionLabel?.(item, index) || t("lists.itemFallback", { n: index + 1 });
  const subtitle = field.getOptionSubtitle?.(item, index);
  const badge = field.getOptionBadge?.(item, index);
  const image = field.getOptionImage?.(item, index);

  return (
    <div className={styles.itemRow} data-expanded={expanded}>
      {count > 1 && (
        <span
          data-list-grip=""
          className={styles.grip}
          aria-hidden="true"
          onPointerDown={startDrag}
        >
          <GripVertical />
        </span>
      )}
      <button
        type="button"
        className={styles.itemOpen}
        data-item-open=""
        aria-expanded={expanded}
        aria-label={expanded ? title : t("lists.openItem", { title })}
        onClick={open}
      >
        {image && <img src={image} alt="" className={styles.listThumb} />}
        <span className={styles.listCopy}>
          <strong>{title}</strong>
          {subtitle ? <small>{subtitle}</small> : null}
        </span>
        {badge ? <em>{badge}</em> : null}
        <ChevronRight />
      </button>
      <Dropdown>
        <Dropdown.Trigger
          className={styles.iconButton}
          aria-label={t("lists.actionsAria", { title })}
        >
          <Ellipsis />
        </Dropdown.Trigger>
        <Dropdown.Popover data-qubix-popover={scope} placement="bottom end">
          <Dropdown.Menu
            aria-label={t("lists.actionsAria", { title })}
            onAction={(key) => {
              if (key === "duplicate") duplicate?.();

              if (key === "delete") remove();

              if (key === "move-up") move(-1);

              if (key === "move-down") move(1);
            }}
          >
            {index > 0 ? (
              <Dropdown.Item id="move-up" textValue={t("lists.moveUp")}>
                <ArrowUp />
                {t("lists.moveUp")}
              </Dropdown.Item>
            ) : null}
            {index < count - 1 ? (
              <Dropdown.Item id="move-down" textValue={t("lists.moveDown")}>
                <ArrowDown />
                {t("lists.moveDown")}
              </Dropdown.Item>
            ) : null}
            {duplicate ? (
              <Dropdown.Item id="duplicate" textValue={t("lists.duplicate")}>
                <Copy />
                {t("lists.duplicate")}
              </Dropdown.Item>
            ) : null}
            <Dropdown.Item id="delete" textValue={t("lists.delete")}>
              <Trash2 />
              {t("lists.delete")}
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown.Popover>
      </Dropdown>
    </div>
  );
}

function matchRank(name: string, term: string, match: number) {
  if (name === term) return 0;

  if (match === 0) return 1;

  return match > 0 ? 2 : 3;
}

function ListSearchPicker({
  field,
  environment,
  items,
  onChange,
}: {
  field: ListEditorFieldMetadata;
  environment: EmbeddedEnvironment;
  items: unknown[];
  onChange: (items: unknown[]) => void;
}) {
  const { adapter, results, status, search, clear } = useListSearch(field, environment, items);
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);

  if (!adapter) return null;

  const term = query.trim().toLowerCase();
  const ids = new Set(items.map((item) => adapter.getListItemId(item)));
  const suggestions = results
    ?.map((result) => {
      const title = adapter.getResultTitle(result);
      const name = title.toLowerCase();
      const match = name.indexOf(term);
      const item = adapter.mapResultToListItem(result);
      const id = adapter.getListItemId(item);

      return {
        title,
        match,
        rank: matchRank(name, term, match),
        item,
        added: id !== undefined && ids.has(id),
        subtitle: adapter.getResultSubtitle?.(result),
        image: adapter.getResultImage?.(result),
      };
    })
    .sort((a, b) => a.rank - b.rank);

  function add(item: unknown) {
    onChange([...items, item]);

    if (!field.searchPicker?.keepOpenOnAdd) {
      clear();
      setQuery("");
    }

    input.current?.focus({ preventScroll: true });
  }

  return (
    <div className={styles.picker}>
      <div className={styles.searchBox}>
        <Search size={15} aria-hidden="true" />
        <input
          ref={input}
          type="search"
          spellCheck={false}
          autoComplete="off"
          value={query}
          aria-label={field.searchPicker?.title ?? `Search ${field.label}`}
          placeholder={field.searchPicker?.searchPlaceholder ?? t("embedded.search")}
          onChange={(event) => {
            setQuery(event.currentTarget.value);
            void search(event.currentTarget.value);
          }}
        />
      </div>
      {status && (
        <div role="status" className={styles.searchStatus}>
          {status}
        </div>
      )}
      {suggestions?.length ? (
        <div className={styles.suggestions} key={term}>
          {suggestions.map(({ title, match, subtitle, image, added, item }, index) => (
            <button
              type="button"
              className={styles.suggestion}
              key={index}
              disabled={added}
              onClick={() => add(item)}
              title={title}
            >
              {image && <img className={styles.listThumb} alt="" src={image} />}
              <span className={styles.listCopy}>
                <strong>
                  {match < 0 ? (
                    title
                  ) : (
                    <>
                      {title.slice(0, match)}
                      <mark>{title.slice(match, match + term.length)}</mark>
                      {title.slice(match + term.length)}
                    </>
                  )}
                </strong>
                {subtitle && <small>{subtitle}</small>}
              </span>
              {added ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
