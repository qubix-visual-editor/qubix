import { Input, toast } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import { File as FileIcon, Image as ImageIcon, Video as VideoIcon } from "lucide-react";
import { type ChangeEvent, useRef, useState } from "react";

import { useEditorApi } from "@/shared/editorApiContext";

import { FieldLabel } from "../FieldLabel";

import styles from "./styles.module.scss";

type FileUrlFieldProps = {
  label: string;
  labelResponsive?: boolean;
  value?: string;
  placeholder?: string;
  hint?: string;
  accept?: string[];
  onChange: (value: string) => void;
};

type AcceptKind = "video" | "image" | "file";

function acceptKind(accept?: string[]): AcceptKind {
  if (!accept?.length) return "file";
  if (accept.some((entry) => entry.startsWith("video/"))) return "video";
  if (accept.some((entry) => entry.startsWith("image/"))) return "image";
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

export function FileUrlField({
  label,
  labelResponsive,
  value = "",
  placeholder,
  hint,
  accept,
  onChange,
}: FileUrlFieldProps) {
  const { persistence } = useEditorApi();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const acceptValue = accept?.length ? accept.join(",") : undefined;

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploadError(null);
    setIsUploading(true);

    persistence
      .uploadFile(file)
      .then((nextUrl) => {
        if (nextUrl) onChange(nextUrl);
      })
      .catch(() => {
        const message = t("properties.uploadFailed");
        setUploadError(message);
        toast.danger(t("properties.uploadErrorTitle"), { description: message });
      })
      .finally(() => {
        setIsUploading(false);
      });
  };

  return (
    <div>
      <FieldLabel responsive={labelResponsive}>{label}</FieldLabel>
      <div className={styles.stack}>
        <div className={styles.row}>
          {acceptValue ? (
            <button
              type="button"
              aria-label={t("properties.uploadImage")}
              disabled={isUploading}
              className={styles.uploadButton}
              onClick={() => {
                if (!isUploading) fileInputRef.current?.click();
              }}
            >
              <Preview value={value} accept={accept} />
            </button>
          ) : null}
          <Input
            type="url"
            value={value}
            placeholder={placeholder}
            variant="secondary"
            fullWidth
            className={styles.input}
            disabled={isUploading}
            onChange={(event) => onChange(event.target.value)}
          />
        </div>
        {acceptValue ? (
          <input
            ref={fileInputRef}
            type="file"
            accept={acceptValue}
            className={styles.hiddenFileInput}
            onChange={handleFileChange}
          />
        ) : null}
        {uploadError ? <p className={styles.error}>{uploadError}</p> : null}
        {hint ? <p className={styles.hint}>{hint}</p> : null}
      </div>
    </div>
  );
}

export const ImageUrlField = FileUrlField;
