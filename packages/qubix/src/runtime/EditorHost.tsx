import { QubixLogo } from "@qubix-editor/brand";
import { t } from "@qubix-editor/locale";
import { useEffect, useMemo, useState, type JSX, type ReactNode } from "react";

import { getInitialEditorTheme } from "@/features/Editor/models";

import { type ComponentsMap } from "../integration";
import { type RenderModalParams } from "../pages/Editor";
import { createEditorInstance } from "../renderEditor";
import { type EditorRuntime } from "../shared/editorApiContext";
import { type PageConfig, type QubixNode } from "../validation";

import { type EditorPersistence } from "./publicCatalogTypes";

import styles from "./EditorHost.module.scss";

type QubixProviderData = Record<string, unknown>;

type EditorHostProps<
  Node extends QubixNode = QubixNode,
  TData extends QubixProviderData = QubixProviderData,
> = {
  persistence: EditorPersistence;
  runtime: EditorRuntime<Node>;
  components: ComponentsMap<Node>;
  providerData?: TData;
  renderModal?: (params: RenderModalParams) => ReactNode;
  renderLoading?: () => ReactNode;
  renderError?: (error: unknown) => ReactNode;
};

type EditorHostState =
  | { status: "loading" }
  | { status: "error"; error: unknown }
  | { status: "ready"; content: PageConfig };

function DefaultEditorLoading() {
  const theme = useMemo(() => getInitialEditorTheme(), []);

  return (
    <div
      data-qubix-editor
      data-theme={theme}
      className={styles.loadingShell}
      aria-busy="true"
      aria-label={t("host.loadingAriaLabel")}
    >
      <div className={styles.loadingContent}>
        <QubixLogo className={styles.logo} />
        <div className={styles.progressTrack}>
          <div className={styles.progressBar} />
        </div>
      </div>
    </div>
  );
}

function DefaultEditorError({ error }: { error: unknown }) {
  const message = error instanceof Error ? error.message : t("host.loadFailed");
  const theme = useMemo(() => getInitialEditorTheme(), []);

  return (
    <div data-qubix-editor data-theme={theme} className={styles.loadingShell} role="alert">
      <div className={styles.status}>{message}</div>
    </div>
  );
}

type MountedEditorProps<
  Node extends QubixNode = QubixNode,
  TData extends QubixProviderData = QubixProviderData,
> = Omit<EditorHostProps<Node, TData>, "renderLoading" | "renderError" | "persistence"> & {
  content: PageConfig;
  persistence: EditorPersistence;
};

function formatValidationError(error: unknown): string {
  if (!error || typeof error !== "object" || !("issues" in error)) {
    return t("host.validationFailed");
  }

  const issues = (error as { issues?: unknown[] }).issues;
  if (!Array.isArray(issues) || issues.length === 0) {
    return t("host.validationFailed");
  }

  const details = issues
    .slice(0, 3)
    .map((issue) => {
      if (!issue || typeof issue !== "object") {
        return "";
      }

      const path = Array.isArray((issue as { path?: unknown[] }).path)
        ? (issue as { path?: unknown[] }).path!.join(".")
        : "";
      const message =
        typeof (issue as { message?: unknown }).message === "string"
          ? (issue as { message?: string }).message
          : "";

      return [path, message].filter(Boolean).join(": ");
    })
    .filter(Boolean);

  return details.length > 0
    ? `${t("host.validationFailed")} (${details.join("; ")})`
    : t("host.validationFailed");
}

function MountedEditor<
  Node extends QubixNode = QubixNode,
  TData extends QubixProviderData = QubixProviderData,
>({
  content,
  persistence,
  runtime,
  components,
  providerData,
  renderModal,
}: MountedEditorProps<Node, TData>): JSX.Element {
  const editor = useMemo(
    () =>
      createEditorInstance<Node, TData>({
        content,
        persistence,
        runtime,
        components,
        providerData,
        renderModal,
      }).render(),
    [content, persistence, runtime, components, providerData, renderModal],
  );

  return editor;
}

export function EditorHost<
  Node extends QubixNode = QubixNode,
  TData extends QubixProviderData = QubixProviderData,
>({
  persistence,
  runtime,
  components,
  providerData,
  renderModal,
  renderLoading,
  renderError,
}: EditorHostProps<Node, TData>): JSX.Element {
  const [state, setState] = useState<EditorHostState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;

    async function loadConfig() {
      setState({ status: "loading" });

      try {
        const config = await persistence.getConfig();

        if (cancelled) {
          return;
        }

        if (config === null) {
          setState({ status: "error", error: new Error(t("host.noConfig")) });
          return;
        }

        const validationResult = runtime.schemas.pageConfigSchema.safeParse(config);

        if (!validationResult.success) {
          setState({
            status: "error",
            error: new Error(formatValidationError(validationResult.error)),
          });
          return;
        }

        setState({
          status: "ready",
          content: validationResult.data as PageConfig,
        });
      } catch (error) {
        if (!cancelled) {
          setState({ status: "error", error });
        }
      }
    }

    loadConfig();

    return () => {
      cancelled = true;
    };
  }, [persistence, runtime]);

  if (state.status === "loading") {
    return <>{renderLoading?.() ?? <DefaultEditorLoading />}</>;
  }

  if (state.status === "error") {
    return <>{renderError?.(state.error) ?? <DefaultEditorError error={state.error} />}</>;
  }

  return (
    <MountedEditor<Node, TData>
      content={state.content}
      persistence={persistence}
      runtime={runtime}
      components={components}
      providerData={providerData}
      renderModal={renderModal}
    />
  );
}
