import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { sanitizeRichTextHtml } from "@/integration/RichText/sanitizeRichTextHtml";

export type RichTextHeadingLevel = 1 | 2 | 3;

export type RichTextMarks = {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  bulletList: boolean;
  orderedList: boolean;
  link: boolean;
  linkHref: string | null;
  color: string | null;
  paragraph: boolean;
  headingLevel: RichTextHeadingLevel | null;
};

export type RichTextEditorHandle = {
  toggleBold: () => void;
  toggleItalic: () => void;
  toggleUnderline: () => void;
  toggleBulletList: () => void;
  toggleOrderedList: () => void;
  setParagraph: () => void;
  setHeading: (level: RichTextHeadingLevel) => void;
  setLink: (href: string) => void;
  unsetLink: () => void;
  setColor: (color: string) => void;
  unsetColor: () => void;
  getMarks: () => RichTextMarks;
  getSelectionClientRect: () => DOMRect | null;
  focus: () => void;
  blur: () => void;
};

export type RichTextEditingContextValue = {
  activeNodeId: string | null;
  marks: RichTextMarks;
  toggleBold: () => void;
  toggleItalic: () => void;
  toggleUnderline: () => void;
  toggleBulletList: () => void;
  toggleOrderedList: () => void;
  setParagraph: () => void;
  setHeading: (level: RichTextHeadingLevel) => void;
  setLink: (href: string) => void;
  unsetLink: () => void;
  setColor: (color: string) => void;
  unsetColor: () => void;
  getSelectionClientRect: () => DOMRect | null;
  focusActive: () => void;
  blurActive: () => void;
  register: (nodeId: string, api: RichTextEditorHandle) => void;
  unregister: (nodeId: string) => void;
  updateMarks: (nodeId: string, marks: RichTextMarks) => void;
  commitContent: (nodeId: string, html: string) => void;
};

export const EMPTY_RICH_TEXT_MARKS: RichTextMarks = {
  bold: false,
  italic: false,
  underline: false,
  bulletList: false,
  orderedList: false,
  link: false,
  linkHref: null,
  color: null,
  paragraph: false,
  headingLevel: null,
};

export const RichTextEditingContext = createContext<RichTextEditingContextValue | null>(null);

function marksEqual(a: RichTextMarks, b: RichTextMarks): boolean {
  return (
    a.bold === b.bold &&
    a.italic === b.italic &&
    a.underline === b.underline &&
    a.bulletList === b.bulletList &&
    a.orderedList === b.orderedList &&
    a.link === b.link &&
    a.linkHref === b.linkHref &&
    a.color === b.color &&
    a.paragraph === b.paragraph &&
    a.headingLevel === b.headingLevel
  );
}

type RichTextEditingProviderProps = {
  children: ReactNode;
  onCommit: (nodeId: string, html: string) => void;
};

export function RichTextEditingProvider({ children, onCommit }: RichTextEditingProviderProps) {
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const [marks, setMarks] = useState<RichTextMarks>(EMPTY_RICH_TEXT_MARKS);
  const handleRef = useRef<RichTextEditorHandle | null>(null);
  const activeNodeIdRef = useRef<string | null>(null);

  const register = useCallback((nodeId: string, api: RichTextEditorHandle) => {
    handleRef.current = api;
    activeNodeIdRef.current = nodeId;
    setActiveNodeId(nodeId);
    setMarks(api.getMarks());
  }, []);

  const unregister = useCallback((nodeId: string) => {
    if (activeNodeIdRef.current !== nodeId) {
      return;
    }

    handleRef.current = null;
    activeNodeIdRef.current = null;
    setActiveNodeId(null);
    setMarks(EMPTY_RICH_TEXT_MARKS);
  }, []);

  const updateMarks = useCallback((nodeId: string, nextMarks: RichTextMarks) => {
    if (activeNodeIdRef.current !== nodeId) {
      return;
    }

    setMarks((current) => (marksEqual(current, nextMarks) ? current : nextMarks));
  }, []);

  const commitContent = useCallback(
    (nodeId: string, html: string) => {
      onCommit(nodeId, sanitizeRichTextHtml(html));
    },
    [onCommit],
  );

  const toggleBold = useCallback(() => {
    handleRef.current?.toggleBold();
  }, []);

  const toggleItalic = useCallback(() => {
    handleRef.current?.toggleItalic();
  }, []);

  const toggleUnderline = useCallback(() => {
    handleRef.current?.toggleUnderline();
  }, []);

  const toggleBulletList = useCallback(() => {
    handleRef.current?.toggleBulletList();
  }, []);

  const toggleOrderedList = useCallback(() => {
    handleRef.current?.toggleOrderedList();
  }, []);

  const setParagraph = useCallback(() => {
    handleRef.current?.setParagraph();
  }, []);

  const setHeading = useCallback((level: RichTextHeadingLevel) => {
    handleRef.current?.setHeading(level);
  }, []);

  const setLink = useCallback((href: string) => {
    handleRef.current?.setLink(href);
  }, []);

  const unsetLink = useCallback(() => {
    handleRef.current?.unsetLink();
  }, []);

  const setColor = useCallback((color: string) => {
    handleRef.current?.setColor(color);
  }, []);

  const unsetColor = useCallback(() => {
    handleRef.current?.unsetColor();
  }, []);

  const getSelectionClientRect = useCallback(() => {
    return handleRef.current?.getSelectionClientRect() ?? null;
  }, []);

  const focusActive = useCallback(() => {
    handleRef.current?.focus();
  }, []);

  const blurActive = useCallback(() => {
    handleRef.current?.blur();
  }, []);

  const value = useMemo<RichTextEditingContextValue>(
    () => ({
      activeNodeId,
      marks,
      toggleBold,
      toggleItalic,
      toggleUnderline,
      toggleBulletList,
      toggleOrderedList,
      setParagraph,
      setHeading,
      setLink,
      unsetLink,
      setColor,
      unsetColor,
      getSelectionClientRect,
      focusActive,
      blurActive,
      register,
      unregister,
      updateMarks,
      commitContent,
    }),
    [
      activeNodeId,
      marks,
      toggleBold,
      toggleItalic,
      toggleUnderline,
      toggleBulletList,
      toggleOrderedList,
      setParagraph,
      setHeading,
      setLink,
      unsetLink,
      setColor,
      unsetColor,
      getSelectionClientRect,
      focusActive,
      blurActive,
      register,
      unregister,
      updateMarks,
      commitContent,
    ],
  );

  return (
    <RichTextEditingContext.Provider value={value}>{children}</RichTextEditingContext.Provider>
  );
}

export function useRichTextEditing() {
  return useContext(RichTextEditingContext);
}
