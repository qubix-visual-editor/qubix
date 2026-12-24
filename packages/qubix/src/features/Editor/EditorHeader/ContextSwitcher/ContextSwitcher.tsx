import { Dropdown } from "@heroui/react";
import { t } from "@qubix-editor/locale";
import clsx from "clsx";

import { type ContextSwitcherActions, type ContextSwitcherState } from "../useContextSwitcher";

import styles from "./styles.module.scss";

type ContextSwitcherProps = {
  state: ContextSwitcherState;
  actions: ContextSwitcherActions;
};

export function ContextSwitcher({ state, actions }: ContextSwitcherProps) {
  const {
    activeModalId,
    currentCanvasLabel,
    draftTitle,
    editingModalId,
    isContextMenuOpen,
    isModalContext,
    modalIds,
  } = state;
  const {
    addModal,
    closeRename,
    getModalDisplayTitle,
    openRename,
    removeModal,
    saveRename,
    setDraftTitle,
    setIsContextMenuOpen,
    switchToMainPage,
    switchToModal,
  } = actions;

  return (
    <Dropdown isOpen={isContextMenuOpen} onOpenChange={setIsContextMenuOpen}>
      <Dropdown.Trigger>
        <button
          type="button"
          className={clsx(
            styles.trigger,
            isModalContext ? styles.triggerModalContext : styles.triggerDefaultContext,
          )}
          title={currentCanvasLabel}
          aria-label={t("context.selectAriaLabel")}
        >
          <span
            className={clsx(
              styles.contextLabel,
              isModalContext ? styles.contextLabelModalContext : styles.contextLabelDefaultContext,
            )}
          >
            {t("context.prefix")}
          </span>
          <span
            className={clsx(
              styles.contextValue,
              isModalContext ? styles.contextValueModalContext : styles.contextValueDefaultContext,
            )}
          >
            {currentCanvasLabel}
          </span>
          <span
            className={clsx(
              styles.chevron,
              isModalContext ? styles.chevronModalContext : styles.chevronDefaultContext,
            )}
            aria-hidden="true"
          >
            ▾
          </span>
        </button>
      </Dropdown.Trigger>

      <Dropdown.Popover placement="bottom start" className={styles.popover}>
        <button
          type="button"
          className={clsx(styles.menuItem, activeModalId === null && styles.menuItemActive)}
          onClick={switchToMainPage}
        >
          {t("context.mainPage")}
        </button>

        <div className={styles.sectionHeader}>
          <span>{t("context.modals")}</span>
          <button
            type="button"
            className={styles.iconButton}
            onClick={(event) => {
              event.stopPropagation();
              addModal();
            }}
            aria-label={t("context.addModal")}
            title={t("context.addModal")}
          >
            +
          </button>
        </div>

        {modalIds.length > 0 ? (
          modalIds.map((modalId) => {
            const isActive = activeModalId === modalId;
            const isEditing = editingModalId === modalId;
            const displayTitle = getModalDisplayTitle(modalId);

            return (
              <div
                key={modalId}
                className={clsx(styles.modalRow, isActive && styles.modalRowActive)}
              >
                {isEditing ? (
                  <input
                    autoFocus
                    value={draftTitle}
                    onChange={(event) => setDraftTitle(event.target.value)}
                    onBlur={() => saveRename(modalId)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        saveRename(modalId);
                      }
                      if (event.key === "Escape") {
                        event.preventDefault();
                        closeRename();
                      }
                    }}
                    className={styles.renameInput}
                    placeholder={modalId}
                    aria-label={t("context.modalNameAria", { id: modalId })}
                  />
                ) : (
                  <button
                    type="button"
                    className={clsx(
                      styles.modalItemButton,
                      isActive && styles.modalItemButtonActive,
                    )}
                    onClick={() => switchToModal(modalId)}
                    title={t("context.modalTitleWithId", { title: displayTitle, id: modalId })}
                  >
                    {displayTitle}
                  </button>
                )}

                {!isEditing && (
                  <button
                    type="button"
                    className={styles.iconButton}
                    onClick={(event) => {
                      event.stopPropagation();
                      openRename(modalId);
                    }}
                    aria-label={t("context.renameAria", { id: modalId })}
                    title={t("context.renameModal")}
                  >
                    ✎
                  </button>
                )}

                <button
                  type="button"
                  className={styles.iconButton}
                  onClick={(event) => {
                    event.stopPropagation();
                    removeModal(modalId);
                  }}
                  aria-label={t("context.deleteAria", { id: modalId })}
                  title={t("context.deleteModal")}
                >
                  ×
                </button>
              </div>
            );
          })
        ) : (
          <p className={styles.emptyState}>{t("context.emptyModals")}</p>
        )}
      </Dropdown.Popover>
    </Dropdown>
  );
}
