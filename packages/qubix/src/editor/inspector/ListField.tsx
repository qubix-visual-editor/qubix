import { Button, buttonVariants, Dropdown, Input } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { ArrowDown, ArrowUp, ChevronRight, Copy, MoreVertical, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { ListItemEditor, type ListItemActions } from "./ListItemEditor";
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

export function ListField({ field, value, onChange, environment, create, render }: ListFieldProps) {
  const items = Array.isArray(value) ? value : [];
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const label = field.label || t("embedded.list");
  const visibleOpenIndex = openIndex != null && openIndex < items.length ? openIndex : null;

  function actionsFor(index: number) {
    return {
      count: items.length,
      canDuplicate: !!create,
      move: (offset: number) => moveItem(index, offset),
      duplicate: () => duplicate(index),
      remove: () => remove(index),
    };
  }

  function duplicate(index: number) {
    if (!create) return;

    onChange([
      ...items.slice(0, index + 1),
      structuredClone(items[index]),
      ...items.slice(index + 1),
    ]);

    if (visibleOpenIndex === index) setOpenIndex(index + 1);
  }

  function remove(index: number) {
    onChange(items.filter((_, itemIndex) => itemIndex !== index));
    setOpenIndex(null);
  }

  function replaceItem(index: number, next: unknown) {
    onChange(items.map((entry, itemIndex) => (itemIndex === index ? next : entry)));
  }

  function moveItem(index: number, offset: number) {
    const next = [...items];
    const target = index + offset;

    if (target < 0 || target >= next.length) {
      return;
    }

    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);

    if (visibleOpenIndex === index) {
      setOpenIndex(target);
    }
  }

  function itemTitle(item: unknown, index: number) {
    return field.getOptionLabel?.(item, index) || t("lists.itemFallback", { n: index + 1 });
  }

  if (visibleOpenIndex != null && items[visibleOpenIndex] !== undefined) {
    const index = visibleOpenIndex;
    const item = items[index];
    return (
      <ListItemEditor
        item={item}
        title={itemTitle(item, index)}
        label={label}
        index={index}
        {...actionsFor(index)}
        render={render}
        onChange={(next) => replaceItem(index, next)}
        close={() => setOpenIndex(null)}
      />
    );
  }

  return (
    <div className={styles.list}>
      {create ? (
        <Button
          size="sm"
          variant="secondary"
          className={styles.addItem}
          aria-label={t("lists.addItemAria", { label })}
          onPress={() => onChange([...items, create()])}
        >
          <Plus />
          {label}
        </Button>
      ) : (
        <span className={styles.listLabel}>{label}</span>
      )}
      {items.length ? (
        <div className={styles.itemList}>
          {items.map((item, index) => (
            <ListRow
              key={index}
              item={item}
              index={index}
              field={field}
              title={itemTitle(item, index)}
              scope={environment.scope}
              open={() => setOpenIndex(index)}
              {...actionsFor(index)}
            />
          ))}
        </div>
      ) : null}
      <ListSearchPicker field={field} environment={environment} items={items} onChange={onChange} />
    </div>
  );
}

type ListRowProps = ListItemActions & {
  item: unknown;
  index: number;
  title: string;
  field: ListEditorFieldMetadata;
  scope: string;
  open: () => void;
};

function ListRow({
  item,
  index,
  title,
  field,
  scope,
  open,
  count,
  move,
  duplicate,
  canDuplicate,
  remove,
}: ListRowProps) {
  const subtitle = field.getOptionSubtitle?.(item, index);
  const badge = field.getOptionBadge?.(item, index);
  const image = field.getOptionImage?.(item, index);

  return (
    <div className={styles.itemRow}>
      <button
        type="button"
        className={styles.itemOpen}
        data-item-open=""
        aria-label={t("lists.openItem", { title })}
        onClick={open}
      >
        {image ? (
          <img src={image} alt="" className={styles.listThumb} />
        ) : (
          <span className={styles.itemIndex}>{index + 1}</span>
        )}
        <span className={styles.listCopy}>
          <strong>{title}</strong>
          {subtitle ? <small>{subtitle}</small> : null}
        </span>
        {badge ? <em>{badge}</em> : null}
        <ChevronRight />
      </button>
      <Dropdown>
        <Dropdown.Trigger
          className={buttonVariants({ isIconOnly: true, size: "sm", variant: "ghost" })}
          aria-label={t("lists.actionsAria", { title })}
        >
          <MoreVertical />
        </Dropdown.Trigger>
        <Dropdown.Popover data-qubix-popover={scope} placement="bottom end">
          <Dropdown.Menu
            aria-label={t("lists.actionsAria", { title })}
            onAction={(key) => {
              if (key === "duplicate") duplicate();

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
            {canDuplicate ? (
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

  if (!adapter) return null;

  const addResult = (result: unknown) => {
    const item = adapter.mapResultToListItem(result);
    const id = adapter.getListItemId(item);

    if (id === undefined || !items.some((entry) => adapter.getListItemId(entry) === id)) {
      onChange([...items, item]);
    }

    if (!field.searchPicker?.keepOpenOnAdd) clear();
  };
  return (
    <>
      <Input
        type="search"
        variant="secondary"
        fullWidth
        aria-label={field.searchPicker?.title ?? `Search ${field.label}`}
        placeholder={field.searchPicker?.searchPlaceholder ?? t("embedded.search")}
        onChange={(event) => void search(event.currentTarget.value)}
      />
      {status ? <small role="status">{status}</small> : null}
      {results?.map((result, index) => (
        <Button key={index} size="sm" variant="ghost" onPress={() => addResult(result)}>
          {adapter.getResultTitle(result)}
        </Button>
      ))}
    </>
  );
}
