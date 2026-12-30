import { Input } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { File as FileIcon, Image as ImageIcon, Video as VideoIcon } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";

import { loadImageAspect } from "../media/loadImageAspect";
import { loadVideoAspect } from "../media/loadVideoAspect";

import styles from "./inspector.module.css";

import type { UrlEditorFieldMetadata } from "../../schema/editorFields";

type AcceptKind = "video" | "image" | "file";

function acceptKind(accept?: string[]): AcceptKind {
  if (!accept?.length) {
    return "file";
  }

  if (accept.some((entry) => entry.startsWith("video/"))) {
    return "video";
  }

  if (accept.some((entry) => entry.startsWith("image/"))) {
    return "image";
  }

  return "file";
}

function isDirectVideoUrl(url: string) {
  return /^(blob:|data:video\/)|\.(mp4|webm|ogg|mov|m4v)(\?|#|$)/i.test(url);
}

function Preview({ value, accept }: { value: string; accept?: string[] }) {
  const kind = acceptKind(accept);
  const Icon = kind === "video" ? VideoIcon : kind === "image" ? ImageIcon : FileIcon;

  if (!value) {
    return <Icon className={styles.placeholderIcon} />;
  }

  if (kind === "video" || (kind === "file" && isDirectVideoUrl(value))) {
    if (!isDirectVideoUrl(value)) {
      return <VideoIcon className={styles.placeholderIcon} />;
    }

    return (
      <video src={value} muted playsInline preload="metadata" className={styles.previewMedia} />
    );
  }

  if (kind === "image") {
    return (
      <img src={value} alt={t("properties.imagePreviewAlt")} className={styles.previewMedia} />
    );
  }

  return <Icon className={styles.placeholderIcon} />;
}

export function UrlField({
  field,
  value,
  onChange,
  upload,
}: {
  field: UrlEditorFieldMetadata;
  value: unknown;
  onChange: (value: unknown) => void;
  upload?: (file: File) => Promise<string>;
}) {
  const storedObject =
    typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  const stringValue = field.trackAspect ? String(storedObject.url ?? "") : String(value ?? "");
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);
  const latest = useRef(onChange);
  const pending = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canUpload = Boolean(upload && field.accept?.length);

  function write(raw: string) {
    pending.current?.abort();

    if (field.trackAspect) {
      latest.current({ url: raw });

      if (!raw) {
        return;
      }

      const task = new AbortController();

      pending.current = task;

      const load = field.accept?.some((entry) => entry.startsWith("video"))
        ? loadVideoAspect
        : loadImageAspect;

      void load(raw, task.signal)
        .then((aspect) => {
          if (!task.signal.aborted) {
            latest.current({ url: raw, aspect });
          }
        })
        .catch(() => {
          /* The URL remains editable without dimensions. */
        });

      return;
    }

    latest.current(raw);
  }

  function chooseFile(input: HTMLInputElement) {
    const file = input.files?.[0];

    input.value = "";

    if (file) void handleFile(file);
  }

  async function handleFile(file: File) {
    if (!upload) {
      return;
    }

    setUploadError("");
    setUploading(true);

    try {
      pending.current?.abort();

      const task = new AbortController();

      pending.current = task;

      const url = await upload(file);

      if (!task.signal.aborted) {
        write(url);
      }
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : t("embedded.failed"));
    } finally {
      setUploading(false);
    }
  }

  useLayoutEffect(() => {
    latest.current = onChange;
  }, [onChange]);

  useLayoutEffect(() => () => pending.current?.abort(), []);

  return (
    <div className={styles.urlField}>
      <div className={styles.urlRow} data-url-row="">
        {canUpload ? (
          <button
            type="button"
            className={styles.previewButton}
            aria-label={t("properties.uploadImage")}
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            <Preview value={stringValue} accept={field.accept} />
          </button>
        ) : stringValue && acceptKind(field.accept) === "image" ? (
          <div className={styles.previewButton} aria-hidden="true">
            <Preview value={stringValue} accept={field.accept} />
          </div>
        ) : null}
        <Input
          type="url"
          variant="secondary"
          fullWidth
          value={stringValue}
          placeholder={field.placeholder}
          disabled={uploading}
          onChange={(event) => write(event.target.value)}
        />
      </div>
      {canUpload ? (
        <input
          ref={fileInputRef}
          type="file"
          accept={field.accept?.join(",")}
          className={styles.hiddenFileInput}
          onChange={(event) => chooseFile(event.currentTarget)}
        />
      ) : null}
      {uploading ? <small role="status">{t("embedded.uploading")}</small> : null}
      {uploadError ? <small role="alert">{uploadError}</small> : null}
      {field.hint ? <small>{field.hint}</small> : null}
    </div>
  );
}
