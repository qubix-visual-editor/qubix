import { Button, Dropdown, Input } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Copy,
  MoreVertical,
  Plus,
  Trash2,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { getListSearchAdapter } from "../../shared/searchAdapters";

import { AutoHeightTextArea } from "./AutoHeightTextArea";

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
  const adapterKey = field.searchPicker?.adapterKey;
  const adapter =
    adapterKey &&
    (environment.listSearchAdapters?.find((entry) => entry.key === adapterKey) ??
      getListSearchAdapter(adapterKey));
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [results, setResults] = useState<unknown[]>();
  const [status, setStatus] = useState("");
  const request = useRef<AbortController | undefined>(undefined);
  const label = field.label || t("embedded.list");
  const visibleOpenIndex = openIndex != null && openIndex < items.length ? openIndex : null;

  useEffect(() => () => request.current?.abort(), []);

  async function search(event: FormEvent<HTMLInputElement>) {
    if (!adapter) {
      return;
    }

    const query = event.currentTarget.value.trim();
    request.current?.abort();
    if (!query) {
      setResults(undefined);
      setStatus("");
      return;
    }

    const controller = new AbortController();
    request.current = controller;
    setStatus(t("embedded.loading"));
    try {
      const matches = await adapter.search({ query, signal: controller.signal, items });
      if (controller.signal.aborted) {
        return;
      }
      setResults(matches);
      setStatus(matches.length ? "" : t("embedded.none"));
    } catch (error) {
      if (!controller.signal.aborted) {
        setStatus(error instanceof Error ? error.message : t("embedded.failed"));
      }
    }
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
    } else if (visibleOpenIndex === target) {
      setOpenIndex(index);
    }
  }

  function itemTitle(item: unknown, index: number) {
    return field.getOptionLabel?.(item, index) || t("lists.itemFallback", { n: index + 1 });
  }

  if (visibleOpenIndex != null && items[visibleOpenIndex] !== undefined) {
    const item = items[visibleOpenIndex];
    const title = itemTitle(item, visibleOpenIndex);

    return (
      <div className={styles.drill}>
        <Button
          size="sm"
          variant="ghost"
          className={styles.drillBack}
          aria-label={t("lists.drillAria")}
          onPress={() => setOpenIndex(null)}
        >
          <ChevronLeft />
          {label}
        </Button>
        <strong className={styles.drillTitle}>{title}</strong>
        {render ? (
          render(item, (next) => replaceItem(visibleOpenIndex, next))
        ) : (
          <ItemValue value={item} onChange={(next) => replaceItem(visibleOpenIndex, next)} />
        )}
        <div className={styles.listActions}>
          <Button
            isIconOnly
            size="sm"
            variant="ghost"
            aria-label={t("lists.moveUp")}
            isDisabled={visibleOpenIndex === 0}
            onPress={() => moveItem(visibleOpenIndex, -1)}
          >
            <ArrowUp />
          </Button>
          <Button
            isIconOnly
            size="sm"
            variant="ghost"
            aria-label={t("lists.moveDown")}
            isDisabled={visibleOpenIndex === items.length - 1}
            onPress={() => moveItem(visibleOpenIndex, 1)}
          >
            <ArrowDown />
          </Button>
          {create ? (
            <Button
              isIconOnly
              size="sm"
              variant="ghost"
              aria-label={t("embedded.copy")}
              onPress={() => {
                onChange([
                  ...items.slice(0, visibleOpenIndex + 1),
                  structuredClone(item),
                  ...items.slice(visibleOpenIndex + 1),
                ]);
                setOpenIndex(visibleOpenIndex + 1);
              }}
            >
              <Copy />
            </Button>
          ) : null}
          <Button
            isIconOnly
            size="sm"
            variant="ghost"
            aria-label={t("embedded.delete")}
            onPress={() => {
              onChange(items.filter((_, itemIndex) => itemIndex !== visibleOpenIndex));
              setOpenIndex(null);
            }}
          >
            <Trash2 />
          </Button>
        </div>
      </div>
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
          {items.map((item, index) => {
            const title = itemTitle(item, index);
            const subtitle = field.getOptionSubtitle?.(item, index);
            const badge = field.getOptionBadge?.(item, index);
            const image = field.getOptionImage?.(item, index);

            return (
              <div key={index} className={styles.itemRow}>
                <button
                  type="button"
                  className={styles.itemOpen}
                  data-item-open=""
                  aria-label={t("lists.openItem", { title })}
                  onClick={() => setOpenIndex(index)}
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
                  <Dropdown.Trigger>
                    <Button
                      isIconOnly
                      size="sm"
                      variant="ghost"
                      aria-label={t("lists.actionsAria", { title })}
                    >
                      <MoreVertical />
                    </Button>
                  </Dropdown.Trigger>
                  <Dropdown.Popover data-qubix-popover={environment.scope} placement="bottom end">
                    <Dropdown.Menu
                      aria-label={t("lists.actionsAria", { title })}
                      onAction={(key) => {
                        if (key === "duplicate" && create) {
                          onChange([
                            ...items.slice(0, index + 1),
                            structuredClone(item),
                            ...items.slice(index + 1),
                          ]);
                        }
                        if (key === "delete") {
                          onChange(items.filter((_, itemIndex) => itemIndex !== index));
                        }
                        if (key === "move-up") moveItem(index, -1);
                        if (key === "move-down") moveItem(index, 1);
                      }}
                    >
                      {index > 0 ? (
                        <Dropdown.Item id="move-up" textValue={t("lists.moveUp")}>
                          <ArrowUp />
                          {t("lists.moveUp")}
                        </Dropdown.Item>
                      ) : null}
                      {index < items.length - 1 ? (
                        <Dropdown.Item id="move-down" textValue={t("lists.moveDown")}>
                          <ArrowDown />
                          {t("lists.moveDown")}
                        </Dropdown.Item>
                      ) : null}
                      {create ? (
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
          })}
        </div>
      ) : null}
      {adapter ? (
        <>
          <Input
            type="search"
            variant="secondary"
            fullWidth
            aria-label={field.searchPicker?.title ?? `Search ${field.label}`}
            placeholder={field.searchPicker?.searchPlaceholder ?? t("embedded.search")}
            onChange={(event) => void search(event)}
          />
          {status ? <small role="status">{status}</small> : null}
          {results?.map((result, index) => (
            <Button
              key={index}
              size="sm"
              variant="ghost"
              onPress={() => {
                const item = adapter.mapResultToListItem(result);
                const id = adapter.getListItemId(item);
                if (
                  id === undefined ||
                  !items.some((entry) => adapter.getListItemId(entry) === id)
                ) {
                  onChange([...items, item]);
                }
                if (!field.searchPicker?.keepOpenOnAdd) {
                  setResults(undefined);
                }
              }}
            >
              {adapter.getResultTitle(result)}
            </Button>
          ))}
        </>
      ) : null}
    </div>
  );
}

function ItemValue({ value, onChange }: { value: unknown; onChange: (next: unknown) => void }) {
  if (typeof value === "boolean") {
    return (
      <input type="checkbox" checked={value} onChange={(event) => onChange(event.target.checked)} />
    );
  }

  if (typeof value === "number") {
    return (
      <Input
        type="number"
        variant="secondary"
        fullWidth
        value={String(value)}
        onChange={(event) => onChange(event.target.valueAsNumber)}
      />
    );
  }

  if (typeof value === "string") {
    return <AutoHeightTextArea value={value} onChange={onChange} />;
  }

  if (value && typeof value === "object") {
    return (
      <div className={styles.list}>
        {Object.entries(value).map(([key, child]) => (
          <div key={key} className={styles.field}>
            <span>{Array.isArray(value) ? Number(key) + 1 : key}</span>
            <ItemValue
              value={child}
              onChange={(next) => {
                if (Array.isArray(value)) {
                  onChange(value.map((item, index) => (index === Number(key) ? next : item)));
                  return;
                }
                onChange({ ...value, [key]: next });
              }}
            />
          </div>
        ))}
      </div>
    );
  }

  return <AutoHeightTextArea value="" onChange={onChange} />;
}
