import type { QubixNode } from "@qubix-editor/editor/validation";

import type {
  ShadcnBadgeProps,
  ShadcnButtonProps,
  ShadcnCheckboxProps,
  ShadcnInputProps,
  ShadcnSelectProps,
  ShadcnSeparatorProps,
  ShadcnSwitchProps,
  ShadcnTextareaProps,
} from "./actions-forms/catalog";
import type {
  ShadcnAccordionProps,
  ShadcnAlertProps,
  ShadcnAvatarProps,
  ShadcnCardProps,
  ShadcnTabsProps,
} from "./display/catalog";
import type {
  ShadcnDialogProps,
  ShadcnDropdownMenuProps,
  ShadcnSheetProps,
  ShadcnTooltipProps,
} from "./overlays/catalog";

export type ShadcnDemoQubixNode =
  | QubixNode<"shadcnButton", ShadcnButtonProps>
  | QubixNode<"shadcnBadge", ShadcnBadgeProps>
  | QubixNode<"shadcnInput", ShadcnInputProps>
  | QubixNode<"shadcnTextarea", ShadcnTextareaProps>
  | QubixNode<"shadcnCheckbox", ShadcnCheckboxProps>
  | QubixNode<"shadcnSelect", ShadcnSelectProps>
  | QubixNode<"shadcnSwitch", ShadcnSwitchProps>
  | QubixNode<"shadcnSeparator", ShadcnSeparatorProps>
  | QubixNode<"shadcnCard", ShadcnCardProps>
  | QubixNode<"shadcnAccordion", ShadcnAccordionProps>
  | QubixNode<"shadcnTabs", ShadcnTabsProps>
  | QubixNode<"shadcnAvatar", ShadcnAvatarProps>
  | QubixNode<"shadcnAlert", ShadcnAlertProps>
  | QubixNode<"shadcnDialog", ShadcnDialogProps>
  | QubixNode<"shadcnSheet", ShadcnSheetProps>
  | QubixNode<"shadcnDropdownMenu", ShadcnDropdownMenuProps>
  | QubixNode<"shadcnTooltip", ShadcnTooltipProps>;
