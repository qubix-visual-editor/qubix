import { Input, ListBox, Select, TextArea } from "@heroui/react";
import { t, type MessageKey } from "@qubix-editor/locale";

import { type PageSeo } from "@/validation";

import { ImageUrlField } from "../../shared";
import { FieldLabel, SectionTitle } from "../formPrimitives";

import styles from "./styles.module.scss";

const ROBOTS_OPTION_KEYS = [
  { key: "index,follow", labelKey: "seo.robots.indexFollow" },
  { key: "noindex,follow", labelKey: "seo.robots.noindexFollow" },
  { key: "index,nofollow", labelKey: "seo.robots.indexNofollow" },
  { key: "noindex,nofollow", labelKey: "seo.robots.noindexNofollow" },
] as const satisfies ReadonlyArray<{ key: string; labelKey: MessageKey }>;

const OG_TYPE_OPTION_KEYS = [
  { key: "website", labelKey: "seo.ogType.website" },
  { key: "article", labelKey: "seo.ogType.article" },
  { key: "product", labelKey: "seo.ogType.product" },
] as const satisfies ReadonlyArray<{ key: string; labelKey: MessageKey }>;

const TWITTER_CARD_OPTION_KEYS = [
  { key: "summary", labelKey: "seo.twitterCard.summary" },
  { key: "summary_large_image", labelKey: "seo.twitterCard.summaryLargeImage" },
] as const satisfies ReadonlyArray<{ key: string; labelKey: MessageKey }>;

type SeoFieldsProps = {
  seo?: PageSeo;
  onChange: (seo: Partial<PageSeo>) => void;
};

function SeoSelect({
  label,
  selectedKey,
  options,
  onChange,
}: {
  label: string;
  selectedKey?: string;
  options: ReadonlyArray<{ key: string; label: string }>;
  onChange: (value: string | undefined) => void;
}) {
  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <Select
        aria-label={label}
        selectedKey={selectedKey ?? null}
        variant="secondary"
        fullWidth
        onSelectionChange={(key) => onChange(key ? String(key) : undefined)}
      >
        <Select.Trigger>
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <ListBox>
            {options.map((option) => (
              <ListBox.Item key={option.key} id={option.key} textValue={option.label}>
                {option.label}
              </ListBox.Item>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>
    </div>
  );
}

function resolveOptions(
  optionKeys: ReadonlyArray<{ key: string; labelKey: MessageKey }>,
): Array<{ key: string; label: string }> {
  return optionKeys.map(({ key, labelKey }) => ({ key, label: t(labelKey) }));
}

export function SeoFields({ seo, onChange }: SeoFieldsProps) {
  const robotsOptions = resolveOptions(ROBOTS_OPTION_KEYS);
  const ogTypeOptions = resolveOptions(OG_TYPE_OPTION_KEYS);
  const twitterCardOptions = resolveOptions(TWITTER_CARD_OPTION_KEYS);

  return (
    <div className={styles.root}>
      <div>
        <FieldLabel>{t("seo.pageTitle")}</FieldLabel>
        <Input
          value={seo?.title ?? ""}
          placeholder={t("seo.pageTitlePlaceholder")}
          variant="secondary"
          fullWidth
          onChange={(event) => onChange({ title: event.target.value })}
        />
        <p className={styles.hint}>{t("seo.titleHint")}</p>
      </div>

      <div>
        <FieldLabel>{t("seo.description")}</FieldLabel>
        <TextArea
          value={seo?.description ?? ""}
          placeholder={t("seo.descriptionPlaceholder")}
          variant="secondary"
          fullWidth
          rows={2}
          onChange={(event) => onChange({ description: event.target.value })}
        />
        <p className={styles.hint}>{t("seo.descriptionHint")}</p>
      </div>

      <div>
        <FieldLabel>{t("seo.canonicalUrl")}</FieldLabel>
        <Input
          type="url"
          value={seo?.canonicalUrl ?? ""}
          placeholder={t("seo.canonicalPlaceholder")}
          variant="secondary"
          fullWidth
          onChange={(event) => onChange({ canonicalUrl: event.target.value })}
        />
      </div>

      <SeoSelect
        label={t("seo.indexing")}
        selectedKey={seo?.robots}
        options={robotsOptions}
        onChange={(value) => onChange({ robots: value as PageSeo["robots"] | undefined })}
      />

      <SectionTitle>{t("seo.openGraph")}</SectionTitle>

      <div>
        <FieldLabel>{t("seo.title")}</FieldLabel>
        <Input
          value={seo?.og?.title ?? ""}
          placeholder={t("seo.ogTitlePlaceholder")}
          variant="secondary"
          fullWidth
          onChange={(event) => onChange({ og: { title: event.target.value } })}
        />
      </div>

      <div>
        <FieldLabel>{t("seo.description")}</FieldLabel>
        <TextArea
          value={seo?.og?.description ?? ""}
          placeholder={t("seo.ogDescriptionPlaceholder")}
          variant="secondary"
          fullWidth
          rows={2}
          onChange={(event) => onChange({ og: { description: event.target.value } })}
        />
      </div>

      <ImageUrlField
        label={t("seo.image")}
        value={seo?.og?.image ?? ""}
        placeholder={t("seo.imagePlaceholder")}
        hint={t("seo.imageHint")}
        accept={["image/*"]}
        onChange={(value) => onChange({ og: { image: value } })}
      />

      <SeoSelect
        label={t("seo.type")}
        selectedKey={seo?.og?.type}
        options={ogTypeOptions}
        onChange={(value) =>
          onChange({
            og: { type: value as NonNullable<PageSeo["og"]>["type"] | undefined },
          })
        }
      />

      <SectionTitle>{t("seo.twitter")}</SectionTitle>

      <SeoSelect
        label={t("seo.card")}
        selectedKey={seo?.twitter?.card}
        options={twitterCardOptions}
        onChange={(value) =>
          onChange({
            twitter: {
              card: value as NonNullable<PageSeo["twitter"]>["card"] | undefined,
            },
          })
        }
      />

      <div>
        <FieldLabel>{t("seo.title")}</FieldLabel>
        <Input
          value={seo?.twitter?.title ?? ""}
          placeholder={t("seo.twitterTitlePlaceholder")}
          variant="secondary"
          fullWidth
          onChange={(event) => onChange({ twitter: { title: event.target.value } })}
        />
      </div>

      <div>
        <FieldLabel>{t("seo.description")}</FieldLabel>
        <TextArea
          value={seo?.twitter?.description ?? ""}
          placeholder={t("seo.twitterDescriptionPlaceholder")}
          variant="secondary"
          fullWidth
          rows={2}
          onChange={(event) => onChange({ twitter: { description: event.target.value } })}
        />
      </div>

      <ImageUrlField
        label={t("seo.image")}
        value={seo?.twitter?.image ?? ""}
        placeholder={t("seo.imagePlaceholder")}
        hint={t("seo.imageHint")}
        accept={["image/*"]}
        onChange={(value) => onChange({ twitter: { image: value } })}
      />
    </div>
  );
}
