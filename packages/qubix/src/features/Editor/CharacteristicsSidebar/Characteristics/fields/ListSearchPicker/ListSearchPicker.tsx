import { Button, ComboBox, FieldError, Input, ListBox, TextField, Tooltip } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import clsx from "clsx";
import { LoaderCircle, RefreshCw, X } from "lucide-react";
import { useRef, useState } from "react";

import { LIST_SEARCH_REFRESH_CONTEXT, type ListSearchAdapter } from "@/shared/searchAdapters";

import { FieldLabel } from "../../../shared";
import { useListSearchQuery } from "../useListSearchQuery";

import styles from "./styles.module.scss";

type ListSearchPickerMode = "list" | "single";

type ListSearchPickerProps = {
  adapter: ListSearchAdapter;
  title?: string;
  searchPlaceholder?: string;
  mode?: ListSearchPickerMode;
  replaceIndex?: number | null;
  replaceTitle?: string;
  showLabel?: boolean;
  showReplaceHeader?: boolean;
  refreshItems?: unknown[];
  onRefreshItems?: (items: unknown[]) => void;
  onClose?: () => void;
  onSelectItem: (item: unknown) => void;
};

type ComboBoxKey = string | number;

export function ListSearchPicker({
  adapter,
  title,
  searchPlaceholder,
  mode = "list",
  replaceIndex = null,
  replaceTitle,
  showLabel = true,
  showReplaceHeader = true,
  refreshItems,
  onRefreshItems,
  onClose,
  onSelectItem,
}: ListSearchPickerProps) {
  const pickerRef = useRef<HTMLDivElement | null>(null);
  const contexts = adapter.contexts;
  const hasContexts = Boolean(contexts?.length);
  const [query, setQuery] = useState("");
  const [selectedKey, setSelectedKey] = useState<ComboBoxKey | null>(null);
  const [contextId, setContextId] = useState<string | undefined>(contexts?.[0]?.id);

  const { results, isLoading, error, resetResults, runSearch } = useListSearchQuery({
    adapter,
    query,
    context: hasContexts ? contextId : undefined,
    enabled: true,
  });

  const showRefreshButton = Boolean(adapter.refreshable && onRefreshItems);
  const canRefresh = Boolean(refreshItems?.length);

  const handleRefresh = async () => {
    if (!onRefreshItems || !refreshItems?.length) return;

    const nextResults = await runSearch({
      query: "",
      context: LIST_SEARCH_REFRESH_CONTEXT,
      items: refreshItems,
    });

    if (nextResults.length === 0) return;

    onRefreshItems(nextResults.map((result) => adapter.mapResultToListItem(result)));
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
    if (!value.trim()) {
      resetResults();
    }
  };

  const getResultKey = (result: unknown, index: number): string =>
    String(adapter.getListItemId(adapter.mapResultToListItem(result)) ?? index);

  const handleSelectionChange = (key: ComboBoxKey | null) => {
    setSelectedKey(key);
    if (key === null) return;

    const result = results.find((item, index) => getResultKey(item, index) === String(key));
    if (!result) return;

    onSelectItem(adapter.mapResultToListItem(result));
    setSelectedKey(null);

    window.requestAnimationFrame(() => {
      pickerRef.current?.querySelector("input")?.focus();
    });
  };

  const replaceHeader =
    replaceIndex !== null
      ? replaceTitle
        ? t("lists.replaceHeaderWithTitle", { n: replaceIndex + 1, title: replaceTitle })
        : t("lists.replaceHeader", { n: replaceIndex + 1 })
      : null;

  return (
    <div ref={pickerRef} className={styles.root}>
      {mode === "list" && showReplaceHeader && replaceIndex !== null ? (
        <div className={styles.replaceHeader}>
          <p className={styles.replaceTitle}>{replaceHeader}</p>
          <Button
            isIconOnly
            size="sm"
            variant="ghost"
            aria-label={t("lists.closeSearch")}
            onPress={onClose}
          >
            <X className={styles.closeIcon} />
          </Button>
        </div>
      ) : null}

      <TextField isInvalid={Boolean(error)}>
        {showLabel && title ? (
          <div className={styles.labelRow}>
            <FieldLabel>{title}</FieldLabel>
            {showRefreshButton ? (
              <Button
                isIconOnly
                size="sm"
                variant="ghost"
                className={styles.refreshButton}
                aria-label={t("lists.refreshList")}
                isDisabled={!canRefresh || isLoading}
                onPress={handleRefresh}
              >
                {isLoading ? (
                  <LoaderCircle className={styles.spinner} aria-hidden />
                ) : (
                  <RefreshCw className={styles.refreshIcon} aria-hidden />
                )}
              </Button>
            ) : null}
          </div>
        ) : showRefreshButton ? (
          <div className={styles.refreshRow}>
            <Button
              isIconOnly
              size="sm"
              variant="ghost"
              className={styles.refreshButton}
              aria-label={t("lists.refreshList")}
              isDisabled={!canRefresh || isLoading}
              onPress={handleRefresh}
            >
              {isLoading ? (
                <LoaderCircle className={styles.spinner} aria-hidden />
              ) : (
                <RefreshCw className={styles.refreshIcon} aria-hidden />
              )}
            </Button>
          </div>
        ) : null}
        {hasContexts && contexts ? (
          <div
            className={styles.contextBadges}
            role="radiogroup"
            aria-label={t("lists.searchContextAria")}
          >
            {contexts.map((option) => {
              const isActive = option.id === contextId;

              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  className={clsx(styles.contextBadge, isActive && styles.contextBadgeActive)}
                  onClick={() => setContextId(option.id)}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        ) : null}
        <ComboBox
          inputValue={query}
          selectedKey={selectedKey}
          menuTrigger="focus"
          defaultFilter={() => true}
          allowsEmptyCollection
          variant="secondary"
          fullWidth
          onInputChange={handleQueryChange}
          onSelectionChange={handleSelectionChange}
        >
          <ComboBox.InputGroup>
            <Input placeholder={searchPlaceholder} variant="secondary" />
            <ComboBox.Trigger aria-label={isLoading ? t("lists.loading") : undefined}>
              {isLoading ? <LoaderCircle className={styles.spinner} aria-hidden /> : undefined}
            </ComboBox.Trigger>
          </ComboBox.InputGroup>
          <ComboBox.Popover className={styles.popover}>
            <ListBox>
              {results.map((result, index) => {
                const key = getResultKey(result, index);
                const titleText = adapter.getResultTitle(result);
                const subtitleText = adapter.getResultSubtitle?.(result);
                const imageSrc = adapter.getResultImage?.(result);

                return (
                  <ListBox.Item key={key} id={key} textValue={titleText}>
                    <div className={styles.resultRow}>
                      {imageSrc ? (
                        <Tooltip delay={300}>
                          <Tooltip.Trigger>
                            <span className={styles.resultImageWrap}>
                              <img src={imageSrc} alt={titleText} className={styles.resultImage} />
                            </span>
                          </Tooltip.Trigger>
                          <Tooltip.Content placement="left" className={styles.resultImageTooltip}>
                            <img
                              src={imageSrc}
                              alt={titleText}
                              className={styles.resultImagePreview}
                            />
                          </Tooltip.Content>
                        </Tooltip>
                      ) : (
                        <div className={styles.resultPlaceholder} />
                      )}
                      <div className={styles.resultText}>
                        <div className={styles.resultTitle}>{titleText}</div>
                        {subtitleText ? (
                          <div className={styles.resultSubtitle}>{subtitleText}</div>
                        ) : null}
                      </div>
                    </div>
                  </ListBox.Item>
                );
              })}
            </ListBox>
          </ComboBox.Popover>
        </ComboBox>
        {error ? <FieldError>{error}</FieldError> : null}
      </TextField>
      {adapter.hint ? <p className={styles.hint}>{adapter.hint}</p> : null}
    </div>
  );
}
