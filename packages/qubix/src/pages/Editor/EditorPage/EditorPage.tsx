import { useUnit } from "effector-react";
import { type ReactNode, useCallback, useEffect } from "react";

import {
  EditorChromeProvider,
  EditorLeftChrome,
  EditorRightChrome,
  PreviewArea,
  PreviewScrollRequestProvider,
  PreviewWidthProvider,
  SlotActiveKeyProvider,
  $mode,
  $previewEnabled,
  frameSelected,
  pageConfigSettled,
  previewChanged,
} from "@/features/Editor";
import { useEditorHeaderShortcuts } from "@/features/Editor/EditorHeader/useEditorHeaderShortcuts";
import { getRenderQubixNode } from "@/features/Editor/lib/blockRegistry";
import { useBeforeUnloadWhenDirty } from "@/features/Editor/lib/hooks/useBeforeUnloadWhenDirty";
import { findBlockById } from "@/features/Editor/lib/pageConfigReducers/treeUtils";
import { usePageBlockTreeGetter } from "@/features/Editor/lib/usePageBlockTreeGetter";
import { LayerActionsContextMenuProvider } from "@/features/Editor/Sidebar/LayersList/LayerActionsContextMenu";
import { ShortcutsHelpModal } from "@/features/Editor/Sidebar/ShortcutsHelp";

import { type PageConfig } from "@/validation";

import { QubixProvider } from "../../../integration";
import { PreviewModalHost, type RenderModalParams } from "../ModalHost";

import styles from "./styles.module.scss";

type EditorPageProps<TData extends Record<string, unknown> = Record<string, unknown>> = {
  content: PageConfig | null;
  providerData?: TData;
  renderModal?: (params: RenderModalParams) => ReactNode;
};

function EditorProviders({ children }: { children: ReactNode }) {
  return (
    <PreviewWidthProvider>
      <PreviewScrollRequestProvider>
        <SlotActiveKeyProvider>
          <LayerActionsContextMenuProvider>{children}</LayerActionsContextMenuProvider>
        </SlotActiveKeyProvider>
      </PreviewScrollRequestProvider>
    </PreviewWidthProvider>
  );
}

export function EditorPage<TData extends Record<string, unknown> = Record<string, unknown>>({
  content,
  providerData,
  renderModal,
}: EditorPageProps<TData>) {
  const previewEnabled = useUnit($previewEnabled);
  const changePreview = useUnit(previewChanged);
  const mode = useUnit($mode);
  const setConfig = useUnit(pageConfigSettled);
  const selectFrame = useUnit(frameSelected);
  const { getNodes } = usePageBlockTreeGetter();
  const providerRuntimeData = (providerData ?? {}) as TData;
  const resolveNodeById = useCallback(
    (nodeId: string) => findBlockById(getNodes(), nodeId)?.block ?? undefined,
    [getNodes],
  );

  useEditorHeaderShortcuts({
    previewEnabled,
    changePreview,
  });

  useBeforeUnloadWhenDirty();

  useEffect(() => {
    if (content) setConfig(content);
  }, [content, setConfig]);

  return (
    <QubixProvider<TData>
      data={{ ...providerRuntimeData, actions: { __QUBIX__: true } }}
      device={mode}
      previewEnabled={previewEnabled}
      selectFrame={selectFrame}
      renderQubixNode={getRenderQubixNode()}
      resolveNodeById={resolveNodeById}
    >
      <EditorChromeProvider>
        <EditorProviders>
          <div
            className={styles.shell}
            {...(!previewEnabled ? { "data-editor-editing": true } : {})}
          >
            <div className={styles.previewArea}>
              <div className={styles.previewCanvas}>
                <PreviewArea />
              </div>
              <EditorLeftChrome />
              <EditorRightChrome />
            </div>
          </div>
          <PreviewModalHost renderModal={renderModal} />
          <ShortcutsHelpModal />
        </EditorProviders>
      </EditorChromeProvider>
    </QubixProvider>
  );
}
